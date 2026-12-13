import { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Crosshair,
  RotateCcw,
  FastForward,
  Smartphone,
  ArrowUp,
  RefreshCw,
  Maximize2,
  Minimize2,
  RotateCw,
  Check,
  LogOut,
  Wrench,
  MessageSquare,
  Send,
  Mic,
  MicOff,
  X,
  Music,
  HeartPulse,
  ShieldPlus,
  Play,
  Sparkles,
  Coins,
  Eye,
  Move,
  PhoneCall,
  Radio,
  SlidersHorizontal,
  Swords,
  Trophy,
} from 'lucide-react';
import {
  CREW_MANIFEST,
  SPACE_WEAPONS,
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
} from '../game/types';
import { APKDownloadButton } from './APKDownloadButton';
import { AppIntroOverlay } from './AppIntroOverlay';
import { Ch6HackTerminalModal } from './Ch6HackTerminalModal';
import { GraphicsSettingsModal } from './GraphicsSettingsModal';
import { PCInstallButton } from './PCInstallButton';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';
import { ShopModal } from './ShopModal';
import { TitleScreen } from './TitleScreen';

interface GameHUDProps {
  hud: HudState;
  onStartStory: () => void;
  onStartShuttleTasks: () => void;
  onSkipStory: () => void;
  onStartChapter2: (mode?: 'story' | 'ship_tasks' | 'base_tasks' | 'combat') => void;
  onStartChapter3: (mode?: 'story' | 'combat') => void;
  onStartChapter4: (
    mode?:
      | 'story'
      | 'hq_tasks'
      | 'planet'
      | 'station_build'
      | 'station_labs'
      | 'part2_story'
      | 'part2_combat',
  ) => void;
  onPlayChapter5EasterEgg: () => void;
  onStartChapter5: (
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
  ) => void;
  onStartChapter6: (
    mode?: 'story' | 'mothership_tasks' | 'corridor_combat' | 'hack_gate' | 'lab_combat',
  ) => void;
  onStartChapter7: (mode?: 'story' | 'hq_tasks' | 'ending') => void;
  onCh6HackSolve: () => void;
  onCh6HackClose: () => void;
  onCollectSample: (sampleId?: number) => void;
  onSwitchWeapon: (w: WeaponId) => void;
  onUseHealingItem: (kind: HealingItemId) => void;
  onReload: () => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onToggleVoice: () => void;
  onContinueEndless: () => void;
  onLockPointer: () => void;
  onToggleTouchControls: () => void;
  onTouchMove: (x: number, y: number) => void;
  onTouchLook: (dx: number, dy: number) => void;
  onTouchFire: (firing: boolean) => void;
  onTouchJump: () => void;
  onCreateRoom: (name: string, suit: SquadMemberId, customCode?: string) => void;
  onJoinRoom: (code: string, name: string, suit: SquadMemberId) => void;
  onLeaveRoom: () => void;
  onUpdateProfile: (name: string, suit: SquadMemberId) => void;
  onInteractHold: (holding: boolean) => void;
  onTapTaskWork: (taskId?: ShuttleTaskId) => void;
  onSendChat: (text: string, target: ChatTarget) => void;
  onInteractCrew: () => void;
  onSquadCommand: (cmd: SquadStance, target: ChatTarget) => void;
  onPauseAimForChat: () => void;
  onApplyGraphics: (update: GraphicsQualityPreset | Partial<GraphicsSettings>) => void;
  onJoinVoice: () => void;
  onLeaveVoice: () => void;
  onToggleVoiceMute: () => void;
  onSetVoiceMode: (mode: VoiceChatMode) => void;
  onSetVoicePtt: (active: boolean) => void;
  onSetVoiceVolume: (vol: number) => void;
  onTogglePeerVoiceMute: (peerId: string) => void;
  onBuyGun: (gunId: string) => void;
  onEquipGun: (gunId: string) => void;
  onBuyArmor: (armorId: string) => void;
  onEquipArmor: (armorId: string) => void;
  onBuySkin: (skinId: string) => void;
  onEquipSkin: (skinId: string) => void;
  onInspectWeapon: () => void;
  onAdjustScreen: () => void;
  onStartDuel: (mode: DuelMode, targetKills?: number) => void;
  onReturnToLobby: () => void;
  onUnlockChaptersCode: (code: string) => boolean;
  onResetChapterProgress: () => void;
}

export function GameHUD({
  hud,
  onStartStory,
  onStartShuttleTasks,
  onSkipStory,
  onStartChapter2,
  onStartChapter3,
  onStartChapter4,
  onPlayChapter5EasterEgg,
  onStartChapter5,
  onStartChapter6,
  onStartChapter7,
  onCh6HackSolve,
  onCh6HackClose,
  onCollectSample,
  onSwitchWeapon,
  onUseHealingItem,
  onReload,
  onToggleMute,
  onToggleBgm,
  onToggleVoice,
  onContinueEndless,
  onLockPointer,
  onToggleTouchControls,
  onTouchMove,
  onTouchLook,
  onTouchFire,
  onTouchJump,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onUpdateProfile,
  onInteractHold,
  onTapTaskWork,
  onSendChat,
  onInteractCrew,
  onSquadCommand,
  onPauseAimForChat,
  onApplyGraphics,
  onJoinVoice,
  onLeaveVoice,
  onToggleVoiceMute,
  onSetVoiceMode,
  onSetVoicePtt,
  onSetVoiceVolume,
  onTogglePeerVoiceMute,
  onBuyGun,
  onEquipGun,
  onBuyArmor,
  onEquipArmor,
  onBuySkin,
  onEquipSkin,
  onInspectWeapon,
  onAdjustScreen,
  onStartDuel,
  onReturnToLobby,
  onUnlockChaptersCode,
  onResetChapterProgress,
}: GameHUDProps) {
  const accuracy =
    hud.shotsFired > 0 ? Math.round((hud.shotsHit / hud.shotsFired) * 100) : 0;
  const activeSpec = WEAPONS[hud.activeWeapon];
  const isDuel = hud.phase === 'duel_gun' || hud.phase === 'duel_space';
  const isSpaceFlightCombat =
    hud.chapter === 3 ||
    hud.phase === 'ch4_p2_combat' ||
    hud.phase === 'ch5_p3_combat' ||
    hud.phase === 'duel_space';
  const equippedWeaponInfo = hud.equippedWeaponInfo[hud.activeWeapon];
  const activeDisplayName = isSpaceFlightCombat
    ? SPACE_WEAPONS[hud.activeWeapon].name
    : (equippedWeaponInfo?.name ?? activeSpec.name);
  const activeAccentHex = equippedWeaponInfo?.accentHex ?? activeSpec.accentHex;
  const weaponSlots: WeaponId[] = isSpaceFlightCombat
    ? ['rifle', 'shotgun', 'railgun']
    : ['rifle', 'shotgun', 'railgun', 'melee'];
  const activeAmmo = hud.ammo[hud.activeWeapon];

  const inCombat =
    hud.phase === 'playing' ||
    hud.phase === 'ch2_combat' ||
    hud.phase === 'ch3_combat' ||
    hud.phase === 'ch4_planet_combat' ||
    hud.phase === 'ch4_p2_combat' ||
    hud.phase === 'ch5_p3_combat' ||
    hud.phase === 'ch6_corridor_combat' ||
    hud.phase === 'ch6_lab_combat' ||
    hud.phase === 'duel_gun' ||
    hud.phase === 'duel_space';
  const inTasks =
    hud.phase === 'shuttle_tasks' ||
    hud.phase === 'ch2_ship_tasks' ||
    hud.phase === 'ch2_base_tasks' ||
    hud.phase === 'ch4_hq_tasks' ||
    hud.phase === 'ch4_station_build' ||
    hud.phase === 'ch4_station_labs' ||
    hud.phase === 'ch5_giant_lab' ||
    hud.phase === 'ch5_p2_hq_tasks' ||
    hud.phase === 'ch6_mothership_tasks' ||
    hud.phase === 'ch7_p1_hq_tasks';
  const inCh6Hack = hud.phase === 'ch6_hack_gate';
  const inCutscene =
    hud.phase === 'story' ||
    hud.phase === 'rescue' ||
    hud.phase === 'ch2_story' ||
    hud.phase === 'ch2_mars_arrival' ||
    hud.phase === 'ch3_story' ||
    hud.phase === 'ch3_return' ||
    hud.phase === 'ch4_story' ||
    hud.phase === 'ch4_warp_launch' ||
    hud.phase === 'ch4_p2_story' ||
    hud.phase === 'ch5_easter_egg' ||
    hud.phase === 'ch5_p1_story' ||
    hud.phase === 'ch5_spy_launch' ||
    hud.phase === 'ch5_p2_story' ||
    hud.phase === 'ch5_p2_launch_ending' ||
    hud.phase === 'ch5_p3_story' ||
    hud.phase === 'ch5_p3_laser_ending' ||
    hud.phase === 'ch6_story' ||
    hud.phase === 'ch6_bunker_story' ||
    hud.phase === 'ch6_return_story' ||
    hud.phase === 'ch7_p1_story' ||
    hud.phase === 'ch7_p1_ending';
  const isCh2Title = hud.phase === 'ch2_title';
  const isCh6TitleCard = hud.phase === 'ch6_story' && hud.ch6StoryAct === 'ch6_title_card';
  const isCh6Story = hud.phase === 'ch6_story' && !isCh6TitleCard;
  const isCh6BunkerStory = hud.phase === 'ch6_bunker_story';
  const isCh6ReturnStory = hud.phase === 'ch6_return_story';
  const isCh7TitleCard = hud.phase === 'ch7_p1_story' && hud.ch7StoryAct === 'ch7_title_card';
  const isCh7Story = hud.phase === 'ch7_p1_story' && !isCh7TitleCard;
  const isCh7Ending = hud.phase === 'ch7_p1_ending';
  const showCh3MarsColonyBanner = hud.phase === 'ch3_story' && hud.ch3StoryAct === 'ch3_mars_colony_title';
  const showCh4FutureBanner = hud.phase === 'ch4_story' && hud.ch4StoryAct === 'ch4_city_title';
  const showCh4Part2Banner = hud.phase === 'ch4_p2_story' && hud.ch4P2StoryAct === 'ch4_p2_title_lab';
  const showCh4Part2AlertBanner =
    hud.phase === 'ch4_p2_story' &&
    (hud.ch4P2StoryAct === 'ch4_p2_greys_ambush' || hud.ch4P2StoryAct === 'ch4_p2_fighter_launch');
  const isCh5EasterEgg = hud.phase === 'ch5_easter_egg';
  const isCh5Part1Story = hud.phase === 'ch5_p1_story';
  const isCh5SpyLaunch = hud.phase === 'ch5_spy_launch';
  const isCh5Part2Story = hud.phase === 'ch5_p2_story';
  const isCh5Part2Ending = hud.phase === 'ch5_p2_launch_ending';
  const isCh5Part3Story = hud.phase === 'ch5_p3_story';
  const isCh5Part3Laser = hud.phase === 'ch5_p3_laser_ending';
  const inCh4FlyingCar = hud.phase === 'ch4_story' && hud.ch4StoryAct === 'ch4_flying_car';

  const [introDone, setIntroDone] = useState(false);
  const [graphicsOpen, setGraphicsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatTarget, setChatTarget] = useState<ChatTarget>('all');
  const [chatInput, setChatInput] = useState('');
  const [lastSeenChatCount, setLastSeenChatCount] = useState(0);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatFeedRef = useRef<HTMLDivElement | null>(null);

  const unreadChatCount = chatOpen ? 0 : Math.max(0, hud.chatMessages.length - lastSeenChatCount);

  useEffect(() => {
    if (chatOpen) {
      setLastSeenChatCount(hud.chatMessages.length);
      if (chatFeedRef.current) {
        chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
      }
    }
  }, [chatOpen, hud.chatMessages.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inTasks && !inCombat && !inCutscene && !inCh6Hack) return;
      if (hud.ch6Hack.modalOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Escape') {
          setChatOpen(false);
          (e.target as HTMLElement).blur();
        }
        return;
      }
      if (e.code === 'KeyT') {
        e.preventDefault();
        onPauseAimForChat();
        setChatOpen(true);
        window.setTimeout(() => chatInputRef.current?.focus(), 30);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inTasks, inCombat, inCutscene, inCh6Hack, hud.ch6Hack.modalOpen, onPauseAimForChat]);

  const submitInGameChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChat(chatInput, chatTarget);
    setChatInput('');
  };

  useEffect(() => {
    if (hud.phase !== 'title' && !introDone) {
      setIntroDone(true);
    }
  }, [hud.phase, introDone]);

  const completedTasksCount = hud.shuttleTasks.filter((t) => t.completed).length;
  const allShuttleTasksDone = hud.shuttleTasks.length > 0 && completedTasksCount === hud.shuttleTasks.length;

  // Viewport / Mobile Landscape detection
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    const syncFs = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      syncViewport();
    };
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    document.addEventListener('fullscreenchange', syncFs);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
      document.removeEventListener('fullscreenchange', syncFs);
    };
  }, []);

  const isLandscape = viewport.w > viewport.h;
  const isCompactLandscape = isLandscape && viewport.h <= 540;
  const isPortraitMobile = !isLandscape && hud.touchControlsEnabled && viewport.w < 900;

  const handleToggleLandscapeMode = async () => {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (mode: string) => Promise<void>;
      unlock?: () => void;
    };
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        await orientation?.lock?.('landscape');
      } else {
        orientation?.unlock?.();
        await document.exitFullscreen?.();
      }
    } catch {
      // Orientation lock or fullscreen may be restricted in preview iframe or iOS Safari
    }
  };

  // Virtual Joystick state
  const joyPointerId = useRef<number | null>(null);
  const joyCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  // Right-side Touch Aim state
  const lookPointerId = useRef<number | null>(null);
  const lookLast = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Free Fire-style Draggable Shoot Button state (drag while shooting aims; Move mode repositions button)
  const [firePressed, setFirePressed] = useState(false);
  const [fireMoveMode, setFireMoveMode] = useState(false);
  const [fireOffset, setFireOffset] = useState<{ x: number; y: number }>(() => {
    try {
      const raw = localStorage.getItem('jupiter_2011_fire_pos_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as { x?: number; y?: number };
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return { x: parsed.x, y: parsed.y };
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return { x: 0, y: 0 };
  });
  const firePointerId = useRef<number | null>(null);
  const fireLast = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const maxJoyRadius = isCompactLandscape ? 36 : 42;

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0, active: false });
    onTouchMove(0, 0);
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    let dx = clientX - joyCenter.current.x;
    let dy = clientY - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxJoyRadius) {
      dx = (dx / dist) * maxJoyRadius;
      dy = (dy / dist) * maxJoyRadius;
    }
    setJoyKnob({ x: dx, y: dy, active: true });
    onTouchMove(dx / maxJoyRadius, dy / maxJoyRadius);
  };

  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPointerId.current = e.pointerId;
    lookLast.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY };
    onTouchLook(dx, dy);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    lookPointerId.current = null;
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between touch-none safe-hud-padding">
      {/* Damage screen vignette */}
      {hud.damageFlash > 0.015 && (
        <div
          className="pointer-events-none fixed inset-0 transition-opacity duration-75 ease-out"
          style={{
            opacity: Math.min(0.72, hud.damageFlash),
            background:
              'radial-gradient(circle at center, transparent 42%, rgba(239, 68, 68, 0.34) 76%, rgba(185, 28, 28, 0.68) 100%)',
          }}
        />
      )}

      {/* Heal screen vignette */}
      {hud.healFlash > 0.015 && (
        <div
          className="pointer-events-none fixed inset-0 transition-opacity duration-150 ease-out"
          style={{
            opacity: Math.min(0.6, hud.healFlash),
            background:
              'radial-gradient(circle at center, transparent 48%, rgba(16, 185, 129, 0.25) 80%, rgba(5, 150, 105, 0.52) 100%)',
          }}
        />
      )}

      {/* ANIMATED APP-OPEN INTRO */}
      {hud.phase === 'title' && !introDone && (
        <AppIntroOverlay onFinish={() => setIntroDone(true)} />
      )}

      {/* CHAPTER 2 DRAMATIC BLACK TITLE CARD */}
      {isCh2Title && (
        <div className="pointer-events-auto fixed inset-0 z-50 bg-black flex flex-col items-center justify-center px-6 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center">
            <div className="font-display font-black tracking-[0.22em] text-5xl sm:text-7xl md:text-8xl text-white uppercase">
              CHAPTER 2
            </div>
            <div className="mt-4 h-px w-48 bg-gradient-to-r from-transparent via-amber-400/75 to-transparent" />
            <div className="mt-4 font-mono-hud text-xs sm:text-sm tracking-[0.28em] text-amber-400 uppercase">
              Mars Expedition · Starship &amp; Ares-01 Base
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 3 BOLD BLACK FONT OVER LIVE MARS COLONY BACKGROUND */}
      {showCh3MarsColonyBanner && (
        <div className="pointer-events-none fixed inset-x-0 top-[14%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title px-7 py-3.5 sm:px-10 sm:py-4 rounded-2xl bg-amber-200/90 backdrop-blur-sm border-2 border-black/85 shadow-2xl">
            <div className="font-display font-black tracking-[0.18em] text-4xl sm:text-6xl md:text-7xl text-black uppercase">
              CHAPTER 3
            </div>
            <div className="mt-1 font-display font-extrabold text-[11px] sm:text-sm tracking-[0.22em] text-black/85 uppercase">
              Mars Colony Launch · Earth Orbit Defense
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 4 BOLD WHITE FONT OVER LIVE FUTURISTIC EARTH CITY BACKGROUND */}
      {showCh4FutureBanner && (
        <div className="pointer-events-none fixed inset-x-0 top-[14%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-6 py-4 drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
            <div className="font-display font-black tracking-[0.14em] text-4xl sm:text-6xl md:text-7xl text-white">
              CHAPTER 4: <span className="lowercase font-extrabold text-sky-300">the future</span>
            </div>
            <div className="mt-2.5 h-px w-56 bg-gradient-to-r from-transparent via-sky-300/80 to-transparent" />
            <div className="mt-2 font-mono-hud text-xs sm:text-sm tracking-[0.26em] text-sky-200 uppercase">
              Neo-Earth · Year 2145 · Andromeda Warp Era
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 4 PART 2 TITLE BANNER OVER ORBITAL BIO-LAB */}
      {showCh4Part2Banner && (
        <div className="pointer-events-none fixed inset-x-0 top-[13%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-7 py-4 rounded-2xl bg-[#040812]/72 backdrop-blur-sm border border-rose-400/50 shadow-[0_0_48px_rgba(244,63,94,0.35)]">
            <div className="font-display font-black tracking-[0.16em] text-4xl sm:text-6xl md:text-7xl text-white uppercase">
              CHAPTER 4: <span className="text-rose-400">PART 2</span>
            </div>
            <div className="mt-2.5 h-px w-56 bg-gradient-to-r from-transparent via-rose-400/85 to-transparent" />
            <div className="mt-2 font-mono-hud text-xs sm:text-sm tracking-[0.24em] text-rose-200 uppercase">
              Andromeda Bio-Lab · First Contact: The Greys
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 4 PART 2 RED ALERT BADGE */}
      {showCh4Part2AlertBanner && (
        <div className="pointer-events-none fixed inset-x-0 top-[14%] z-30 flex justify-center px-4 select-none">
          <div className="animate-pulse px-5 py-2 rounded-xl bg-rose-950/85 border border-rose-400/70 text-rose-200 font-mono-hud font-bold text-xs sm:text-sm tracking-[0.22em] uppercase shadow-xl">
            RED ALERT // GREY ALIEN UFO FLEET DETECTED
          </div>
        </div>
      )}

      {/* CHAPTER 5 EASTER EGG INVASION TEASER OVERLAY */}
      {isCh5EasterEgg && (
        <div className="pointer-events-none fixed inset-x-0 top-[12%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-6 py-4 rounded-2xl bg-[#05030D]/76 backdrop-blur-sm border border-purple-400/45 shadow-[0_0_54px_rgba(168,85,247,0.38)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.28em] text-emerald-300 uppercase">
              Chapter 4 Complete · Post-Credits Easter Egg
            </div>
            <div className="mt-1.5 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl md:text-5xl text-white uppercase">
              {hud.ch5EggAct === 'ch5_coming_soon' ? (
                <>
                  CHAPTER 5 · <span className="text-rose-400">COMING SOON</span>
                </>
              ) : (
                <>
                  EARTH <span className="text-purple-300">FULL-SCALE INVASION</span>
                </>
              )}
            </div>
            {hud.ch5EggAct === 'ch5_coming_soon' && (
              <p className="mt-2.5 text-xs sm:text-sm text-rose-100 font-medium max-w-xl leading-relaxed">
                Aliens are preparing to launch a full-scale invasion on Earth. Will we be able to defeat them, or will we all die? We&apos;ll know in Chapter 5.
              </p>
            )}
          </div>
        </div>
      )}

      {/* CHAPTER 5 PART 1: LIVE TV NEPTUNE DESTRUCTION & 74H COUNTDOWN BANNER */}
      {isCh5Part1Story && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl bg-[#060B15]/88 backdrop-blur-md border border-red-400/50 shadow-[0_0_48px_rgba(239,68,68,0.28)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-red-400 uppercase">
              {hud.ch5P1StoryAct === 'ch5_tv_neptune'
                ? 'ENN LIVE BROADCAST · NEPTUNE DESTROYED'
                : 'EARTH DEFENSE COUNTDOWN · 74:00:00 TO IMPACT'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
              CHAPTER 5: <span className="text-purple-400">PART 1</span>
            </div>
            <div className="mt-1.5 font-mono-hud text-xs sm:text-sm font-semibold text-amber-300">
              {hud.ch5P1StoryAct === 'ch5_tv_neptune'
                ? 'Alien Mothership Firing Planet-Cracker Beam'
                : '74 Hours to Build High-Tech Ships, Guns & Weapons'}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 5 PART 1: SPY UFO SURVEILLANCE ABOVE PLANET AARON */}
      {isCh5SpyLaunch && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl bg-[#060B15]/88 backdrop-blur-md border border-purple-400/50 shadow-[0_0_48px_rgba(168,85,247,0.34)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-cyan-300 uppercase">
              {hud.ch5SpyLaunchAct === 'ch5_spy_depart'
                ? 'HIGH-TECH FLEET & STEALTH SPY UFO LAUNCHED'
                : 'SPY UFO CLOAKED RECON · PLANET "AARON"'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
              {hud.ch5SpyLaunchAct === 'ch5_p1_ending' ? (
                <>
                  PART 1 COMPLETE · <span className="text-purple-400">PART 2 COMING SOON</span>
                </>
              ) : (
                <>
                  TARGET PLANET: <span className="text-purple-400">&quot;AARON&quot;</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 5 PART 2: WARP DRIVE ARRIVAL & GREY INTERROGATION */}
      {isCh5Part2Story && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl bg-[#060B15]/88 backdrop-blur-md border border-fuchsia-400/50 shadow-[0_0_48px_rgba(217,70,239,0.32)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
              {hud.ch5P2StoryAct === 'ch5_p2_warp_earth'
                ? 'WARP DRIVE ARRIVAL AT EARTH · 40:00:00 LEFT'
                : hud.ch5P2StoryAct === 'ch5_p2_interrogation'
                  ? 'EARTH HQ INTERROGATION BRIG · HOSTAGE SILENT'
                  : 'HOSTAGE REFUSED TO ANSWER · TERMINATED'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
              CHAPTER 5: <span className="text-fuchsia-400">PART 2</span>
            </div>
            <div className="mt-1.5 font-mono-hud text-xs sm:text-sm font-semibold text-sky-300">
              {hud.ch5P2StoryAct === 'ch5_p2_warp_earth'
                ? 'Captured Grey Hostage aboard from Spy UFO'
                : hud.ch5P2StoryAct === 'ch5_p2_interrogation'
                  ? 'Punching Grey Hostage · Demanding Attack & Weapon Intel'
                  : 'Deploying Squad to Earth HQ Operations'}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 5 PART 2 FINALE: GRAB LAB GUNS, SQUAD DAB & EARTH LAUNCH */}
      {isCh5Part2Ending && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl bg-[#060B15]/88 backdrop-blur-md border border-purple-400/55 shadow-[0_0_52px_rgba(168,85,247,0.36)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
              {hud.ch5P2EndingAct === 'ch5_p2_grab_dab'
                ? 'HQ WEAPONS LAB · ARMED & READY'
                : hud.ch5P2EndingAct === 'ch5_p2_earth_launch'
                  ? 'EARTH SPACE HEADQUARTERS · 40H COUNTER'
                  : 'CHAPTER 5: PART 2 COMPLETE'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
              {hud.ch5P2EndingAct === 'ch5_p2_grab_dab' ? (
                <>
                  GRABBING GUNS · <span className="text-fuchsia-400">SQUAD DAB</span>
                </>
              ) : hud.ch5P2EndingAct === 'ch5_p2_earth_launch' ? (
                <>
                  LAUNCHING FROM <span className="text-sky-300">EARTH TO FIGHT</span>
                </>
              ) : (
                <>
                  PART 2 ENDS · <span className="text-purple-400">PART 3 COMING SOON</span>
                </>
              )}
            </div>
            <div className="mt-1.5 font-mono-hud text-xs sm:text-sm font-semibold text-slate-300">
              {hud.ch5P2EndingAct === 'ch5_p2_grab_dab'
                ? 'Every Astronaut Locked & Loaded'
                : hud.ch5P2EndingAct === 'ch5_p2_earth_launch'
                  ? 'Six High-Tech Ships Ascending to Deep Space'
                  : 'Earth Fleet Outbound for Total War'}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 5 PART 3 STORY: 10..1 COUNTDOWN, ALIENS ARRIVE & HUMAN EARTH HELP */}
      {isCh5Part3Story && (
        <div className="pointer-events-none fixed inset-x-0 top-[10%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-6 py-4 sm:px-8 sm:py-5 rounded-2xl bg-[#060B15]/88 backdrop-blur-md border border-rose-400/60 shadow-[0_0_56px_rgba(244,63,94,0.4)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-rose-300 uppercase">
              {hud.ch5P3StoryAct === 'ch5_p3_countdown'
                ? 'ORBITAL WARP PORTALS OPENING · FINAL COUNTDOWN'
                : hud.ch5P3StoryAct === 'ch5_p3_aliens_arrive'
                  ? 'RED ALERT · ALIEN INVASION IN PROGRESS'
                  : 'EARTH DEFENSE COMMAND · REINFORCEMENTS LAUNCHED'}
            </div>
            {hud.ch5P3StoryAct === 'ch5_p3_countdown' ? (
              <div className="mt-1 flex items-center gap-4">
                <span className="font-display font-black text-4xl sm:text-6xl text-amber-300 tabular-nums drop-shadow-[0_0_24px_rgba(251,191,36,0.5)]">
                  {Math.max(1, hud.ch5P3Countdown)}
                </span>
                <div className="text-left">
                  <div className="font-display font-black tracking-[0.12em] text-lg sm:text-2xl text-white uppercase">
                    INVASION COUNTDOWN
                  </div>
                  <div className="font-mono-hud text-xs text-rose-300">
                    Violet Portals Opening Above Earth
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
                {hud.ch5P3StoryAct === 'ch5_p3_aliens_arrive' ? (
                  <>
                    ALIENS ARE <span className="text-rose-400">HERE!!</span>
                  </>
                ) : (
                  <>
                    HUMANS SENDING <span className="text-sky-300">HELP FROM EARTH!!</span>
                  </>
                )}
              </div>
            )}
            <div className="mt-1.5 font-mono-hud text-xs sm:text-sm font-semibold text-slate-300">
              {hud.ch5P3StoryAct === 'ch5_p3_countdown'
                ? 'Brace All Squad Fighters — Enemy Armada Inbound'
                : hud.ch5P3StoryAct === 'ch5_p3_aliens_arrive'
                  ? 'Giant Alien Mothership & 4 UFO Waves Entering Earth Orbit'
                  : '6 Heavy Human Cruisers Joining Our Squadron'}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 5 PART 3 FINALE: INSIDE EARTH PLANETARY LASER CANNON 10s CHARGE & BOOM */}
      {isCh5Part3Laser && (
        <div className="pointer-events-none fixed inset-x-0 top-[10%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-6 py-4 sm:px-8 sm:py-5 rounded-2xl bg-[#060B15]/88 backdrop-blur-md border border-sky-400/60 shadow-[0_0_56px_rgba(56,189,248,0.42)] max-w-2xl w-full">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-sky-300 uppercase">
              {hud.ch5P3EndingAct === 'ch5_p3_open_cannon'
                ? 'INSIDE EARTH · SUBTERRANEAN LASER SILO'
                : hud.ch5P3EndingAct === 'ch5_p3_charge_10s'
                  ? 'PLANETARY LASER CANNON · COLLECTING ENERGY'
                  : hud.ch5P3EndingAct === 'ch5_p3_fire_mothership'
                    ? 'MAXIMUM OUTPUT DISCHARGE'
                    : 'ALIEN ARMADA DEFEATED · EARTH SAVED'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-xl sm:text-3xl text-white uppercase">
              {hud.ch5P3EndingAct === 'ch5_p3_open_cannon' ? (
                <>
                  OPENING EARTH <span className="text-sky-300">LASER CANNON</span>
                </>
              ) : hud.ch5P3EndingAct === 'ch5_p3_charge_10s' ? (
                <>
                  CHARGING FINAL BLOW ·{' '}
                  <span className="text-amber-300 font-mono-hud tabular-nums">
                    {hud.ch5P3LaserCharge.toFixed(1)}s / 10.0s
                  </span>
                </>
              ) : hud.ch5P3EndingAct === 'ch5_p3_fire_mothership' ? (
                <>
                  BOOM!! <span className="text-cyan-300">DIRECT HIT ON MOTHERSHIP!!</span>
                </>
              ) : (
                <>
                  MOTHERSHIP DESTROYED ·{' '}
                  <span className="text-emerald-400">CHAPTER 5 COMPLETE!!</span>
                </>
              )}
            </div>
            {hud.ch5P3EndingAct === 'ch5_p3_charge_10s' && (
              <div className="mt-2.5 w-full max-w-md">
                <div className="h-2.5 w-full bg-slate-900/90 border border-sky-400/35 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300 transition-all duration-100"
                    style={{ width: `${Math.min(100, Math.round((hud.ch5P3LaserCharge / 10) * 100))}%` }}
                  />
                </div>
              </div>
            )}
            <div className="mt-1.5 font-mono-hud text-xs sm:text-sm font-semibold text-slate-300">
              {hud.ch5P3EndingAct === 'ch5_p3_open_cannon'
                ? 'Blast Doors Opening Under Earth Command Silo'
                : hud.ch5P3EndingAct === 'ch5_p3_charge_10s'
                  ? 'Orbital & Earth Reactors Channeling Energy for 10 Seconds'
                  : hud.ch5P3EndingAct === 'ch5_p3_fire_mothership'
                    ? 'Planetary Plasma Beam Piercing Alien Flagship Core'
                    : 'Mothership Shattered Across Deep Space'}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 6 DRAMATIC BLACK TITLE CARD WITH NEON PURPLE-BLACK FONT */}
      {isCh6TitleCard && (
        <div className="pointer-events-auto fixed inset-0 z-50 bg-[#000000] flex flex-col items-center justify-center px-6 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center">
            <div
              className="font-display font-black tracking-[0.2em] text-5xl sm:text-7xl md:text-8xl uppercase"
              style={{
                color: '#06020D',
                WebkitTextStroke: '2px #A855F7',
                textShadow:
                  '0 0 18px rgba(168, 85, 247, 0.95), 0 0 42px rgba(147, 51, 234, 0.8), 0 0 78px rgba(107, 33, 168, 0.7)',
              }}
            >
              CHAPTER 6
            </div>
            <div className="mt-4 h-px w-52 bg-gradient-to-r from-transparent via-purple-500/80 to-transparent" />
            <div
              className="mt-3 font-mono-hud font-bold text-xs sm:text-sm tracking-[0.34em] uppercase"
              style={{
                color: '#C084FC',
                textShadow: '0 0 14px rgba(168, 85, 247, 0.8)',
              }}
            >
              THE BUNKER MISSION
            </div>
          </div>
          {(!hud.multiplayer.enabled || hud.multiplayer.isHost) && (
            <button
              type="button"
              onClick={onSkipStory}
              className="fixed bottom-6 right-6 flex items-center gap-1.5 bg-[#0B0516] hover:bg-purple-950/70 border border-purple-500/45 text-purple-200 text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Skip</span>
            </button>
          )}
        </div>
      )}

      {/* CHAPTER 6 STORY: SPY UFO LANDS ON EARTH & MOTHERSHIP WARP TO PLANET AARON */}
      {isCh6Story && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl bg-[#05030D]/88 backdrop-blur-md border border-purple-400/50 shadow-[0_0_52px_rgba(168,85,247,0.36)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-purple-300 uppercase">
              {hud.ch6StoryAct === 'ch6_spy_lands'
                ? 'EARTH SPACEPORT · SPY UFO RECON RETURNED'
                : hud.ch6StoryAct === 'ch6_board_mothership'
                  ? 'HUMAN MOTHERSHIP · BOARDING EXPEDITION SQUAD'
                  : 'DEEP SPACE WARP · BOUND FOR PLANET AARON'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
              CHAPTER 6 · <span className="text-purple-400">THE BUNKER MISSION</span>
            </div>
            <div className="mt-1.5 font-mono-hud text-xs sm:text-sm font-semibold text-amber-300">
              {hud.ch6StoryAct === 'ch6_spy_lands'
                ? 'Pilot Reports Secret Grey Underground Weapons Bunker on AARON'
                : hud.ch6StoryAct === 'ch6_board_mothership'
                  ? 'Boarding Our Own Human Mothership to Strike Before They Rebuild'
                  : 'Entering Hyper-Warp Toward Planet AARON'}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 6 BUNKER BREACH CUTSCENE */}
      {isCh6BunkerStory && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl bg-[#05030D]/88 backdrop-blur-md border border-fuchsia-400/55 shadow-[0_0_52px_rgba(217,70,239,0.38)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-cyan-300 uppercase">
              {hud.ch6BunkerAct === 'ch6_spy_drop'
                ? 'PLANET AARON SURFACE · SPY UFO INSERTION'
                : hud.ch6BunkerAct === 'ch6_gate_breach'
                  ? 'BREACH CHARGES ARMED · BLASTING BUNKER GATE'
                  : 'BLAST GATE OPEN · MOVING INTO CORRIDOR'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
              INFILTRATING <span className="text-purple-400">GREY BUNKER</span>
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 6 RETURN TO EARTH FINALE */}
      {isCh6ReturnStory && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl bg-[#05030D]/88 backdrop-blur-md border border-emerald-400/55 shadow-[0_0_52px_rgba(16,185,129,0.36)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] text-emerald-300 uppercase">
              {hud.ch6ReturnAct === 'ch6_lab_demolished'
                ? 'GIANT LAB OBLITERATED · GREY ARSENAL DESTROYED'
                : hud.ch6ReturnAct === 'ch6_mothership_return'
                  ? 'HUMAN MOTHERSHIP EXTRACTING · AARON IN RUINS'
                  : 'TOUCHDOWN EARTH · BUNKER MISSION ACCOMPLISHED'}
            </div>
            <div className="mt-1 font-display font-black tracking-[0.12em] text-2xl sm:text-4xl text-white uppercase">
              {hud.ch6ReturnAct === 'ch6_earth_home' ? (
                <>
                  HOME SAFE · <span className="text-emerald-400">CHAPTER 6 COMPLETE</span>
                </>
              ) : (
                <>
                  BUNKER DESTROYED · <span className="text-purple-400">RETURNING HOME</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 7 PART 1 TITLE CARD: GREEN NEON BOLD "CHAPTER 7 PART 1" + SMALL "THE NORDICS ARC" */}
      {isCh7TitleCard && (
        <div className="pointer-events-auto fixed inset-0 z-50 bg-[#000000] flex flex-col items-center justify-center px-6 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center">
            <div
              className="font-display font-black tracking-[0.18em] text-4xl sm:text-6xl md:text-7xl uppercase"
              style={{
                color: '#4ADE80',
                textShadow:
                  '0 0 16px rgba(34, 197, 94, 0.95), 0 0 38px rgba(22, 163, 74, 0.8), 0 0 72px rgba(21, 128, 61, 0.65)',
              }}
            >
              CHAPTER 7 PART 1
            </div>
            <div className="mt-4 h-px w-56 bg-gradient-to-r from-transparent via-emerald-400/85 to-transparent" />
            <div
              className="mt-3 font-mono-hud font-bold text-xs sm:text-sm tracking-[0.34em] uppercase"
              style={{
                color: '#BBF7D0',
                textShadow: '0 0 12px rgba(74, 222, 128, 0.75)',
              }}
            >
              THE NORDICS ARC
            </div>
          </div>
          {(!hud.multiplayer.enabled || hud.multiplayer.isHost) && (
            <button
              type="button"
              onClick={onSkipStory}
              className="fixed bottom-6 right-6 flex items-center gap-1.5 bg-[#041209] hover:bg-emerald-950/90 border border-emerald-400/55 text-emerald-200 text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Skip</span>
            </button>
          )}
        </div>
      )}

      {/* CHAPTER 7 ANALOG HORROR SCANLINE VIGNETTE DURING NORDICS TV HIJACK */}
      {isCh7Story && hud.ch7TvBroadcastMode === 'analog_horror' && (
        <div
          className="pointer-events-none fixed inset-0 z-10 select-none"
          style={{
            background:
              'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px), radial-gradient(circle at center, transparent 48%, rgba(40,0,0,0.52) 100%)',
          }}
        />
      )}

      {/* CHAPTER 7 PART 1 STORY BANNER (CITY TV -> ANALOG HORROR HIJACK -> SPACE HQ TELESCOPE) */}
      {isCh7Story && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div
            className={`animate-ch-title flex flex-col items-center px-5 py-3 sm:px-7 sm:py-4 rounded-2xl border max-w-2xl ${
              hud.ch7StoryAct === 'ch7_nordics_hijack' || hud.ch7StoryAct === 'ch7_tv_flicker_in'
                ? 'bg-[#080203]/95 border-red-500/70 shadow-[0_0_48px_rgba(239,68,68,0.35)]'
                : hud.ch7StoryAct === 'ch7_telescope_destroyed'
                  ? 'bg-[#0D0506]/95 border-red-400/65 shadow-[0_0_42px_rgba(239,68,68,0.28)]'
                  : 'bg-[#041009]/92 border-emerald-400/55 shadow-[0_0_42px_rgba(34,197,94,0.28)]'
            }`}
          >
            <div
              className={`font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase ${
                hud.ch7StoryAct === 'ch7_nordics_hijack' || hud.ch7StoryAct === 'ch7_telescope_destroyed'
                  ? 'text-red-400'
                  : 'text-emerald-300'
              }`}
            >
              {hud.ch7StoryAct === 'ch7_city_tv_normal'
                ? 'CHAPTER 7 PART 1 · CITY ENTERTAINMENT BROADCAST'
                : hud.ch7StoryAct === 'ch7_tv_flicker_in'
                  ? 'CHAPTER 7 PART 1 · BROADCAST HIJACK DETECTED'
                  : hud.ch7StoryAct === 'ch7_nordics_hijack'
                    ? 'ANALOG HORROR OVERRIDE · PLANET MERICA · THE NORDICS'
                    : hud.ch7StoryAct === 'ch7_city_panic'
                      ? 'CHAPTER 7 PART 1 · CITIZENS FRIGHTENED & TALKING'
                      : hud.ch7StoryAct === 'ch7_hq_telescope'
                        ? 'CHAPTER 7 PART 1 · SPACE HQ ORBITAL TELESCOPE'
                        : hud.ch7StoryAct === 'ch7_telescope_destroyed'
                          ? 'ALERT: NORDICS WARSHIP DESTROYED SPACE TELESCOPE'
                          : 'CHAPTER 7 PART 1 · SPACE HQ CREW BRIEFING'}
            </div>
            <div
              className="mt-1 font-display font-black tracking-[0.12em] text-xl sm:text-3xl uppercase"
              style={{
                color:
                  hud.ch7StoryAct === 'ch7_nordics_hijack' || hud.ch7StoryAct === 'ch7_telescope_destroyed'
                    ? '#FCA5A5'
                    : '#4ADE80',
              }}
            >
              {hud.ch7StoryAct === 'ch7_telescope_destroyed'
                ? 'MAYBE ITS OVER FOR US'
                : hud.ch7StoryAct === 'ch7_nordics_hijack'
                  ? 'WE ARE THE SUPREME BEINGS'
                  : 'THE NORDICS ARC'}
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 7 PART 1 ENDING BANNER ("PART 2 COMING SOON") */}
      {isCh7Ending && (
        <div className="pointer-events-none fixed inset-x-0 top-[11%] z-30 flex flex-col items-center justify-center px-4 text-center select-none">
          <div className="animate-ch-title flex flex-col items-center px-6 py-4 rounded-2xl bg-[#030B06]/95 border border-emerald-400/65 shadow-[0_0_48px_rgba(34,197,94,0.34)] max-w-2xl">
            <div className="font-mono-hud text-[11px] sm:text-xs font-bold tracking-[0.22em] text-emerald-300 uppercase">
              {hud.ch7EndingAct === 'ch7_ship_ready'
                ? 'NEW INTERSTELLAR SPACESHIP COMPLETED & PRESSURIZED'
                : 'CHAPTER 7 PART 1 COMPLETE · THE NORDICS ARC'}
            </div>
            <div
              className="mt-1 font-display font-black tracking-[0.12em] text-xl sm:text-3xl uppercase"
              style={{
                color: '#4ADE80',
                textShadow: '0 0 16px rgba(34, 197, 94, 0.85)',
              }}
            >
              {hud.ch7EndingAct === 'ch7_part2_coming_soon' ? 'PART 2 COMING SOON' : 'SPACESHIP READY'}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Touch Look Surface (Combat, Tasks, Hack Gate, Starship Rescue Seat, OR Flying Car Seat) */}
      {(inCombat ||
        inTasks ||
        (inCh6Hack && !hud.ch6Hack.modalOpen) ||
        (hud.phase === 'rescue' && hud.rescueAct === 'starship_cabin') ||
        inCh4FlyingCar) &&
        (hud.touchControlsEnabled || hud.phase === 'rescue' || inCh4FlyingCar) && (
          <div
            onPointerDown={handleLookDown}
            onPointerMove={handleLookMove}
            onPointerUp={handleLookUp}
            onPointerCancel={handleLookUp}
            aria-label="Touch aim area"
            className={`pointer-events-auto fixed inset-y-0 right-0 z-0 touch-none ${
              hud.phase === 'rescue' || inCh4FlyingCar ? 'left-0' : 'left-[34%]'
            }`}
          />
        )}

      {/* Projected 3D Squad & Remote Player Nameplates */}
      {(inCutscene || inTasks || inCh6Hack || inCombat) &&
        hud.squadLabels.map((lbl) => {
          if (!lbl.visible) return null;
          const member = CREW_MANIFEST.find((m) => m.id === lbl.id);
          const hpPct =
            lbl.isRemotePlayer && lbl.maxHp ? Math.max(0, Math.min(100, ((lbl.hp ?? 0) / lbl.maxHp) * 100)) : null;
          return (
            <div
              key={lbl.id}
              className="pointer-events-none fixed -translate-x-1/2 -translate-y-full px-2 py-0.5 text-xs font-medium tracking-wide bg-[#070B14]/85 border border-white/15 rounded"
              style={{
                left: `${lbl.x}px`,
                top: `${lbl.y}px`,
                color: lbl.color ?? member?.accent ?? '#F8FAFC',
              }}
            >
              <div className="flex items-center gap-1 whitespace-nowrap">
                {lbl.isRemotePlayer && (
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: lbl.color }}
                  />
                )}
                <span>{lbl.name}</span>
                {lbl.isRemotePlayer && lbl.voiceSpeaking && (
                  <Mic className="w-3 h-3 text-emerald-400 animate-pulse shrink-0" />
                )}
              </div>
              {hpPct !== null && (
                <div className="mt-0.5 h-1 w-full min-w-[44px] bg-slate-900 rounded-sm overflow-hidden">
                  <div
                    className={`h-full ${hpPct > 35 ? 'bg-emerald-400' : 'bg-red-500'}`}
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}

      {/* TOP BAR */}
      {!isCh2Title && !isCh6TitleCard && !isCh7TitleCard && (
      <div
        className={`relative z-20 flex items-start justify-between gap-2 sm:gap-4 ${
          isCompactLandscape ? 'p-2 px-3' : 'p-3 sm:p-5'
        }`}
      >
        {/* Top-Left Location, Wave/Task Info & (in compact mobile landscape) Health/Shield */}
        <div className="flex flex-col gap-1.5">
          <div
            className={`pointer-events-auto bg-[#060B15]/84 backdrop-blur-md border border-white/14 rounded-xl shadow-lg max-w-[54vw] sm:max-w-none ${
              isCompactLandscape ? 'px-2.5 py-1.5' : 'px-3 py-2 sm:px-3.5 sm:py-2.5'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400 truncate">
              <span className="font-mono-hud text-amber-400 font-semibold">{hud.missionYear}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{hud.locationLabel}</span>
              {hud.graphics.showFps && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-mono-hud font-semibold ${
                      hud.fps >= 50 ? 'text-emerald-400' : hud.fps >= 30 ? 'text-amber-300' : 'text-red-400'
                    }`}
                  >
                    {hud.fps} FPS
                  </span>
                </>
              )}
              {hud.multiplayer.roomCode && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline font-mono-hud text-emerald-400 font-semibold">
                    Room {hud.multiplayer.roomCode} ({hud.multiplayer.players.length})
                  </span>
                </>
              )}
            </div>
            {inCombat && (
              <div className="mt-0.5 flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm font-display font-semibold text-slate-100 whitespace-nowrap">
                {isDuel ? (
                  <>
                    <span className={hud.phase === 'duel_space' ? 'text-sky-300' : 'text-rose-300'}>
                      {hud.phase === 'duel_space' ? 'SPACESHIP DUEL' : 'GUN FIGHT DUEL'}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="font-mono-hud text-amber-300">
                      First to {hud.duelTargetKills}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline text-slate-600">
                      ·
                    </span>
                    <span className="hidden sm:inline font-mono-hud text-emerald-300">
                      {hud.kills} K · {hud.score.toLocaleString()} pts
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      {hud.endlessMode ? `Wave ${hud.wave}` : `Wave ${hud.wave}/${hud.totalWaves}`}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      /
                    </span>
                    <span className="font-mono-hud text-sky-400">
                      {hud.enemiesRemaining}{' '}
                      {hud.phase === 'ch5_p3_combat'
                        ? 'Alien Ships'
                        : hud.phase === 'ch4_p2_combat'
                          ? 'UFOs'
                          : hud.phase === 'ch6_corridor_combat' || hud.phase === 'ch6_lab_combat'
                            ? 'Greys'
                            : 'Keis'}
                    </span>
                    {hud.phase === 'ch6_lab_combat' && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">
                          /
                        </span>
                        <span
                          className={`font-mono-hud ${
                            hud.ch6DestructiblesDestroyed >= hud.ch6DestructiblesTotal
                              ? 'text-emerald-400'
                              : 'text-purple-300'
                          }`}
                        >
                          Lab Targets {hud.ch6DestructiblesDestroyed}/{hud.ch6DestructiblesTotal}
                        </span>
                      </>
                    )}
                    {hud.phase === 'ch4_planet_combat' && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">
                          /
                        </span>
                        <span
                          className={`font-mono-hud ${
                            hud.ch4SamplesCollected >= hud.ch4SamplesTotal
                              ? 'text-emerald-400'
                              : 'text-cyan-300'
                          }`}
                        >
                          Samples {hud.ch4SamplesCollected}/{hud.ch4SamplesTotal}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className="hidden sm:inline text-slate-600">
                      /
                    </span>
                    <span className="hidden sm:inline font-mono-hud text-amber-300">
                      {hud.score.toLocaleString()} pts
                    </span>
                  </>
                )}
              </div>
            )}
            {inCh6Hack && (
              <div className="mt-0.5 flex items-center gap-2 text-xs sm:text-sm font-display font-semibold text-purple-200 whitespace-nowrap">
                <Wrench className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>Bunker Blast Gate Override</span>
              </div>
            )}
            {inTasks && (
              <div className="mt-0.5 flex items-center gap-2 text-xs sm:text-sm font-display font-semibold text-slate-100 whitespace-nowrap">
                <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  {hud.phase === 'ch7_p1_hq_tasks'
                    ? 'Space HQ · New Spaceship'
                    : hud.phase === 'ch6_mothership_tasks'
                      ? 'Human Mothership'
                      : hud.phase === 'ch5_p2_hq_tasks'
                        ? 'Earth HQ Defense'
                        : hud.phase === 'ch5_giant_lab'
                          ? 'Giant R&D Lab'
                          : hud.phase === 'ch4_hq_tasks'
                            ? 'Warp Drive Build'
                            : hud.phase === 'ch4_station_build'
                              ? 'Station Docking'
                              : hud.phase === 'ch4_station_labs'
                                ? 'Bio-Lab Experiments'
                                : hud.phase === 'ch2_ship_tasks'
                                  ? 'Starship & EVA'
                                  : hud.phase === 'ch2_base_tasks'
                                    ? 'Ares-01 Base'
                                    : 'Shuttle Systems'}
                </span>
                <span className="font-mono-hud text-sky-400">
                  {completedTasksCount}/{hud.shuttleTasks.length}
                </span>
              </div>
            )}
          </div>

          {/* Chapter 6 Hack Gate Objective Checklist */}
          {inCh6Hack && (
            <div
              className={`animate-ui-panel pointer-events-auto bg-[#060B15]/88 backdrop-blur-md border border-purple-400/35 rounded-xl shadow-lg ${
                isCompactLandscape ? 'p-2 w-56' : 'p-2.5 sm:p-3 w-64 sm:w-72'
              }`}
            >
              <div className="text-[11px] font-medium text-purple-300 mb-1.5">
                Wire &amp; Password Gate Sequence
              </div>
              <div className="flex flex-col gap-1.5 text-xs">
                {[
                  { label: '1. Grab Power Wire Cable', done: hud.ch6Hack.wireGrabbed },
                  { label: '2. Plug Wire into Gate Socket', done: hud.ch6Hack.wirePlugged },
                  { label: '3. Hack Computer Password', done: hud.ch6Hack.passwordCracked },
                  { label: '4. Enter Giant Weapons Lab', done: hud.ch6Hack.gateOpen && false },
                ].map((step) => (
                  <div key={step.label} className="flex items-center gap-1.5">
                    <span
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                        step.done
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                          : 'border-purple-400/40 bg-slate-900'
                      }`}
                    >
                      {step.done && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span className={step.done ? 'text-emerald-300 line-through' : 'text-slate-200'}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tasks Checklist during shuttle_tasks / ch2_* / ch4_* / ch5_* / ch6_mothership_tasks */}
          {inTasks && (
            <div
              className={`animate-ui-panel pointer-events-auto bg-[#060B15]/86 backdrop-blur-md border border-white/14 rounded-xl shadow-lg ${
                isCompactLandscape ? 'p-2 w-52' : 'p-2.5 sm:p-3 w-60 sm:w-72'
              }`}
            >
              <div className="text-[11px] font-medium text-slate-400 mb-1.5">
                {hud.phase === 'ch7_p1_hq_tasks'
                  ? 'Space HQ · 5 Spaceship Construction Tasks'
                  : hud.phase === 'ch6_mothership_tasks'
                    ? 'Mothership · 8 Prep Stations for Planet AARON'
                    : hud.phase === 'ch5_p2_hq_tasks'
                      ? 'Earth HQ · 40h Defense & Weapons Prep'
                      : hud.phase === 'ch5_giant_lab'
                        ? 'Giant Lab · 74h Ships, Guns & Spy UFO Forge'
                        : hud.phase === 'ch4_hq_tasks'
                          ? 'Space HQ · Build Alcubierre Warp Drive'
                          : hud.phase === 'ch4_station_build'
                            ? 'Andromeda Orbit · Dock 6 Station Modules'
                            : hud.phase === 'ch4_station_labs'
                              ? 'Orbital Bio-Lab · Sample Experiments'
                              : hud.phase === 'ch2_ship_tasks'
                                ? 'Mars Transit & EVA Inspection'
                                : hud.phase === 'ch2_base_tasks'
                                  ? 'Mars Base Activation Checklist'
                                  : 'Pre-Burn Flight Checklist'}
              </div>
              <div className="flex flex-col gap-1.5 max-h-[42dvh] overflow-y-auto pr-1">
                {hud.shuttleTasks.map((task) => (
                  <div key={task.id} className="text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                            task.completed
                              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                              : 'border-white/20 bg-slate-900'
                          }`}
                        >
                          {task.completed && <Check className="w-2.5 h-2.5" />}
                        </span>
                        <span
                          className={`truncate font-medium ${
                            task.completed ? 'text-emerald-300 line-through' : 'text-slate-200'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <span className="font-mono-hud text-[11px] text-slate-400 shrink-0">
                        {Math.round(task.progress)}%
                      </span>
                    </div>
                    {!isCompactLandscape && (
                      <div className="mt-1 h-1 w-full bg-slate-900 rounded-sm overflow-hidden">
                        <div
                          className="h-full transition-all duration-100"
                          style={{
                            width: `${task.progress}%`,
                            backgroundColor: task.completed ? '#10B981' : task.accentHex,
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compact Landscape Health/Shield placed top-left so bottom-left stays open for joystick */}
          {inCombat && isCompactLandscape && (
            <div className="pointer-events-auto bg-[#080D18]/85 border border-white/12 rounded-lg px-2.5 py-1.5 w-44">
              <div className="flex items-center justify-between text-[10px] mb-0.5">
                <span className="text-sky-300 font-medium">Shield</span>
                <span className="font-mono-hud text-sky-300">
                  {hud.shield}/{hud.maxShield}
                </span>
              </div>
              <div className="h-1 w-full bg-slate-900 rounded-sm overflow-hidden mb-1">
                <div
                  className="h-full bg-sky-400 transition-all duration-100"
                  style={{ width: `${(hud.shield / hud.maxShield) * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] mb-0.5">
                <span className="text-slate-200 font-medium">Suit</span>
                <span className="font-mono-hud text-white font-semibold">
                  {hud.health}/{hud.maxHealth}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-900 rounded-sm overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    hud.health > 35 ? 'bg-emerald-400' : 'bg-red-500'
                  }`}
                  style={{ width: `${(hud.health / hud.maxHealth) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-Center Boss Health Bar / Live Duel Scoreboard / Wave Banner */}
        <div className="hidden sm:flex flex-col items-center gap-1.5 max-w-md w-full">
          {isDuel && hud.multiplayer.players.length > 0 && (
            <div
              className={`pointer-events-auto w-full bg-[#060B15]/88 backdrop-blur-md border border-white/14 rounded-xl shadow-lg ${
                isCompactLandscape ? 'px-2.5 py-1.5 max-w-xs' : 'px-3.5 py-2'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-display font-bold text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Swords className="w-3 h-3 text-rose-400" />
                  <span>{hud.phase === 'duel_space' ? 'Spaceship Duel' : 'Gun Duel'} Standings</span>
                </span>
                <span className="font-mono-hud text-amber-300">Target {hud.duelTargetKills} K</span>
              </div>
              <div className="flex flex-col gap-1">
                {[...hud.multiplayer.players]
                  .sort((a, b) => b.kills - a.kills || (a.deaths ?? 0) - (b.deaths ?? 0))
                  .slice(0, 4)
                  .map((p) => {
                    const isSelf = p.id === hud.multiplayer.playerId;
                    const hpPct = Math.max(0, Math.min(100, Math.round((p.hp / Math.max(1, p.maxHp)) * 100)));
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between gap-2 text-xs px-2 py-0.5 rounded ${
                          isSelf ? 'bg-sky-500/15 border border-sky-400/35' : 'bg-slate-900/60'
                        }`}
                      >
                        <span className="truncate font-semibold text-white">
                          {p.name}
                          {isSelf ? ' (You)' : ''}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="w-12 h-1 bg-slate-800 rounded-sm overflow-hidden">
                            <div
                              className={`h-full ${hpPct > 35 ? 'bg-emerald-400' : 'bg-red-500'}`}
                              style={{ width: `${hpPct}%` }}
                            />
                          </div>
                          <span className="font-mono-hud text-[11px] text-amber-300 font-bold">
                            {p.kills}/{p.deaths ?? 0}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {isDuel && hud.duelKillFeed.length > 0 && !isCompactLandscape && (
            <div className="flex flex-col items-center gap-0.5">
              {hud.duelKillFeed.slice(0, 3).map((entry) => (
                <div
                  key={entry.id}
                  className="bg-[#060B15]/85 border border-white/12 rounded-md px-2.5 py-0.5 text-[11px] text-slate-200 flex items-center gap-1.5"
                >
                  <span className="font-semibold text-amber-300">{entry.killerName}</span>
                  <span className="text-slate-400">eliminated</span>
                  <span className="font-semibold text-rose-300">{entry.victimName}</span>
                </div>
              ))}
            </div>
          )}

          {inCombat && hud.bossName && (
            <div
              key={hud.bossName}
              className={`animate-ui-slide-down w-full bg-[#060B15]/90 backdrop-blur-md border border-red-500/45 rounded-xl shadow-[0_12px_32px_rgba(239,68,68,0.22)] ${
                isCompactLandscape ? 'px-3 py-1.5 max-w-xs' : 'px-4 py-2.5'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-display font-bold text-red-400 mb-1">
                <span>{hud.bossName}</span>
                <span className="font-mono-hud">
                  {hud.bossHealth} / {hud.bossMaxHealth}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-900 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-100"
                  style={{ width: `${(hud.bossHealth / hud.bossMaxHealth) * 100}%` }}
                />
              </div>
            </div>
          )}

          {inCombat && hud.waveBanner && (
            <div
              key={hud.waveBanner}
              className={`animate-ui-slide-down bg-[#060B15]/90 backdrop-blur-md border border-sky-400/40 rounded-xl shadow-[0_8px_28px_rgba(56,189,248,0.2)] text-center font-display font-bold tracking-wide text-sky-300 ${
                isCompactLandscape ? 'px-3.5 py-1 text-xs' : 'px-5 py-2 text-base'
              }`}
            >
              {hud.waveBanner}
            </div>
          )}
        </div>

        {/* Top-Right Controls & Squad Radio */}
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {!inCombat && !inTasks && !inCh6Hack && !isCompactLandscape && (
              <>
                <APKDownloadButton variant="compact" />
                <PCInstallButton variant="compact" />
                <PWAInstallButton variant="compact" />
              </>
            )}
            {(inCutscene || inTasks || inCh6Hack) &&
              (!hud.multiplayer.enabled || hud.multiplayer.isHost) && (
                <button
                  type="button"
                  onClick={onSkipStory}
                  className={`flex items-center gap-1.5 bg-[#080D18]/88 hover:bg-slate-800 border border-white/15 text-slate-200 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompactLandscape ? 'px-3 py-1.5 min-h-[38px]' : 'px-3.5 py-2.5 min-h-[44px]'
                  }`}
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>
                    {hud.phase === 'shuttle_tasks'
                      ? 'Proceed to Europa'
                      : hud.phase === 'rescue'
                        ? 'Skip Rescue'
                        : hud.phase === 'ch2_story'
                          ? 'Skip to Tasks'
                          : hud.phase === 'ch2_ship_tasks'
                            ? 'Land on Mars'
                            : hud.phase === 'ch2_mars_arrival'
                              ? 'Enter Mars Base'
                              : hud.phase === 'ch2_base_tasks'
                                ? 'Start Mars Defense'
                                : hud.phase === 'ch3_story'
                                  ? 'Skip to Dogfight'
                                  : hud.phase === 'ch3_return'
                                    ? 'Finish Return'
                                    : hud.phase === 'ch4_story'
                                      ? 'Skip to Space HQ'
                                      : hud.phase === 'ch4_hq_tasks'
                                        ? 'Launch Warp Drive'
                                        : hud.phase === 'ch4_warp_launch'
                                          ? 'Land on Andromeda'
                                          : hud.phase === 'ch4_station_build'
                                            ? 'Enter Bio-Lab'
                                            : hud.phase === 'ch4_station_labs'
                                              ? 'Start Part 2'
                                              : hud.phase === 'ch4_p2_story'
                                                ? 'Launch Fighters'
                                                : hud.phase === 'ch5_easter_egg'
                                                  ? 'Finish Teaser'
                                                  : hud.phase === 'ch5_p1_story'
                                                    ? 'Enter Giant Lab'
                                                    : hud.phase === 'ch5_giant_lab'
                                                      ? 'Launch Spy UFO'
                                                      : hud.phase === 'ch5_spy_launch'
                                                        ? 'Complete Part 1'
                                                        : hud.phase === 'ch5_p2_story'
                                                          ? 'Enter Earth HQ'
                                                          : hud.phase === 'ch5_p2_hq_tasks'
                                                            ? 'Grab Guns & Launch'
                                                            : hud.phase === 'ch5_p2_launch_ending'
                                                              ? 'Complete Part 2'
                                                              : hud.phase === 'ch5_p3_story'
                                                                ? 'Launch Fleet'
                                                                : hud.phase === 'ch5_p3_laser_ending'
                                                                  ? 'Complete Ch. 5'
                                                                  : hud.phase === 'ch6_story'
                                                                    ? 'Board Mothership'
                                                                    : hud.phase === 'ch6_mothership_tasks'
                                                                      ? 'Drop at Bunker'
                                                                      : hud.phase === 'ch6_bunker_story'
                                                                        ? 'Enter Bunker'
                                                                        : hud.phase === 'ch6_hack_gate'
                                                                          ? 'Breach Giant Lab'
                                                                          : hud.phase === 'ch6_return_story'
                                                                            ? 'Complete Ch. 6'
                                                                            : hud.phase === 'ch7_p1_story'
                                                                              ? 'Skip to Ship Build'
                                                                              : hud.phase === 'ch7_p1_hq_tasks'
                                                                                ? 'Finish Ship Build'
                                                                                : hud.phase === 'ch7_p1_ending'
                                                                                  ? 'Complete Part 1'
                                                                                  : 'Skip Intro'}
                  </span>
                </button>
              )}
            {(hud.touchControlsEnabled || isCompactLandscape || isPortraitMobile) && (
              <button
                type="button"
                onClick={handleToggleLandscapeMode}
                aria-label={isFullscreen ? 'Exit fullscreen landscape' : 'Enter landscape mode'}
                title="Landscape Fullscreen Mode"
                className={`flex items-center justify-center gap-1.5 border rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isCompactLandscape ? 'min-w-[38px] min-h-[38px] px-2.5' : 'min-w-[44px] min-h-[44px] px-2.5'
                } ${
                  isFullscreen
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : isPortraitMobile
                      ? 'bg-sky-500/20 border-sky-400/50 text-sky-300 text-xs font-medium'
                      : 'bg-[#080D18]/88 hover:bg-slate-800 border-white/15 text-slate-200'
                }`}
              >
                {isPortraitMobile ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Landscape</span>
                  </>
                ) : isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}
            {(inCombat || inTasks || inCh6Hack) && (
              <button
                type="button"
                onClick={onToggleTouchControls}
                aria-label={hud.touchControlsEnabled ? 'Hide touch controls' : 'Show touch controls'}
                title={hud.touchControlsEnabled ? 'Touch Controls: On' : 'Touch Controls: Off'}
                className={`flex items-center justify-center border rounded-lg transition-colors cursor-pointer ${
                  isCompactLandscape ? 'min-w-[38px] min-h-[38px] px-2' : 'min-w-[44px] min-h-[44px] px-2.5'
                } ${
                  hud.touchControlsEnabled
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                    : 'bg-[#080D18]/88 hover:bg-slate-800 border-white/15 text-slate-300'
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            )}
            {(inCutscene || inTasks || inCh6Hack || inCombat) && (
              <button
                type="button"
                onClick={() => {
                  const next = !chatOpen;
                  if (next) {
                    onPauseAimForChat();
                    window.setTimeout(() => chatInputRef.current?.focus(), 30);
                  }
                  setChatOpen(next);
                }}
                aria-label="Toggle squad and room chat"
                title="Squad Chat (T)"
                className={`relative flex items-center justify-center gap-1 border rounded-lg transition-colors cursor-pointer ${
                  isCompactLandscape ? 'min-w-[38px] min-h-[38px] px-2' : 'min-w-[44px] min-h-[44px] px-2.5'
                } ${
                  chatOpen
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : 'bg-[#080D18]/88 hover:bg-slate-800 border-white/15 text-slate-200'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden md:inline text-xs font-medium">Chat</span>
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 font-mono-hud text-[10px] font-bold flex items-center justify-center">
                    {unreadChatCount}
                  </span>
                )}
              </button>
            )}
            {(inCutscene || inTasks || inCh6Hack || inCombat) && (
              <button
                type="button"
                onClick={() => {
                  onPauseAimForChat();
                  setShopOpen(true);
                }}
                aria-label="Open Armory Shop"
                title={`Armory Shop · ${hud.shop.coins.toLocaleString()} Coins (+13/kill)`}
                className={`flex items-center justify-center gap-1.5 bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/50 text-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCompactLandscape ? 'min-h-[38px] px-2.5 text-xs' : 'min-h-[44px] px-3 text-xs font-semibold'
                }`}
              >
                <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-mono-hud font-bold text-amber-300">
                  {hud.shop.coins.toLocaleString()}
                </span>
                <span className="hidden sm:inline">Shop</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onPauseAimForChat();
                setGraphicsOpen(true);
              }}
              aria-label="Graphics settings"
              title="Graphics & Performance Settings"
              className={`flex items-center justify-center bg-[#080D18]/88 hover:bg-slate-800 border border-white/15 text-sky-400 rounded-lg transition-colors cursor-pointer ${
                isCompactLandscape ? 'min-w-[38px] min-h-[38px]' : 'min-w-[44px] min-h-[44px]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            {hud.multiplayer.roomCode && hud.phase !== 'title' && (
              !hud.voiceChat.joined ? (
                <button
                  type="button"
                  disabled={hud.voiceChat.connecting}
                  onClick={onJoinVoice}
                  aria-label="Join squad voice chat"
                  title="Join Multiplayer Voice Chat"
                  className={`flex items-center justify-center gap-1 bg-emerald-500/20 hover:bg-emerald-500/32 border border-emerald-400/50 text-emerald-300 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompactLandscape ? 'min-h-[38px] px-2' : 'min-h-[44px] px-2.5'
                  }`}
                >
                  <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden md:inline">Voice</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onToggleVoiceMute}
                    aria-label={hud.voiceChat.muted ? 'Unmute voice mic' : 'Mute voice mic'}
                    title={hud.voiceChat.muted ? 'Mic Muted (Click to Unmute)' : 'Squad Voice Mic Live'}
                    className={`flex items-center justify-center gap-1 border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'min-w-[38px] min-h-[38px] px-2' : 'min-w-[44px] min-h-[44px] px-2.5'
                    } ${
                      hud.voiceChat.muted
                        ? 'bg-red-500/20 border-red-400/50 text-red-300'
                        : hud.voiceChat.speaking
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                          : 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                    }`}
                  >
                    {hud.voiceChat.muted ? <MicOff className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
                    <span className="hidden md:inline text-xs font-semibold">
                      {hud.voiceChat.muted ? 'Muted' : hud.voiceChat.speaking ? 'Live' : 'Voice'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetVoiceMode(hud.voiceChat.mode === 'open' ? 'ptt' : 'open')}
                    title="Toggle Open Mic / Push-to-Talk [V]"
                    className={`hidden sm:flex items-center justify-center bg-[#080D18]/88 hover:bg-slate-800 border border-white/15 text-slate-200 text-[11px] font-mono-hud rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'min-h-[38px] px-2' : 'min-h-[44px] px-2.5'
                    }`}
                  >
                    {hud.voiceChat.mode === 'ptt' ? 'PTT [V]' : 'OPEN'}
                  </button>
                </>
              )
            )}
            <button
              type="button"
              onClick={onToggleBgm}
              aria-label={hud.bgmEnabled ? 'Mute background music' : 'Enable background music'}
              title={`BGM: ${hud.bgmTrackLabel} (${hud.bgmEnabled ? 'On' : 'Off'})`}
              className={`flex items-center justify-center border rounded-lg transition-colors cursor-pointer ${
                isCompactLandscape ? 'min-w-[38px] min-h-[38px]' : 'min-w-[44px] min-h-[44px]'
              } ${
                hud.bgmEnabled && !hud.muted
                  ? 'bg-[#080D18]/88 hover:bg-slate-800 border-white/15 text-amber-400'
                  : 'bg-[#080D18]/88 hover:bg-slate-800 border-white/15 text-slate-500'
              }`}
            >
              <Music className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleVoice}
              aria-label={hud.voiceEnabled ? 'Disable character voices' : 'Enable character voices'}
              title={hud.voiceEnabled ? 'Character Voices: On' : 'Character Voices: Off'}
              className={`flex items-center justify-center border rounded-lg transition-colors cursor-pointer ${
                isCompactLandscape ? 'min-w-[38px] min-h-[38px]' : 'min-w-[44px] min-h-[44px]'
              } ${
                hud.voiceEnabled
                  ? 'bg-[#080D18]/88 hover:bg-slate-800 border-white/15 text-emerald-400'
                  : 'bg-[#080D18]/88 hover:bg-slate-800 border-white/15 text-slate-500'
              }`}
            >
              {hud.voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>
            {hud.multiplayer.roomCode && hud.phase !== 'title' && (
              <button
                type="button"
                onClick={onLeaveRoom}
                aria-label="Leave multiplayer room"
                title="Leave Multiplayer Room"
                className={`flex items-center justify-center bg-[#080D18]/88 hover:bg-red-950/60 border border-white/15 text-slate-300 hover:text-red-300 rounded-lg transition-colors cursor-pointer ${
                  isCompactLandscape ? 'min-w-[38px] min-h-[38px]' : 'min-w-[44px] min-h-[44px]'
                }`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
              className={`flex items-center justify-center bg-[#080D18]/88 hover:bg-slate-800 border border-white/15 text-slate-200 rounded-lg transition-colors cursor-pointer ${
                isCompactLandscape ? 'min-w-[38px] min-h-[38px]' : 'min-w-[44px] min-h-[44px]'
              }`}
            >
              {hud.muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
            </button>
          </div>

          {(inCombat || inTasks || inCh6Hack) && hud.radioCallout && !isCompactLandscape && (
            <div
              key={`${hud.radioCallout.speaker}-${hud.radioCallout.text}`}
              className="animate-ui-slide-left hidden sm:block max-w-xs bg-[#060B15]/88 backdrop-blur-md border border-white/14 rounded-xl px-3.5 py-2.5 text-xs shadow-lg"
            >
              <div className="font-display font-bold" style={{ color: hud.radioCallout.color }}>
                {hud.radioCallout.speaker}
              </div>
              <div className="mt-0.5 text-slate-200 leading-snug">{hud.radioCallout.text}</div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Mobile Boss / Wave Toast */}
      {inCombat && (hud.bossName || hud.waveBanner) && (
        <div className="sm:hidden px-3 -mt-1 flex flex-col items-center gap-1.5 z-20">
          {hud.bossName && (
            <div
              key={hud.bossName}
              className="animate-ui-slide-down w-full max-w-xs bg-[#080D18]/90 border border-red-500/40 rounded-lg px-3 py-1.5"
            >
              <div className="flex items-center justify-between text-[11px] font-display font-bold text-red-400 mb-1">
                <span>{hud.bossName}</span>
                <span className="font-mono-hud">
                  {hud.bossHealth} / {hud.bossMaxHealth}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-900 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-100"
                  style={{ width: `${(hud.bossHealth / hud.bossMaxHealth) * 100}%` }}
                />
              </div>
            </div>
          )}
          {hud.waveBanner && (
            <div
              key={hud.waveBanner}
              className="animate-ui-slide-down bg-[#080D18]/90 border border-sky-400/35 rounded-lg px-3.5 py-1 text-center font-display text-xs font-bold text-sky-300"
            >
              {hud.waveBanner}
            </div>
          )}
        </div>
      )}

      {/* CENTER OVERLAYS */}
      <div className="relative z-20 flex-1 flex items-center justify-center px-3 sm:px-4 min-h-0">
        {/* TITLE SCREEN */}
        {hud.phase === 'title' && introDone && (
          <TitleScreen
            hud={hud}
            isCompactLandscape={isCompactLandscape}
            onStartStory={onStartStory}
            onStartShuttleTasks={onStartShuttleTasks}
            onSkipStory={onSkipStory}
            onStartChapter2={onStartChapter2}
            onStartChapter3={onStartChapter3}
            onStartChapter4={onStartChapter4}
            onStartChapter5={onStartChapter5}
            onStartChapter6={onStartChapter6}
            onStartChapter7={onStartChapter7}
            onCreateRoom={onCreateRoom}
            onJoinRoom={onJoinRoom}
            onLeaveRoom={onLeaveRoom}
            onUpdateProfile={onUpdateProfile}
            onSendChat={onSendChat}
            onOpenGraphics={() => setGraphicsOpen(true)}
            onOpenShop={() => setShopOpen(true)}
            onJoinVoice={onJoinVoice}
            onLeaveVoice={onLeaveVoice}
            onToggleVoiceMute={onToggleVoiceMute}
            onSetVoiceMode={onSetVoiceMode}
            onSetVoiceVolume={onSetVoiceVolume}
            onTogglePeerVoiceMute={onTogglePeerVoiceMute}
            onStartDuel={onStartDuel}
            onUnlockChaptersCode={onUnlockChaptersCode}
            onResetChapterProgress={onResetChapterProgress}
          />
        )}

        {/* CHAPTER 6 HACK GATE CENTER RETICLE & ACTION PROMPT */}
        {inCh6Hack && !hud.ch6Hack.modalOpen && (
          <div className="pointer-events-none relative flex flex-col items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-300 ring-2 ring-purple-400/40" />

            {hud.ch6Hack.nearbyAction ? (
              <button
                type="button"
                onClick={() => onTapTaskWork()}
                className="animate-ui-panel pointer-events-auto mt-6 w-72 max-w-[82vw] bg-[#060B15]/92 hover:bg-purple-950/60 backdrop-blur-md border border-purple-400/60 rounded-xl p-3 shadow-xl cursor-pointer text-left transition-transform duration-150 active:scale-[0.98]"
              >
                <div className="text-[11px] font-mono-hud font-bold text-purple-300">
                  {hud.touchControlsEnabled ? 'TAP OR PRESS USE BUTTON' : 'PRESS [E] OR CLICK'}
                </div>
                <div className="mt-0.5 font-display font-bold text-sm text-white">
                  {hud.ch6Hack.nearbyAction === 'grab_wire'
                    ? 'Grab Heavy Power Wire Cable'
                    : hud.ch6Hack.nearbyAction === 'plug_wire'
                      ? 'Plug Wire into Blast Gate Socket'
                      : hud.ch6Hack.nearbyAction === 'open_computer'
                        ? 'Hack Security Computer Password'
                        : 'Enter Giant Weapons Lab'}
                </div>
                <div className="mt-1 text-xs text-slate-300">
                  {hud.ch6Hack.nearbyAction === 'grab_wire'
                    ? 'Splice bunker power cable from spool to gate terminal'
                    : hud.ch6Hack.nearbyAction === 'plug_wire'
                      ? 'Connect the spliced wire directly into the gate lock'
                      : hud.ch6Hack.nearbyAction === 'open_computer'
                        ? 'Enter 4-digit override code to drop the blast gate'
                        : 'Walk through the open blast gate into the Giant Lab'}
                </div>
              </button>
            ) : (
              <div className="mt-6 bg-[#060B15]/84 border border-purple-400/35 rounded-xl px-4 py-2 text-center max-w-xs">
                <div className="text-xs font-display font-bold text-purple-200">
                  {!hud.ch6Hack.wireGrabbed
                    ? 'Next: Grab Power Wire Spool on the left'
                    : !hud.ch6Hack.wirePlugged
                      ? 'Next: Plug Wire into Blast Gate Socket'
                      : !hud.ch6Hack.passwordCracked
                        ? 'Next: Hack Password on Computer Terminal (right)'
                        : 'Blast Gate Open! Walk Forward into Giant Lab'}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TASKS CENTER RETICLE & PROXIMITY PROMPT */}
        {inTasks && (
          <div className="pointer-events-none relative flex flex-col items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-300 ring-2 ring-sky-400/30" />

            {hud.nearbyTask && !hud.nearbyTask.completed && (
              <div
                onClick={() => onTapTaskWork(hud.nearbyTask?.id)}
                className="animate-ui-panel pointer-events-auto mt-6 w-72 max-w-[82vw] bg-[#060B15]/90 backdrop-blur-md border border-sky-400/50 rounded-xl p-3 shadow-xl cursor-pointer transition-transform duration-150 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span style={{ color: hud.nearbyTask.accentHex }}>{hud.nearbyTask.stationLabel}</span>
                  <span className="font-mono-hud text-white">{Math.round(hud.nearbyTask.progress)}%</span>
                </div>
                <div className="mt-0.5 font-display font-bold text-sm text-white">
                  {hud.nearbyTask.title}
                </div>
                <div className="mt-1 text-xs text-slate-300">{hud.nearbyTask.subtitle}</div>
                <div className="mt-2 h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-75"
                    style={{
                      width: `${hud.nearbyTask.progress}%`,
                      backgroundColor: hud.nearbyTask.accentHex,
                    }}
                  />
                </div>
                <div className="mt-2 text-[11px] font-medium text-amber-300">
                  {hud.touchControlsEnabled
                    ? 'Hold INTERACT button to calibrate'
                    : 'Hold [E] or Click to complete'}
                </div>
              </div>
            )}

            {allShuttleTasksDone && (
              <div className="mt-6 bg-emerald-950/90 border border-emerald-400/50 rounded-xl px-4 py-2.5 text-center">
                <div className="font-display font-bold text-sm text-emerald-300">
                  {hud.phase === 'ch7_p1_hq_tasks'
                    ? 'All 5 Spaceship Tasks Complete'
                    : hud.phase === 'ch6_mothership_tasks'
                      ? 'Human Mothership Prepped for Planet AARON'
                      : hud.phase === 'ch5_p2_hq_tasks'
                        ? 'All Earth HQ Systems Armed'
                        : hud.phase === 'ch5_giant_lab'
                          ? 'All High-Tech Ships, Guns & Spy UFO Built'
                          : hud.phase === 'ch4_hq_tasks'
                            ? 'Alcubierre Warp Drive Online'
                            : hud.phase === 'ch4_station_build'
                              ? 'Andromeda Space Station Assembled'
                              : hud.phase === 'ch4_station_labs'
                                ? 'All Andromeda Sample Experiments Complete'
                                : hud.phase === 'ch2_ship_tasks'
                                  ? 'Starship & Engine Checks Complete'
                                  : hud.phase === 'ch2_base_tasks'
                                    ? 'Mars Base Systems Online'
                                    : 'All Shuttle Systems Verified'}
                </div>
                <div className="text-xs text-slate-200">
                  {hud.phase === 'ch7_p1_hq_tasks'
                    ? 'New spaceship pressurized and ready in Space HQ...'
                    : hud.phase === 'ch6_mothership_tasks'
                      ? 'Spy UFO deploying squad right outside Planet AARON Bunker gate...'
                      : hud.phase === 'ch5_p2_hq_tasks'
                        ? 'Grabbing lab guns, dabbing up the squad, and launching from Earth...'
                        : hud.phase === 'ch5_giant_lab'
                          ? 'Dispatching Stealth Spy UFO to monitor alien planet "AARON"...'
                          : hud.phase === 'ch4_hq_tasks'
                            ? 'Engaging intergalactic Warp Drive toward Andromeda...'
                            : hud.phase === 'ch4_station_build'
                              ? 'Pressurizing Bio-Lab modules for sample analysis...'
                              : hud.phase === 'ch4_station_labs'
                                ? 'Transmitting Andromeda cryo-flora discoveries to Neo-Earth!'
                                : hud.phase === 'ch2_ship_tasks'
                                  ? 'Initiating Mars landing burn toward Ares-01...'
                                  : hud.phase === 'ch2_base_tasks'
                                    ? 'Warning: Keis Perimeter Breach on Mars!'
                                    : 'Engaging Jovian transfer burn toward Europa...'}
                </div>
              </div>
            )}

            {!hud.nearbyTask && hud.nearbyCrewmate && !allShuttleTasksDone && (
              <div className="pointer-events-auto mt-6 bg-[#080D18]/90 border border-white/15 rounded-xl px-3.5 py-2.5 flex items-center gap-3 shadow-lg">
                <div>
                  <div className="text-xs font-display font-bold" style={{ color: hud.nearbyCrewmate.accent }}>
                    {hud.nearbyCrewmate.name}
                  </div>
                  <div className="text-[11px] text-slate-400">{hud.nearbyCrewmate.role}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onInteractCrew}
                    className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-xs px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    Talk [C]
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPauseAimForChat();
                      setChatTarget(hud.nearbyCrewmate!.id);
                      setChatOpen(true);
                      window.setTimeout(() => chatInputRef.current?.focus(), 30);
                    }}
                    className="bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    Chat
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* COMBAT RETICLE */}
        {inCombat && (
          <div className="pointer-events-none relative flex flex-col items-center justify-center">
            {(() => {
              const spreadPx = Math.round((hud.crosshairSpread ?? 0) * 10);
              const reticleColor = hud.killMarkerTimer > 0 ? '#EF4444' : activeAccentHex;
              return (
                <div
                  className={`relative w-7 h-7 flex items-center justify-center ${
                    hud.killMarkerTimer > 0 ? 'animate-kill-snap' : ''
                  }`}
                >
                  <span
                    className="absolute top-0 w-0.5 h-2 rounded-full transition-[transform,background-color] duration-75 ease-out"
                    style={{
                      backgroundColor: reticleColor,
                      transform: `translate3d(0, ${-spreadPx}px, 0)`,
                    }}
                  />
                  <span
                    className="absolute bottom-0 w-0.5 h-2 rounded-full transition-[transform,background-color] duration-75 ease-out"
                    style={{
                      backgroundColor: reticleColor,
                      transform: `translate3d(0, ${spreadPx}px, 0)`,
                    }}
                  />
                  <span
                    className="absolute left-0 h-0.5 w-2 rounded-full transition-[transform,background-color] duration-75 ease-out"
                    style={{
                      backgroundColor: reticleColor,
                      transform: `translate3d(${-spreadPx}px, 0, 0)`,
                    }}
                  />
                  <span
                    className="absolute right-0 h-0.5 w-2 rounded-full transition-[transform,background-color] duration-75 ease-out"
                    style={{
                      backgroundColor: reticleColor,
                      transform: `translate3d(${spreadPx}px, 0, 0)`,
                    }}
                  />
                  <span className="w-1 h-1 rounded-full bg-white" />
                </div>
              );
            })()}

            {hud.hitMarkerTimer > 0 && (
              <div
                className="animate-hit-burst absolute w-6 h-6 flex items-center justify-center"
                style={{ color: hud.killMarkerTimer > 0 ? '#EF4444' : '#F8FAFC' }}
              >
                <span className="absolute w-4 h-0.5 bg-current rotate-45" />
                <span className="absolute w-4 h-0.5 bg-current -rotate-45" />
              </div>
            )}

            {hud.reloading && (
              <div className="absolute top-9 w-24 text-center">
                <div className="text-[11px] font-medium text-amber-300 mb-1">Reloading</div>
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400"
                    style={{ width: `${Math.round(hud.reloadProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {hud.multiplayer.enabled && hud.health <= 0 && (
              <div className="mt-6 bg-red-950/90 border border-red-400/50 rounded-xl px-4 py-2.5 text-center max-w-xs">
                <div className="font-display font-bold text-sm text-red-300">
                  {isDuel ? 'Eliminated' : 'Suit Down'}
                </div>
                <div className="text-xs text-slate-200 mt-0.5 font-mono-hud">
                  {isDuel
                    ? `Respawning in ${Math.max(0.1, hud.duelRespawnLeft).toFixed(1)}s...`
                    : 'Teammates are holding the line. Reviving at start of next wave...'}
                </div>
              </div>
            )}

            {isDuel && hud.health > 0 && hud.duelSpawnShieldLeft > 0 && (
              <div className="mt-8 bg-[#060B15]/88 border border-cyan-400/50 rounded-lg px-3 py-1 text-[11px] font-mono-hud text-cyan-300">
                Spawn Shield {hud.duelSpawnShieldLeft.toFixed(1)}s
              </div>
            )}

            {hud.phase === 'ch4_planet_combat' && hud.ch4NearbySample && !hud.ch4NearbySample.collected && (
              <button
                type="button"
                onClick={() => onCollectSample(hud.ch4NearbySample?.id)}
                className="animate-ui-panel pointer-events-auto mt-6 flex items-center gap-2.5 bg-[#060B15]/92 hover:bg-slate-900 border border-cyan-400/60 rounded-xl px-4 py-2.5 shadow-xl cursor-pointer transition-transform active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4 shrink-0" style={{ color: hud.ch4NearbySample.accent }} />
                <div className="text-left">
                  <div className="text-[11px] font-mono-hud font-bold" style={{ color: hud.ch4NearbySample.accent }}>
                    {hud.touchControlsEnabled ? 'TAP TO GRAB SAMPLE' : 'PRESS [E] OR CLICK TO GRAB'}
                  </div>
                  <div className="font-display font-bold text-sm text-white">
                    {hud.ch4NearbySample.name}
                  </div>
                </div>
              </button>
            )}

            {hud.nearbyCrewmate && !chatOpen && hud.health > 0 && (
              <div className="pointer-events-auto mt-10 bg-[#080D18]/85 border border-white/15 rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs">
                <span className="font-semibold" style={{ color: hud.nearbyCrewmate.accent }}>
                  {hud.nearbyCrewmate.name}
                </span>
                <span className="text-slate-400 capitalize">({hud.nearbyCrewmate.stance})</span>
                <button
                  type="button"
                  onClick={onInteractCrew}
                  className="bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 px-2 py-0.5 rounded cursor-pointer"
                >
                  {hud.touchControlsEnabled ? 'Talk' : 'Talk [C]'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* PVP DUEL VICTORY MODAL */}
        {hud.phase === 'duel_victory' && (
          <div
            className={`animate-ui-panel pointer-events-auto max-w-md w-full max-h-[84dvh] overflow-y-auto bg-[#060B15]/92 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl ${
              isCompactLandscape ? 'p-4' : 'p-6 sm:p-7'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <Trophy className="w-3.5 h-3.5" />
              <span>
                {hud.duelMode === 'space'
                  ? 'Spaceship Dogfight Duel Complete'
                  : 'Gun Fighting Duel Complete'}
              </span>
            </div>
            <h2 className={`mt-1 font-display font-bold text-white ${isCompactLandscape ? 'text-2xl' : 'text-3xl'}`}>
              {hud.duelWinnerName ? `${hud.duelWinnerName} Wins!` : 'Duel Complete'}
            </h2>
            <p className={`mt-1.5 text-slate-300 ${isCompactLandscape ? 'text-xs' : 'text-sm'}`}>
              First player to reach {hud.duelTargetKills} eliminations in the{' '}
              {hud.duelMode === 'space' ? 'Zero-G Orbital Fighter Arena' : 'Orbital Gun Combat Deck'} claimed victory.
            </p>

            <div className="mt-4 bg-slate-900/75 border border-white/10 rounded-xl p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 pb-1.5 border-b border-white/10">
                <span>Fighter</span>
                <span className="font-mono-hud">K / D · Score</span>
              </div>
              <div className="mt-2 flex flex-col gap-1.5 text-xs">
                {[...hud.multiplayer.players]
                  .sort((a, b) => b.kills - a.kills || (a.deaths ?? 0) - (b.deaths ?? 0))
                  .map((p, idx) => {
                    const isSelf = p.id === hud.multiplayer.playerId;
                    const isWinner = p.id === hud.duelWinnerId || idx === 0;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg ${
                          isWinner
                            ? 'bg-amber-500/15 border border-amber-400/40'
                            : isSelf
                              ? 'bg-sky-500/10 border border-sky-400/25'
                              : 'bg-[#060B15]/70'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono-hud text-[11px] text-slate-400">#{idx + 1}</span>
                          <span className="font-semibold text-white truncate">
                            {p.name}
                            {isSelf ? ' (You)' : ''}
                          </span>
                        </div>
                        <span className="font-mono-hud font-bold text-amber-300 shrink-0">
                          {p.kills} / {p.deaths ?? 0} · {p.score.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className={`flex flex-wrap items-center gap-2.5 ${isCompactLandscape ? 'mt-3' : 'mt-5'}`}>
              {(!hud.multiplayer.enabled || hud.multiplayer.isHost) ? (
                <>
                  <button
                    type="button"
                    onClick={() => onStartDuel('gun', hud.duelTargetKills || 5)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Crosshair className="w-4 h-4" />
                    <span>Rematch: Gun Duel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartDuel('space', hud.duelTargetKills || 5)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Rematch: Space Duel</span>
                  </button>
                  <button
                    type="button"
                    onClick={onReturnToLobby}
                    className="w-full flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[40px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Back to Room Lobby</span>
                  </button>
                </>
              ) : (
                <div className="w-full flex items-center justify-between gap-2 text-xs text-sky-300">
                  <span>Waiting for host to start rematch or return to lobby...</span>
                  <button
                    type="button"
                    onClick={onLeaveRoom}
                    className="bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 px-3 py-2 rounded-lg cursor-pointer"
                  >
                    Leave Room
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VICTORY / CHAPTER 2 / CHAPTER 3 / CHAPTER 4 / CHAPTER 5 / CHAPTER 6 / CHAPTER 7 VICTORY / GAME OVER MODAL */}
        {(hud.phase === 'victory' ||
          hud.phase === 'ch2_victory' ||
          hud.phase === 'ch3_victory' ||
          hud.phase === 'ch4_victory' ||
          hud.phase === 'ch5_p1_victory' ||
          hud.phase === 'ch5_p2_victory' ||
          hud.phase === 'ch5_p3_victory' ||
          hud.phase === 'ch6_victory' ||
          hud.phase === 'ch7_p1_victory' ||
          hud.phase === 'gameover') && (
          <div
            className={`animate-ui-panel pointer-events-auto max-w-md w-full max-h-[84dvh] overflow-y-auto border border-white/15 rounded-2xl shadow-2xl ${
              hud.phase === 'ch7_p1_victory' ? 'bg-[#040E08]/96 border-emerald-400/45' : 'bg-[#060B15]/92'
            } ${isCompactLandscape ? 'p-4' : 'p-6 sm:p-7'}`}
          >
            <div
              className={`text-xs font-semibold ${
                hud.phase === 'gameover'
                  ? 'text-red-400'
                  : hud.phase === 'ch5_p1_victory' ||
                      hud.phase === 'ch5_p2_victory' ||
                      hud.phase === 'ch5_p3_victory' ||
                      hud.phase === 'ch6_victory'
                    ? 'text-purple-400'
                    : 'text-emerald-400'
              }`}
            >
              {hud.phase === 'ch7_p1_victory'
                ? 'CHAPTER 7 PART 1 · THE NORDICS ARC'
                : hud.phase === 'ch6_victory'
                  ? 'Grey Bunker Weapons & Giant Lab Destroyed · Returned Safely to Earth'
                  : hud.phase === 'ch5_p3_victory'
                    ? 'Alien Mothership Obliterated · Earth Saved Forever'
                    : hud.phase === 'ch5_p2_victory'
                      ? 'Earth Fleet Outbound · Part 3 Ready'
                      : hud.phase === 'ch5_p1_victory'
                        ? 'Spy UFO Orbiting Planet "AARON" · Part 2 Ready'
                        : hud.phase === 'ch4_victory'
                          ? 'Grey UFO Armada Repelled · Andromeda Secured'
                          : hud.phase === 'ch3_victory'
                            ? 'Earth Saved · Squadron Returned to Mars Base'
                            : hud.phase === 'ch2_victory'
                              ? 'Ares-01 Mars Base Secured · Chapter 2 Complete'
                              : hud.phase === 'victory'
                                ? 'Returned Safely to Earth Starbase'
                                : hud.phase === 'gameover' && hud.chapter === 6
                                  ? 'Bunker Strike Force Overwhelmed Inside Planet AARON'
                                  : hud.phase === 'gameover' && hud.chapter === 5
                                    ? 'Earth Orbital Fleet Overwhelmed'
                                    : hud.phase === 'gameover' && hud.chapter === 4
                                      ? 'Squad Overrun in Andromeda Sector'
                                      : hud.chapter === 3
                                        ? 'Astro-Fighter Squadron Overwhelmed in Earth Orbit'
                                        : hud.chapter === 2
                                          ? 'Ares-01 Base Overrun on Mars'
                                          : 'Squad Overrun on Europa'}
            </div>
            <h2
              className={`mt-1 font-display font-bold ${
                hud.phase === 'ch7_p1_victory' ? 'text-emerald-400 tracking-wide' : 'text-white'
              } ${isCompactLandscape ? 'text-2xl' : 'text-3xl'}`}
            >
              {hud.phase === 'ch7_p1_victory'
                ? 'PART 2 COMING SOON'
                : hud.phase === 'ch6_victory'
                  ? 'Chapter 6 Complete!'
                  : hud.phase === 'ch5_p3_victory'
                    ? 'Chapter 5 Complete!'
                    : hud.phase === 'ch5_p2_victory'
                      ? 'Chapter 5 · Part 2 Complete'
                      : hud.phase === 'ch5_p1_victory'
                        ? 'Chapter 5 · Part 1 Complete'
                        : hud.phase === 'ch4_victory'
                          ? 'Chapter 4 Complete'
                          : hud.phase === 'ch3_victory'
                            ? 'Chapter 3 Complete'
                            : hud.phase === 'ch2_victory'
                              ? 'Chapter 2 Complete'
                              : hud.phase === 'victory'
                                ? 'Rescued & Home Safe'
                                : 'Mission Failed'}
            </h2>
            <p className={`mt-1.5 text-slate-300 ${isCompactLandscape ? 'text-xs' : 'text-sm'}`}>
              {hud.phase === 'ch7_p1_victory'
                ? 'The Nordics of Planet Merica hijacked Earth’s broadcasts in an analog horror warning and obliterated Space HQ’s orbital telescope ("MAYBE ITS OVER FOR US"). Your crew designed the new spaceship, inspected and approved the paper blueprints, installed the parts, tested the artificial gravity inside, and verified the water supply. Part 2 Coming Soon!'
                : hud.phase === 'ch6_victory'
                  ? 'You boarded the Human Mothership, completed all 8 bridge preparations, dropped via Spy UFO outside the Planet AARON Bunker, defeated armed Greys and their Large Heavy-Gun Commander, wired and hacked the Blast Gate computer password, destroyed all 12 alien weapons and UFOs inside the Giant Lab, and returned safely to Earth!'
                  : hud.phase === 'ch5_p3_victory'
                    ? 'When the 10-to-1 countdown hit zero, the Aliens stormed Earth orbit! Joined by Human Cruisers launched from Earth, your squadron defeated Small, Normal, Big, and Giant UFO waves and weakened the Final Boss Mothership—then Earth opened its subterranean Laser Cannon, charged for 10 seconds, and blew the Mothership to pieces. Chapter 5 is complete!'
                    : hud.phase === 'ch5_p2_victory'
                      ? 'You rode the Warp Drive back to Earth with 40 hours left, interrogated and shot the silent Grey hostage, finished every Earth HQ prep task, grabbed your high-tech guns from the lab, hit a squad dab with the crew, and launched into space. Launch Part 3 now for the final battle!'
                      : hud.phase === 'ch5_p1_victory'
                        ? 'After watching the alien mothership destroy Neptune with 74 hours left for Earth, you engineered high-tech spaceships, plasma guns, and antimatter weapons inside the Giant Lab, and sent a cloaked Spy UFO to watch their planet "AARON". Continue right into Chapter 5: Part 2!'
                        : hud.phase === 'ch4_victory'
                          ? 'You completed the Andromeda expedition, docked the Orbital Station, finished Bio-Lab experiments, and defeated The Greys across all 3 UFO waves! Meanwhile, massive alien armadas are gathering for Chapter 5...'
                          : hud.phase === 'ch3_victory'
                            ? 'Your squadron launched from Mars Colony, split into six Astro-Fighters, destroyed the small, medium, and Mothership Kei fleets above Earth, and landed safely back at Mars Base Ares-01! Chapter 4: The Future awaits.'
                            : hud.phase === 'ch2_victory'
                              ? 'You launched Starship to Mars, inspected the ship inside and out, powered up the Ares-01 futuristic base, and wiped out every Kei wave attacking Mars! Chapter 3: Earth Defense is ready.'
                              : hud.phase === 'victory'
                                ? 'You and the crew defeated all Keis, boarded Rescue Starship-01 on Europa, and touched down safely back home on Earth! Chapter 2: Mars is now unlocked.'
                                : hud.chapter === 6
                                  ? 'The Grey Bunker garrison overwhelmed the strike team on Planet AARON. Regroup and breach the bunker again!'
                                  : hud.chapter === 5
                                    ? 'The Alien armada broke through Earth orbit defense. Regroup with the Human Cruisers and launch Part 3 again!'
                                    : hud.chapter === 4
                                      ? 'The aliens overwhelmed your squad in Andromeda. Regroup and launch again.'
                                      : hud.chapter === 3
                                        ? 'The Kei Armada broke past Earth orbit defense. Regroup your Astro-Fighters and scramble again.'
                                        : hud.chapter === 2
                                          ? 'The Keis breached Ares-01 Base on Mars. Regroup and redeploy.'
                                          : 'The Keis broke through the Europa perimeter. Regroup and launch again.'}
            </p>

            {hud.phase === 'ch6_victory' && (
              <div className="mt-3 rounded-xl bg-purple-950/45 border border-purple-400/40 px-3 py-2 text-xs font-mono-hud text-purple-200 flex items-center justify-between">
                <span>Lab Targets Destroyed</span>
                <span className="font-bold text-emerald-300">
                  {hud.ch6DestructiblesDestroyed}/{hud.ch6DestructiblesTotal}
                </span>
              </div>
            )}

            {hud.phase === 'ch7_p1_victory' ? (
              <div className={`grid grid-cols-3 gap-3 border-y border-emerald-400/20 text-center ${isCompactLandscape ? 'mt-3 py-2' : 'mt-5 py-3'}`}>
                <div>
                  <div className="text-[11px] text-slate-400">Ship Tasks</div>
                  <div className="mt-0.5 font-mono-hud text-base sm:text-lg font-bold text-emerald-400">5 / 5</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Gravity &amp; Water</div>
                  <div className="mt-0.5 font-mono-hud text-base sm:text-lg font-bold text-sky-400">VERIFIED</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Next Chapter</div>
                  <div className="mt-0.5 font-mono-hud text-base sm:text-lg font-bold text-amber-400">PART 2</div>
                </div>
              </div>
            ) : (
              <div className={`grid grid-cols-3 gap-3 border-y border-white/10 text-center ${isCompactLandscape ? 'mt-3 py-2' : 'mt-5 py-3'}`}>
                <div>
                  <div className="text-[11px] text-slate-400">
                    {hud.chapter === 6
                      ? 'Greys Eliminated'
                      : hud.chapter === 5
                        ? 'Alien Ships Defeated'
                        : hud.chapter === 4
                          ? 'Hostiles Defeated'
                          : 'Keis Eliminated'}
                  </div>
                  <div className="mt-0.5 font-mono-hud text-base sm:text-lg font-bold text-white">{hud.kills}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Score</div>
                  <div className="mt-0.5 font-mono-hud text-base sm:text-lg font-bold text-amber-400">
                    {hud.score.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Accuracy</div>
                  <div className="mt-0.5 font-mono-hud text-base sm:text-lg font-bold text-sky-400">
                    {accuracy}%
                  </div>
                </div>
              </div>
            )}

            {hud.multiplayer.enabled && hud.multiplayer.players.length > 1 && (
              <div className="mt-3 bg-slate-900/70 border border-white/10 rounded-lg p-2.5">
                <div className="text-[11px] font-medium text-slate-400 mb-1.5">Co-op Squad Scoreboard</div>
                <div className="flex flex-col gap-1 text-xs">
                  {hud.multiplayer.players.map((p) => (
                    <div key={p.id} className="flex items-center justify-between">
                      <span className="text-slate-200 font-medium truncate">{p.name}</span>
                      <span className="font-mono-hud text-amber-300">
                        {p.kills} K · {p.score.toLocaleString()} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={`flex flex-wrap items-center gap-2.5 ${isCompactLandscape ? 'mt-3' : 'mt-6'}`}>
              {(!hud.multiplayer.enabled || hud.multiplayer.isHost) ? (
                <>
                  {hud.phase === 'victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter2('story')}
                      className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 2: Mars</span>
                    </button>
                  )}
                  {hud.phase === 'ch2_victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter3('story')}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 3: Earth Defense</span>
                    </button>
                  )}
                  {hud.phase === 'ch3_victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter4('story')}
                      className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 4: The Future</span>
                    </button>
                  )}
                  {hud.phase === 'ch4_victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter5('story')}
                      className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 5: Part 1</span>
                    </button>
                  )}
                  {(hud.phase === 'victory' ||
                    hud.phase === 'ch2_victory' ||
                    hud.phase === 'ch3_victory' ||
                    hud.phase === 'ch4_victory' ||
                    hud.phase === 'ch5_p3_victory' ||
                    hud.phase === 'ch6_victory') && (
                    <button
                      type="button"
                      onClick={onContinueEndless}
                      className="flex-1 flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {hud.phase === 'ch6_victory'
                          ? 'Continue Endless (Giant Lab)'
                          : hud.phase === 'ch5_p3_victory'
                            ? 'Continue Endless (Alien Fleet)'
                            : hud.phase === 'ch4_victory'
                              ? 'Continue Endless (UFOs)'
                              : hud.phase === 'ch3_victory'
                                ? 'Continue Endless (Space)'
                                : hud.phase === 'ch2_victory'
                                  ? 'Continue Endless (Mars)'
                                  : 'Continue Endless'}
                      </span>
                    </button>
                  )}
                  {hud.phase === 'ch5_p1_victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter5('part2_story')}
                      className="w-full flex items-center justify-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 5: Part 2</span>
                    </button>
                  )}
                  {hud.phase === 'ch5_p2_victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter5('part3_story')}
                      className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 5: Part 3</span>
                    </button>
                  )}
                  {hud.phase === 'ch5_p3_victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter6('story')}
                      className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 6: The Bunker Mission</span>
                    </button>
                  )}
                  {hud.phase === 'ch6_victory' && (
                    <button
                      type="button"
                      onClick={() => onStartChapter7('story')}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chapter 7 Part 1: The Nordics Arc</span>
                    </button>
                  )}
                  {hud.phase === 'ch7_p1_victory' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter7('story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Ch. 7 Part 1</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter7('hq_tasks')}
                        className="flex items-center justify-center gap-2 bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/55 text-emerald-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Rebuild Spaceship (5 Tasks)</span>
                      </button>
                      <button
                        type="button"
                        onClick={onReturnToLobby}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Back to Title</span>
                      </button>
                    </>
                  ) : hud.phase === 'ch6_victory' || (hud.phase === 'gameover' && hud.chapter === 6) ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter6('story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Ch. 6: Bunker</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter6('lab_combat')}
                        className="flex items-center justify-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Giant Lab Assault</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter6('corridor_combat')}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Bunker Corridor</span>
                      </button>
                    </>
                  ) : hud.phase === 'ch5_p3_victory' || (hud.phase === 'gameover' && hud.chapter === 5) ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('part3_story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Ch. 5: Part 3</span>
                      </button>
                      {hud.phase === 'ch5_p3_victory' && (
                        <button
                          type="button"
                          onClick={() => onStartChapter5('part3_laser')}
                          className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Replay Earth Laser</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onStartChapter5('part2_story')}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Part 2</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('story')}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Part 1</span>
                      </button>
                    </>
                  ) : hud.phase === 'ch5_p2_victory' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('part2_story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Ch. 5: Part 2</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('part2_hq_tasks')}
                        className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Wrench className="w-4 h-4" />
                        <span>Earth HQ Tasks</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('story')}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Ch. 5: Part 1</span>
                      </button>
                    </>
                  ) : hud.phase === 'ch5_p1_victory' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Ch. 5: Part 1</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('giant_lab')}
                        className="flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Wrench className="w-4 h-4" />
                        <span>Giant Lab</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter5('spy_launch')}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Spy UFO: AARON</span>
                      </button>
                    </>
                  ) : hud.phase === 'ch4_victory' || (hud.phase === 'gameover' && hud.chapter === 4) ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter4('part2_story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Part 2: UFOs</span>
                      </button>
                      {hud.phase === 'ch4_victory' && (
                        <button
                          type="button"
                          onClick={onPlayChapter5EasterEgg}
                          className="flex items-center justify-center gap-1.5 bg-purple-600/85 hover:bg-purple-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Ch. 5 Easter Egg</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onStartChapter4('story')}
                        className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Replay Ch. 4</span>
                      </button>
                    </>
                  ) : hud.phase === 'ch3_victory' || (hud.phase === 'gameover' && hud.chapter === 3) ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter3('story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Chapter 3</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapter2('story')}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Chapter 2</span>
                      </button>
                    </>
                  ) : hud.phase === 'ch2_victory' || (hud.phase === 'gameover' && hud.chapter === 2) ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartChapter2('story')}
                        className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Replay Chapter 2</span>
                      </button>
                      <button
                        type="button"
                        onClick={onStartStory}
                        className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Chapter 1</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={onStartStory}
                      className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Replay Story</span>
                    </button>
                  )}
                </>
              ) : (
                <div className="w-full flex items-center justify-between gap-2 text-xs text-sky-300">
                  <span>Waiting for host to continue or start next mission...</span>
                  <button
                    type="button"
                    onClick={onLeaveRoom}
                    className="bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 px-3 py-2 rounded-lg cursor-pointer"
                  >
                    Leave Room
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MOBILE TOUCH CONTROLS (Combat, Tasks, OR Ch. 6 Hack Gate) */}
      {(inCombat || inTasks || (inCh6Hack && !hud.ch6Hack.modalOpen)) && hud.touchControlsEnabled && (
        <div
          className={`relative z-20 flex items-end justify-between gap-2 ${
            isCompactLandscape ? 'px-3 pb-2' : 'px-4 pb-2'
          }`}
        >
          {/* Left Virtual Move Joystick */}
          <div
            onPointerDown={handleJoyDown}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyUp}
            onPointerCancel={handleJoyUp}
            aria-label="Movement joystick"
            className={`pointer-events-auto relative rounded-full bg-[#080D18]/75 border-2 border-white/20 flex items-center justify-center touch-none shrink-0 ${
              isCompactLandscape ? 'w-24 h-24' : 'w-28 h-28'
            }`}
          >
            <div className="absolute inset-3 rounded-full border border-white/10 pointer-events-none" />
            <div
              className={`rounded-full border-2 pointer-events-none transition-colors ${
                isCompactLandscape ? 'w-10 h-10' : 'w-12 h-12'
              } ${
                joyKnob.active
                  ? 'bg-sky-400/50 border-sky-300'
                  : 'bg-slate-600/60 border-white/30'
              }`}
              style={{
                transform: `translate3d(${joyKnob.x}px, ${joyKnob.y}px, 0)`,
              }}
            />
          </div>

          {/* Compact Landscape Center-Bottom Weapon, Healing & Ammo Dock */}
          {inCombat && isCompactLandscape && (
            <div className="pointer-events-auto bg-[#080D18]/88 border border-white/12 rounded-lg px-2 py-1.5 flex items-center gap-2 self-end">
              <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-md">
                {weaponSlots.map((wId) => {
                  const slotShortName = isSpaceFlightCombat
                    ? SPACE_WEAPONS[wId].shortName
                    : (hud.equippedWeaponInfo[wId]?.shortName ?? WEAPONS[wId].shortName);
                  const active = hud.activeWeapon === wId;
                  return (
                    <button
                      key={wId}
                      type="button"
                      onClick={() => onSwitchWeapon(wId)}
                      className={`px-2 py-1.5 min-h-[34px] text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                        active ? 'bg-slate-700 text-white' : 'text-slate-400'
                      }`}
                    >
                      <span className="font-mono-hud mr-1 text-amber-400">{WEAPONS[wId].key}</span>
                      {slotShortName}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={hud.medkits <= 0 || hud.health >= hud.maxHealth}
                  onClick={() => onUseHealingItem('medkit')}
                  title="Use Medkit (+45 HP) [4 / H]"
                  className="flex items-center gap-1 px-2 py-1.5 min-h-[34px] rounded bg-emerald-500/20 border border-emerald-400/45 text-emerald-300 disabled:opacity-35 text-[11px] font-mono-hud font-bold cursor-pointer"
                >
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>{hud.medkits}</span>
                </button>
                <button
                  type="button"
                  disabled={hud.shieldCells <= 0 || hud.shield >= hud.maxShield}
                  onClick={() => onUseHealingItem('shield_cell')}
                  title="Use Cryo-Shield Cell (+35 Shield) [5 / G]"
                  className="flex items-center gap-1 px-2 py-1.5 min-h-[34px] rounded bg-cyan-500/20 border border-cyan-400/45 text-cyan-300 disabled:opacity-35 text-[11px] font-mono-hud font-bold cursor-pointer"
                >
                  <ShieldPlus className="w-3.5 h-3.5" />
                  <span>{hud.shieldCells}</span>
                </button>
                {!isSpaceFlightCombat && (
                  <button
                    type="button"
                    onClick={onInspectWeapon}
                    title="Inspect Weapon / Fists [Y]"
                    className="flex items-center justify-center px-2 py-1.5 min-h-[34px] rounded bg-slate-800 border border-white/15 text-amber-300 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex items-baseline gap-1 font-mono-hud pr-1">
                {hud.activeWeapon === 'melee' ? (
                  <span className="text-xs font-bold text-amber-300">MELEE</span>
                ) : (
                  <>
                    <span className="text-base font-bold text-white">{activeAmmo.mag}</span>
                    <span className="text-[11px] text-slate-400">/{activeAmmo.reserve}</span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Right Action Cluster: Interact (in tasks / hack gate) OR Jump/Reload/Fire (in combat) */}
          {(inTasks || inCh6Hack) ? (
            <div className="pointer-events-auto flex flex-col items-end gap-1.5 touch-none shrink-0">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  window.scrollTo(0, 0);
                  onAdjustScreen();
                }}
                title="Adjust screen zoom & fit view"
                aria-label="Adjust screen fit and camera zoom"
                className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap touch-none transition-colors ${
                  hud.screenZoomMode !== 'normal'
                    ? 'bg-sky-500/90 border-sky-200 text-slate-950'
                    : 'bg-[#080D18]/85 border-white/20 text-sky-300'
                }`}
              >
                <Maximize2 className="w-3 h-3" />
                <span>
                  {hud.screenZoomMode === 'wide'
                    ? 'Screen: Wide'
                    : hud.screenZoomMode === 'ultra'
                      ? 'Screen: Ultra'
                      : 'Adjust Screen'}
                </span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  if (inCh6Hack && hud.ch6Hack.nearbyAction) {
                    onTapTaskWork();
                  } else {
                    onInteractHold(true);
                  }
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  onInteractHold(false);
                }}
                onPointerCancel={(e) => {
                  e.stopPropagation();
                  onInteractHold(false);
                }}
                aria-label="Interact with station"
                className={`rounded-full border-2 font-display font-bold text-xs tracking-wider flex flex-col items-center justify-center gap-1 transition-all touch-none ${
                  isCompactLandscape ? 'w-[76px] h-[76px]' : 'w-20 h-20'
                } ${
                  (hud.nearbyTask && !hud.nearbyTask.completed) || (inCh6Hack && hud.ch6Hack.nearbyAction)
                    ? hud.interactActive
                      ? 'bg-emerald-500 border-emerald-200 text-slate-950 scale-95'
                      : 'bg-sky-500/85 border-sky-300 text-slate-950'
                    : 'bg-slate-800/75 border-white/20 text-slate-400'
                }`}
              >
                <Wrench className={isCompactLandscape ? 'w-5 h-5' : 'w-6 h-6'} />
                <span>USE</span>
              </button>
            </div>
          ) : (
            <div className="pointer-events-auto flex items-end gap-2 sm:gap-3 touch-none shrink-0">
              {!isCompactLandscape && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={hud.medkits <= 0 || hud.health >= hud.maxHealth}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onUseHealingItem('medkit');
                    }}
                    aria-label="Use Medkit"
                    className="relative w-12 h-12 rounded-full bg-[#080D18]/85 active:bg-emerald-500/40 border border-emerald-400/50 text-emerald-300 disabled:opacity-35 flex items-center justify-center touch-none"
                  >
                    <HeartPulse className="w-5 h-5" />
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-slate-950 font-mono-hud text-[10px] font-bold flex items-center justify-center">
                      {hud.medkits}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={hud.shieldCells <= 0 || hud.shield >= hud.maxShield}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onUseHealingItem('shield_cell');
                    }}
                    aria-label="Use Cryo-Shield Cell"
                    className="relative w-12 h-12 rounded-full bg-[#080D18]/85 active:bg-cyan-500/40 border border-cyan-400/50 text-cyan-300 disabled:opacity-35 flex items-center justify-center touch-none"
                  >
                    <ShieldPlus className="w-5 h-5" />
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-cyan-400 text-slate-950 font-mono-hud text-[10px] font-bold flex items-center justify-center">
                      {hud.shieldCells}
                    </span>
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-2">
                {hud.multiplayer.roomCode && hud.voiceChat.joined && hud.voiceChat.mode === 'ptt' && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      onSetVoicePtt(true);
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      onSetVoicePtt(false);
                    }}
                    onPointerCancel={(e) => {
                      e.stopPropagation();
                      onSetVoicePtt(false);
                    }}
                    aria-label="Hold to Talk"
                    title="Hold to Talk"
                    className={`rounded-full border flex items-center justify-center touch-none ${
                      isCompactLandscape ? 'w-11 h-11' : 'w-12 h-12'
                    } ${
                      hud.voiceChat.pttActive
                        ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                        : 'bg-[#080D18]/85 border-emerald-400/45 text-emerald-300'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onTouchJump();
                  }}
                  aria-label="Jump"
                  className={`rounded-full bg-[#080D18]/85 active:bg-sky-500/40 border border-white/25 text-slate-100 flex items-center justify-center touch-none ${
                    isCompactLandscape ? 'w-11 h-11' : 'w-12 h-12'
                  }`}
                >
                  <ArrowUp className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onReload();
                  }}
                  aria-label="Reload weapon"
                  className={`rounded-full bg-[#080D18]/85 active:bg-amber-500/40 border border-white/25 text-amber-300 flex items-center justify-center touch-none ${
                    isCompactLandscape ? 'w-11 h-11' : 'w-12 h-12'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Free Fire-style Draggable Shoot Button + Adjust Screen & Reposition Controls */}
              <div className="relative flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      window.scrollTo(0, 0);
                      onAdjustScreen();
                    }}
                    title="Adjust screen zoom & fit view"
                    aria-label="Adjust screen fit and camera zoom"
                    className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap touch-none transition-colors ${
                      hud.screenZoomMode !== 'normal'
                        ? 'bg-sky-500/90 border-sky-200 text-slate-950'
                        : 'bg-[#080D18]/85 border-white/20 text-sky-300'
                    }`}
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>
                      {hud.screenZoomMode === 'wide'
                        ? 'Screen: Wide'
                        : hud.screenZoomMode === 'ultra'
                          ? 'Screen: Ultra'
                          : 'Adjust Screen'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setFireMoveMode((prev) => !prev);
                    }}
                    title={fireMoveMode ? 'Lock Fire Button Position' : 'Reposition Fire Button'}
                    aria-label="Toggle fire button reposition mode"
                    className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap touch-none ${
                      fireMoveMode
                        ? 'bg-amber-500 border-amber-200 text-slate-950'
                        : 'bg-[#080D18]/85 border-white/20 text-slate-300'
                    }`}
                  >
                    <Move className="w-3 h-3" />
                    <span>{fireMoveMode ? 'Lock Fire' : 'Move Fire'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    firePointerId.current = e.pointerId;
                    fireLast.current = { x: e.clientX, y: e.clientY };
                    if (!fireMoveMode) {
                      setFirePressed(true);
                      onTouchFire(true);
                    }
                  }}
                  onPointerMove={(e) => {
                    if (firePointerId.current !== e.pointerId) return;
                    e.stopPropagation();
                    const dx = e.clientX - fireLast.current.x;
                    const dy = e.clientY - fireLast.current.y;
                    fireLast.current = { x: e.clientX, y: e.clientY };
                    if (fireMoveMode) {
                      setFireOffset((prev) => {
                        const next = {
                          x: Math.max(-220, Math.min(40, prev.x + dx)),
                          y: Math.max(-220, Math.min(40, prev.y + dy)),
                        };
                        try {
                          localStorage.setItem('jupiter_2011_fire_pos_v1', JSON.stringify(next));
                        } catch {
                          // Ignore storage errors
                        }
                        return next;
                      });
                    } else {
                      // Drag while shooting aims the camera smoothly like Free Fire!
                      onTouchLook(dx * 1.15, dy * 1.15);
                    }
                  }}
                  onPointerUp={(e) => {
                    if (firePointerId.current !== e.pointerId) return;
                    e.stopPropagation();
                    firePointerId.current = null;
                    setFirePressed(false);
                    onTouchFire(false);
                  }}
                  onPointerCancel={(e) => {
                    if (firePointerId.current !== e.pointerId) return;
                    e.stopPropagation();
                    firePointerId.current = null;
                    setFirePressed(false);
                    onTouchFire(false);
                  }}
                  style={{
                    transform: `translate3d(${fireOffset.x}px, ${fireOffset.y}px, 0)`,
                  }}
                  aria-label="Draggable fire and aim button"
                  className={`rounded-full border-2 font-display font-bold text-xs tracking-wider flex flex-col items-center justify-center gap-1 touch-none ${
                    isCompactLandscape ? 'w-[76px] h-[76px]' : 'w-20 h-20'
                  } ${
                    fireMoveMode
                      ? 'bg-amber-500/85 border-amber-200 text-slate-950 animate-pulse'
                      : firePressed
                        ? 'bg-red-500 border-red-300 text-white scale-95'
                        : 'bg-red-500/80 border-red-300/70 text-white'
                  }`}
                >
                  {fireMoveMode ? (
                    <>
                      <Move className="w-5 h-5" />
                      <span>DRAG</span>
                    </>
                  ) : (
                    <>
                      <Crosshair className={isCompactLandscape ? 'w-5 h-5' : 'w-6 h-6'} />
                      <span>FIRE</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BOTTOM BAR */}
      {!isCh2Title && !isCh6TitleCard && !isCh7TitleCard && (!isCompactLandscape || (!inCombat && !inTasks && !inCh6Hack)) && (
        <div className={`relative z-20 ${isCompactLandscape ? 'p-2 px-3 pt-1' : 'p-3 sm:p-5 pt-1'}`}>
          {/* Tasks & Hack Gate Desktop Hint */}
          {(inTasks || inCh6Hack) && !hud.touchControlsEnabled && !hud.ch6Hack.modalOpen && (
            <div className="hidden md:flex flex-col items-center gap-1.5">
              {!hud.pointerLocked && (
                <button
                  type="button"
                  onClick={onLockPointer}
                  className="pointer-events-auto bg-amber-500/95 hover:bg-amber-400 text-slate-950 text-xs font-display font-bold px-3.5 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Click Viewport to Lock Mouse Aim (or Drag to Look)
                </button>
              )}
              <div className="bg-[#080D18]/85 border border-white/10 rounded-lg px-3.5 py-1.5 text-[11px] text-slate-300 whitespace-nowrap">
                {inCh6Hack
                  ? 'Grab Power Wire (left), plug into Blast Gate Socket, then hack Computer Terminal (right) — WASD Move · E / Click'
                  : hud.phase === 'ch7_p1_hq_tasks'
                    ? 'Space HQ: Design ship, inspect paper & approve, fix parts, then walk up ramp to test gravity & water — WASD Move · Hold E / Click'
                    : hud.phase === 'ch6_mothership_tasks'
                    ? 'Human Mothership: Prep warp, shields, breach kit & drop pods for Planet AARON — WASD Move · Hold E / Click'
                    : hud.phase === 'ch5_p2_hq_tasks'
                      ? 'Earth HQ (40h Left): Prep defense, decode Spy UFO intel & fuel ships — WASD Move · Hold E / Click'
                      : hud.phase === 'ch5_giant_lab'
                        ? 'Giant Lab: Craft high-tech ships, guns, weapons & Spy UFO for AARON — WASD Move · Hold E / Click'
                        : hud.phase === 'ch4_hq_tasks'
                          ? 'Walk around Space HQ & build the Alcubierre Warp Drive: WASD Move · Hold E / Click to Assemble'
                          : hud.phase === 'ch4_station_build'
                            ? 'Astronauts in Andromeda Orbit · Lock all 6 Station Modules together: WASD Move · Hold E / Click to Dock'
                            : hud.phase === 'ch4_station_labs'
                              ? 'Inside Andromeda Space Station Bio-Lab · Analyze collected samples: WASD Move · Hold E / Click to Test'
                              : hud.phase === 'ch2_ship_tasks'
                                ? 'Walk inside Starship & out the aft airlock to EVA hull/engines: WASD Move · Hold E / Click to Complete'
                                : hud.phase === 'ch2_base_tasks'
                                  ? 'Activate each highlighted Ares-01 Mars Base station: WASD Move · Hold E / Click to Complete'
                                  : 'Walk to each highlighted Space Shuttle station: WASD Move · Hold E / Click to Calibrate'}
              </div>
            </div>
          )}

          {/* Story, Rescue, Mars & Future Cutscene Subtitle + Progress Bar */}
          {inCutscene && hud.storyCaption && (
            <div className="flex flex-col items-center gap-2">
              {hud.phase === 'rescue' && hud.rescueAct === 'starship_cabin' && (
                <div className="bg-[#080D18]/85 border border-amber-400/30 rounded-lg px-3 py-1 text-[11px] font-medium text-amber-300">
                  Starship Rescue Seat · Drag to Look Around
                </div>
              )}
              {inCh4FlyingCar && (
                <div className="bg-[#080D18]/85 border border-sky-400/40 rounded-lg px-3 py-1 text-[11px] font-medium text-sky-300">
                  Flying Car Seat · Drag Screen to Look Around Neo-Earth
                </div>
              )}
              <div
                key={`${hud.storyCaption.speaker}-${hud.storyCaption.text}`}
                className={`animate-ui-caption mx-auto max-w-2xl w-full bg-[#060B15]/88 backdrop-blur-md border border-white/15 rounded-2xl shadow-xl ${
                  isCompactLandscape ? 'px-3.5 py-2' : 'px-4 py-3 sm:px-5 sm:py-4'
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm" style={{ color: hud.storyCaption.accentColor }}>
                      {hud.storyCaption.speaker}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-400">{hud.storyCaption.role}</span>
                  </div>
                  <span className="font-mono-hud text-slate-400">
                    {Math.round(
                      (hud.phase === 'rescue'
                        ? hud.rescueProgress
                        : hud.phase === 'ch2_story' || hud.phase === 'ch2_mars_arrival'
                          ? hud.ch2Progress
                          : hud.phase === 'ch3_story' || hud.phase === 'ch3_return'
                            ? hud.ch3Progress
                            : hud.phase === 'ch4_story' || hud.phase === 'ch4_warp_launch'
                              ? hud.ch4Progress
                              : hud.phase === 'ch4_p2_story'
                                ? hud.ch4P2Progress
                                : hud.phase === 'ch5_easter_egg'
                                  ? hud.ch5EggProgress
                                  : hud.phase === 'ch5_p1_story' || hud.phase === 'ch5_spy_launch'
                                    ? hud.ch5Progress
                                    : hud.phase === 'ch5_p2_story' || hud.phase === 'ch5_p2_launch_ending'
                                      ? hud.ch5P2Progress
                                      : hud.phase === 'ch5_p3_story' || hud.phase === 'ch5_p3_laser_ending'
                                        ? hud.ch5P3Progress
                                        : hud.phase === 'ch6_story' ||
                                            hud.phase === 'ch6_bunker_story' ||
                                            hud.phase === 'ch6_return_story'
                                          ? hud.ch6Progress
                                          : hud.phase === 'ch7_p1_story' || hud.phase === 'ch7_p1_ending'
                                            ? hud.ch7Progress
                                            : hud.storyProgress) * 100,
                    )}
                    %
                  </span>
                </div>
                <p className={`mt-1 text-slate-100 leading-snug ${isCompactLandscape ? 'text-xs' : 'text-sm sm:text-base'}`}>
                  "{hud.storyCaption.text}"
                </p>
                <div className={`h-1 w-full bg-slate-800 rounded-full overflow-hidden ${isCompactLandscape ? 'mt-1.5' : 'mt-3'}`}>
                  <div
                    className={`h-full transition-all duration-100 ${
                      hud.phase === 'ch4_p2_story' ||
                      hud.phase === 'ch5_p3_story' ||
                      hud.phase === 'ch5_p3_laser_ending'
                        ? 'bg-rose-400'
                        : hud.phase === 'ch5_easter_egg' ||
                            hud.phase === 'ch5_p1_story' ||
                            hud.phase === 'ch5_spy_launch' ||
                            hud.phase === 'ch5_p2_story' ||
                            hud.phase === 'ch5_p2_launch_ending' ||
                            hud.phase === 'ch6_story' ||
                            hud.phase === 'ch6_bunker_story' ||
                            hud.phase === 'ch6_return_story'
                          ? 'bg-purple-400'
                          : hud.phase === 'rescue' || hud.phase === 'ch4_story' || hud.phase === 'ch4_warp_launch'
                            ? 'bg-sky-400'
                            : hud.phase === 'ch2_story' || hud.phase === 'ch2_mars_arrival'
                              ? 'bg-red-400'
                              : hud.phase === 'ch3_story' ||
                                  hud.phase === 'ch3_return' ||
                                  hud.phase === 'ch7_p1_story' ||
                                  hud.phase === 'ch7_p1_ending'
                                ? 'bg-emerald-400'
                                : 'bg-amber-400'
                    }`}
                    style={{
                      width: `${Math.round(
                        (hud.phase === 'rescue'
                          ? hud.rescueProgress
                          : hud.phase === 'ch2_story' || hud.phase === 'ch2_mars_arrival'
                            ? hud.ch2Progress
                            : hud.phase === 'ch3_story' || hud.phase === 'ch3_return'
                              ? hud.ch3Progress
                              : hud.phase === 'ch4_story' || hud.phase === 'ch4_warp_launch'
                                ? hud.ch4Progress
                                : hud.phase === 'ch4_p2_story'
                                  ? hud.ch4P2Progress
                                  : hud.phase === 'ch5_easter_egg'
                                    ? hud.ch5EggProgress
                                    : hud.phase === 'ch5_p1_story' || hud.phase === 'ch5_spy_launch'
                                      ? hud.ch5Progress
                                      : hud.phase === 'ch5_p2_story' || hud.phase === 'ch5_p2_launch_ending'
                                        ? hud.ch5P2Progress
                                        : hud.phase === 'ch5_p3_story' || hud.phase === 'ch5_p3_laser_ending'
                                          ? hud.ch5P3Progress
                                          : hud.phase === 'ch6_story' ||
                                              hud.phase === 'ch6_bunker_story' ||
                                              hud.phase === 'ch6_return_story'
                                            ? hud.ch6Progress
                                            : hud.phase === 'ch7_p1_story' || hud.phase === 'ch7_p1_ending'
                                              ? hud.ch7Progress
                                              : hud.storyProgress) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Combat Bottom HUD (Standard / Portrait / Desktop) */}
          {inCombat && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-2 sm:gap-3">
              {/* Bottom-Left: Health & Cryo-Shield */}
              <div className="pointer-events-auto bg-[#060B15]/86 backdrop-blur-md border border-white/14 rounded-xl shadow-lg px-3 py-2 sm:px-4 sm:py-3 w-full sm:w-64">
                <div className="flex items-center justify-between text-[11px] sm:text-xs mb-1">
                  <span className="text-sky-300 font-medium">Cryo Shield</span>
                  <span className="font-mono-hud text-sky-300">
                    {hud.shield} / {hud.maxShield}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-sm overflow-hidden mb-2">
                  <div
                    className="h-full bg-sky-400 transition-all duration-100"
                    style={{ width: `${(hud.shield / hud.maxShield) * 100}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] sm:text-xs mb-1">
                  <span className="text-slate-200 font-medium">Suit Integrity</span>
                  <span className="font-mono-hud text-white font-semibold">
                    {hud.health} / {hud.maxHealth}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-100 ${
                      hud.health > 35 ? 'bg-emerald-400' : 'bg-red-500'
                    }`}
                    style={{ width: `${(hud.health / hud.maxHealth) * 100}%` }}
                  />
                </div>

                {/* Healing Items Quick-Slots */}
                <div className="mt-2.5 pt-2 border-t border-white/10 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={hud.medkits <= 0 || hud.health >= hud.maxHealth}
                    onClick={() => onUseHealingItem('medkit')}
                    title="Use Medkit (+45 Suit HP) · Key 4 or H"
                    className="flex items-center justify-between px-2 py-1.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 disabled:opacity-40 text-xs transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1 font-medium truncate">
                      <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                      <span>Medkit</span>
                    </span>
                    <span className="font-mono-hud font-bold">
                      {hud.medkits}/{hud.maxMedkits}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={hud.shieldCells <= 0 || hud.shield >= hud.maxShield}
                    onClick={() => onUseHealingItem('shield_cell')}
                    title="Use Shield Cell (+35 Shield) · Key 5 or G"
                    className="flex items-center justify-between px-2 py-1.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 disabled:opacity-40 text-xs transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1 font-medium truncate">
                      <ShieldPlus className="w-3.5 h-3.5 shrink-0" />
                      <span>Shield</span>
                    </span>
                    <span className="font-mono-hud font-bold">
                      {hud.shieldCells}/{hud.maxShieldCells}
                    </span>
                  </button>
                </div>
              </div>

              {/* Bottom-Center: Desktop Controls Helper / Lock Aim Prompt */}
              {!hud.touchControlsEnabled && (
                <div className="hidden md:flex flex-col items-center gap-1.5">
                  {!hud.pointerLocked && (
                    <button
                      type="button"
                      onClick={onLockPointer}
                      className="pointer-events-auto bg-amber-500/95 hover:bg-amber-400 text-slate-950 text-xs font-display font-bold px-3.5 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Click Viewport to Lock Mouse Aim (or Drag to Look)
                    </button>
                  )}
                  <div className="bg-[#080D18]/82 border border-white/10 rounded-lg px-3.5 py-1.5 text-[11px] text-slate-300 whitespace-nowrap">
                    {isSpaceFlightCombat
                      ? 'WASD Fly · Mouse Aim · Space Up · Ctrl/X Down · Shift Boost · Click/F Fire · R Reload · 4/H Med · 5/G Shield'
                      : hud.phase === 'ch4_planet_combat'
                        ? 'WASD Move · E Grab Samples · Click/F Shoot · X Fists · Y Inspect · R Reload · 4/H Med · 5/G Shield'
                        : 'WASD Move · Space Jump · Click/F Shoot · X Fists · Y Inspect · R Reload · 4/H Med · 5/G Shield · C Talk'}
                  </div>
                </div>
              )}

              {/* Bottom-Right: Weapon Switcher & Ammo */}
              <div className="pointer-events-auto bg-[#060B15]/86 backdrop-blur-md border border-white/14 rounded-xl shadow-lg p-2 sm:p-2.5 flex flex-col gap-1.5 sm:gap-2">
                <div className="flex items-baseline justify-between gap-3 px-1">
                  <span className="font-display text-xs font-semibold text-slate-200 truncate">
                    {activeDisplayName}
                  </span>
                  <div className="flex items-baseline gap-1 font-mono-hud shrink-0">
                    {hud.activeWeapon === 'melee' ? (
                      <span className="text-sm sm:text-base font-bold text-amber-300">MELEE</span>
                    ) : (
                      <>
                        <span className="text-xl sm:text-2xl font-bold text-white">{activeAmmo.mag}</span>
                        <span className="text-xs text-slate-400">/ {activeAmmo.reserve}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-md">
                  {weaponSlots.map((wId) => {
                    const slotShortName = isSpaceFlightCombat
                      ? SPACE_WEAPONS[wId].shortName
                      : (hud.equippedWeaponInfo[wId]?.shortName ?? WEAPONS[wId].shortName);
                    const active = hud.activeWeapon === wId;
                    return (
                      <button
                        key={wId}
                        type="button"
                        onClick={() => onSwitchWeapon(wId)}
                        className={`flex-1 sm:flex-initial px-2.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-slate-700 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className="font-mono-hud mr-1 text-amber-400">{WEAPONS[wId].key}</span>
                        {slotShortName}
                      </button>
                    );
                  })}
                  {!isSpaceFlightCombat && (
                    <button
                      type="button"
                      onClick={onInspectWeapon}
                      title="Inspect Weapon or Exo-Fists [Y]"
                      className="inline-flex items-center gap-1 px-2 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium text-amber-300 hover:text-amber-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Y</span>
                    </button>
                  )}
                  {!hud.touchControlsEnabled && hud.activeWeapon !== 'melee' && (
                    <button
                      type="button"
                      onClick={onReload}
                      className="hidden sm:inline-flex px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Reload (R)
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* COLLAPSIBLE IN-GAME CHAT & INTERACTIVE CREW COMMS DRAWER */}
      {(inCutscene || inTasks || inCh6Hack || inCombat) && chatOpen && (
        <div
          className={`animate-ui-panel pointer-events-auto fixed left-3 z-30 w-80 sm:w-96 max-w-[calc(100vw-24px)] bg-[#060B15]/92 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl flex flex-col ${
            isCompactLandscape ? 'bottom-2 max-h-[74dvh]' : 'bottom-20 sm:bottom-36 max-h-[55dvh]'
          }`}
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-display text-xs font-bold text-white">
                {hud.multiplayer.enabled ? 'Room & Crew Comms' : 'Interactive Crew Comms'}
              </span>
              {hud.voiceEnabled && (
                <span className="text-[10px] text-emerald-400 font-medium">Voice Active</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close chat"
              className="text-slate-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Target Character Selector */}
          <div className="px-2.5 py-1.5 border-b border-white/10 flex items-center gap-1 overflow-x-auto text-[11px]">
            <button
              type="button"
              onClick={() => setChatTarget('all')}
              className={`px-2 py-1 rounded-md whitespace-nowrap cursor-pointer ${
                chatTarget === 'all' ? 'bg-sky-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-300'
              }`}
            >
              All
            </button>
            {CREW_MANIFEST.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setChatTarget(m.id)}
                className={`flex items-center gap-1 px-2 py-1 rounded-md whitespace-nowrap cursor-pointer ${
                  chatTarget === m.id ? 'bg-slate-700 text-white font-semibold' : 'bg-slate-900 text-slate-300'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: m.accent }} />
                <span>{m.name}</span>
              </button>
            ))}
          </div>

          {/* Message Feed */}
          <div ref={chatFeedRef} className="flex-1 min-h-[110px] overflow-y-auto px-3 py-2 flex flex-col gap-1.5 text-xs">
            {hud.chatMessages.length === 0 ? (
              <div className="text-slate-500">
                Talk to CaseOh, Joe, Darrin, KreekCraft, or O Algo — ask status, chat, or give orders!
              </div>
            ) : (
              hud.chatMessages.slice(-30).map((m) => (
                <div key={m.id} className="leading-snug">
                  <span className="font-semibold" style={{ color: m.accentColor }}>
                    {m.senderName}
                  </span>
                  {m.isNpc && <span className="ml-1 text-[10px] text-slate-500">[{m.senderRole.split(' ')[0]}]</span>}
                  <span className="text-slate-400">: </span>
                  <span className="text-slate-100">{m.text}</span>
                </div>
              ))
            )}
          </div>

          {/* Quick Interactive Commands & Greetings */}
          <div className="px-2.5 py-1.5 border-t border-white/10 flex items-center gap-1 overflow-x-auto text-[11px]">
            {inCombat && (
              <>
                <button
                  type="button"
                  onClick={() => onSquadCommand('follow', chatTarget)}
                  className="bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/35 text-sky-200 px-2 py-1 rounded whitespace-nowrap cursor-pointer"
                >
                  Follow Me
                </button>
                <button
                  type="button"
                  onClick={() => onSquadCommand('hold', chatTarget)}
                  className="bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 px-2 py-1 rounded whitespace-nowrap cursor-pointer"
                >
                  Hold Line
                </button>
                <button
                  type="button"
                  onClick={() => onSquadCommand('aggressive', chatTarget)}
                  className="bg-red-500/15 hover:bg-red-500/30 border border-red-400/35 text-red-200 px-2 py-1 rounded whitespace-nowrap cursor-pointer"
                >
                  Attack!
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onSendChat('Status report!', chatTarget)}
              className="bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 px-2 py-1 rounded whitespace-nowrap cursor-pointer"
            >
              Status
            </button>
            <button
              type="button"
              onClick={() => onSendChat('Hey team, how are we doing?', chatTarget)}
              className="bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 px-2 py-1 rounded whitespace-nowrap cursor-pointer"
            >
              Say Hi
            </button>
          </div>

          {/* Input Bar */}
          <form onSubmit={submitInGameChat} className="p-2 border-t border-white/10 flex items-center gap-1.5">
            <input
              ref={chatInputRef}
              type="text"
              maxLength={240}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                chatTarget === 'all'
                  ? 'Message squad or room...'
                  : `Talk to ${CREW_MANIFEST.find((c) => c.id === chatTarget)?.name}...`
              }
              className="flex-1 min-w-0 bg-slate-950/90 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      <GraphicsSettingsModal
        open={graphicsOpen}
        fps={hud.fps}
        settings={hud.graphics}
        onClose={() => setGraphicsOpen(false)}
        onApply={onApplyGraphics}
      />

      <ShopModal
        open={shopOpen}
        shop={hud.shop}
        onClose={() => setShopOpen(false)}
        onBuyGun={onBuyGun}
        onEquipGun={onEquipGun}
        onBuyArmor={onBuyArmor}
        onEquipArmor={onEquipArmor}
        onBuySkin={onBuySkin}
        onEquipSkin={onEquipSkin}
      />

      <Ch6HackTerminalModal
        open={hud.phase === 'ch6_hack_gate' && hud.ch6Hack.modalOpen}
        wirePlugged={hud.ch6Hack.wirePlugged}
        passwordCracked={hud.ch6Hack.passwordCracked}
        onSolve={onCh6HackSolve}
        onClose={onCh6HackClose}
      />

      <OfflineIndicator />
    </div>
  );
}
