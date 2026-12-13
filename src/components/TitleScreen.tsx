import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Crosshair,
  Crown,
  KeyRound,
  Link2,
  Lock,
  LogOut,
  Mic,
  MicOff,
  Monitor,
  PhoneCall,
  PhoneOff,
  Play,
  RefreshCw,
  Rocket,
  RotateCcw,
  Send,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Swords,
  Unlock,
  Users,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { CHAPTER_UNLOCK_ALL_CODE, isChapterUnlocked } from '../game/chapterProgression';
import { MultiplayerClient, type PublicRoomSummary } from '../game/multiplayer';
import {
  CREW_MANIFEST,
  type ChatTarget,
  type DuelMode,
  type HudState,
  type SquadMemberId,
  type VoiceChatMode,
} from '../game/types';
import { APKDownloadButton } from './APKDownloadButton';
import { PCInstallButton } from './PCInstallButton';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  hud: HudState;
  isCompactLandscape: boolean;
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
  onCreateRoom: (name: string, suit: SquadMemberId, customCode?: string) => void;
  onJoinRoom: (code: string, name: string, suit: SquadMemberId) => void;
  onLeaveRoom: () => void;
  onUpdateProfile: (name: string, suit: SquadMemberId) => void;
  onSendChat: (text: string, target: ChatTarget) => void;
  onOpenGraphics: () => void;
  onOpenShop: () => void;
  onJoinVoice: () => void;
  onLeaveVoice: () => void;
  onToggleVoiceMute: () => void;
  onSetVoiceMode: (mode: VoiceChatMode) => void;
  onSetVoiceVolume: (vol: number) => void;
  onTogglePeerVoiceMute: (peerId: string) => void;
  onStartDuel: (mode: DuelMode, targetKills?: number) => void;
  onUnlockChaptersCode: (code: string) => boolean;
  onResetChapterProgress: () => void;
}

type ChapterChoice = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const CHAPTERS: Array<{
  id: ChapterChoice;
  label: string;
  title: string;
  location: string;
  accentHex: string;
  summary: string;
  highlights: string;
}> = [
  {
    id: 1,
    label: 'Chapter 1',
    title: 'Europa Incident',
    location: 'Earth Launchpad · Europa',
    accentHex: '#F59E0B',
    summary:
      'Board the NASA Space Shuttle with CaseOh, Joe, Darrin, KreekCraft, and O Algo. Launch into orbit, calibrate Shuttle stations, survive the Europa crash ambush, and board Rescue Starship-01 home.',
    highlights: 'Shuttle Liftoff · Interior Tasks · 4 Keis Waves + Dreadnought · Rescue Flight',
  },
  {
    id: 2,
    label: 'Chapter 2',
    title: 'Mars Expedition',
    location: 'Deep Space Transit · Ares-01',
    accentHex: '#EF4444',
    summary:
      'Launch the heavy Starship from Earth, separate the empty tank in orbit, run interior galley, hydroponics, and exterior EVA engine checks, then power Ares-01 Mars Base and repel the Keis breach.',
    highlights: 'Orbit Tank Drop · Ship & EVA Tasks · Mars Base Activation · Mars Defense',
  },
  {
    id: 3,
    label: 'Chapter 3',
    title: 'Earth Orbit Defense',
    location: 'Mars Colony · Earth Orbit',
    accentHex: '#10B981',
    summary:
      'Lift off from Mars Colony, race back to Earth, separate into six Astro-Fighters, destroy small, medium, and Mothership Kei fleets above the atmosphere, and touch down in V-formation at Mars Base.',
    highlights: 'Mars Liftoff · 6 Astro-Fighters · 3 Fleet Waves + Mothership · Return Flight',
  },
  {
    id: 4,
    label: 'Chapter 4',
    title: 'The Future & Part 2',
    location: 'Neo-Earth 2145 · Andromeda',
    accentHex: '#38BDF8',
    summary:
      'Ride a flying car to Space HQ, build the Warp Drive, explore the giant ice-and-greenery Andromeda planet, dock the Orbital Station and finish Bio-Lab experiments—then survive Part 2 as The Greys ambush the station in 3 UFO waves and unlock the Chapter 5 Earth Invasion Easter Egg!',
    highlights: 'Flying Car · Expanded Andromeda · Station & Labs · Part 2: Greys UFOs',
  },
  {
    id: 5,
    label: 'Chapter 5 · Pt 1–3',
    title: 'Earth Invasion & Finale',
    location: 'Giant Lab · AARON · Earth Orbit',
    accentHex: '#C084FC',
    summary:
      'Part 1: Watch Neptune fall with 74h left, build high-tech weapons in the Giant Lab, and launch a Spy UFO to AARON. Part 2: Warp back to Earth, interrogate a silent Grey hostage, prep Earth HQ, dab & launch. Part 3: Count down 10 to 1 as Aliens arrive, rally Human Cruisers from Earth, survive 4 UFO waves + Boss Mothership, and charge Earth’s subterranean Laser Cannon for 10 seconds to obliterate it!',
    highlights: 'Pt 1: Giant Lab · Pt 2: Hostage & Dab · Pt 3: 10s Countdown · 4 Waves + Mothership · Earth Laser',
  },
  {
    id: 6,
    label: 'Chapter 6',
    title: 'The Bunker Mission',
    location: 'Earth · Mothership · Planet AARON',
    accentHex: '#A855F7',
    summary:
      'Spy UFO returns to Earth with urgent intel: the Greys built a hidden underground Bunker on Planet AARON manufacturing new weapons and warships! Board our Human Mothership, complete 8 bridge preparations in transit, drop at the Bunker gate via Spy UFO, breach inside, defeat armed Greys and their Large Heavy-Gun Commander, wire & hack the Blast Gate password, and destroy all 12 alien weapons & UFOs inside the Giant Lab before returning home!',
    highlights: 'Human Mothership (8 Tasks) · Spy UFO Drop · Heavy Grey Boss · Wire & Password Hack · Giant Lab',
  },
  {
    id: 7,
    label: 'Chapter 7 · Pt 1',
    title: 'The Nordics Arc',
    location: 'Earth Cities · Space HQ',
    accentHex: '#22C55E',
    summary:
      'Normal city TV broadcasts suddenly glitch into an analog horror hijack by the Nordics—supreme beings of Planet Merica who declare war on Earth. After their advanced warship shatters Space HQ’s telescope ("MAYBE ITS OVER FOR US"), the squad designs, inspects, builds, and tests a brand-new spaceship across 5 Space HQ tasks.',
    highlights: 'Analog Horror TV Hijack · Telescope Destroyed · Build Spaceship (5 Tasks) · Part 2 Coming Soon',
  },
];

export function TitleScreen({
  hud,
  isCompactLandscape,
  onStartStory,
  onStartShuttleTasks,
  onSkipStory,
  onStartChapter2,
  onStartChapter3,
  onStartChapter4,
  onStartChapter5,
  onStartChapter6,
  onStartChapter7,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onUpdateProfile,
  onSendChat,
  onOpenGraphics,
  onOpenShop,
  onJoinVoice,
  onLeaveVoice,
  onToggleVoiceMute,
  onSetVoiceMode,
  onSetVoiceVolume,
  onTogglePeerVoiceMute,
  onStartDuel,
  onUnlockChaptersCode,
  onResetChapterProgress,
}: TitleScreenProps) {
  const initialInviteCode =
    typeof window !== 'undefined'
      ? (new URLSearchParams(window.location.search).get('room') || '')
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 8)
      : '';

  const [titleTab, setTitleTab] = useState<'solo' | 'multiplayer' | 'duel'>(
    initialInviteCode.length >= 3 ? 'multiplayer' : 'solo',
  );
  const [selectedChapter, setSelectedChapter] = useState<ChapterChoice>(1);
  const [duelTargetKills, setDuelTargetKills] = useState<5 | 10>(5);
  const [callsign, setCallsign] = useState<string>(() => hud.multiplayer.playerName || 'Astronaut');
  const [selectedSuit, setSelectedSuit] = useState<SquadMemberId>(() => hud.multiplayer.playerSuit || 'joe');
  const [roomCodeInput, setRoomCodeInput] = useState(initialInviteCode);
  const [openRooms, setOpenRooms] = useState<PublicRoomSummary[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lobbyChatInput, setLobbyChatInput] = useState('');
  const [unlockCodeInput, setUnlockCodeInput] = useState('');
  const [unlockCodeError, setUnlockCodeError] = useState<string | null>(null);
  const [unlockCodeNotice, setUnlockCodeNotice] = useState<string | null>(null);

  const chapterProgress = hud.chapterProgress;
  const allChaptersUnlocked = ([1, 2, 3, 4, 5, 6, 7] as ChapterChoice[]).every((id) =>
    isChapterUnlocked(chapterProgress, id),
  );
  const unlockedChapterCount = ([1, 2, 3, 4, 5, 6, 7] as ChapterChoice[]).filter((id) =>
    isChapterUnlocked(chapterProgress, id),
  ).length;
  const effectiveSelectedChapter: ChapterChoice = isChapterUnlocked(chapterProgress, selectedChapter)
    ? selectedChapter
    : 1;

  useEffect(() => {
    if (!isChapterUnlocked(chapterProgress, selectedChapter)) {
      setSelectedChapter(1);
    }
  }, [chapterProgress, selectedChapter]);

  const handleUnlockInputChange = (nextVal: string) => {
    setUnlockCodeInput(nextVal);
    if (unlockCodeError) setUnlockCodeError(null);
    if (nextVal.trim() === CHAPTER_UNLOCK_ALL_CODE) {
      const ok = onUnlockChaptersCode(nextVal);
      if (ok) {
        setUnlockCodeInput('');
        setUnlockCodeError(null);
        setUnlockCodeNotice('All 7 chapters unlocked!');
      }
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onUnlockChaptersCode(unlockCodeInput);
    if (ok) {
      setUnlockCodeInput('');
      setUnlockCodeError(null);
      setUnlockCodeNotice('All 7 chapters unlocked!');
    } else {
      setUnlockCodeNotice(null);
      setUnlockCodeError('Invalid code');
    }
  };

  const handleResetLocks = () => {
    onResetChapterProgress();
    setUnlockCodeInput('');
    setUnlockCodeError(null);
    setUnlockCodeNotice(null);
    setSelectedChapter(1);
  };

  const refreshOpenRooms = async () => {
    setLoadingRooms(true);
    const list = await MultiplayerClient.fetchOpenRooms();
    setOpenRooms(list);
    setLoadingRooms(false);
  };

  useEffect(() => {
    if (hud.phase !== 'title' || (titleTab !== 'multiplayer' && titleTab !== 'duel') || hud.multiplayer.roomCode) return;
    void refreshOpenRooms();
    const timer = window.setInterval(() => {
      void refreshOpenRooms();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [hud.phase, titleTab, hud.multiplayer.roomCode]);

  const activeChapter = CHAPTERS.find((c) => c.id === effectiveSelectedChapter) ?? CHAPTERS[0];

  return (
    <div
      className={`animate-ui-panel pointer-events-auto relative max-w-4xl w-full max-h-[90dvh] overflow-y-auto bg-[#060B15]/94 border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.72)] ${
        isCompactLandscape ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      {/* Subtle Top Atmospheric Gradient Strip */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-80"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.7) 30%, rgba(56,189,248,0.7) 70%, transparent 100%)',
        }}
      />

      {/* Header + Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] sm:text-xs font-medium text-amber-400 tracking-wide">
            2011–2145 Deep Space Campaign · Europa · Mars · Andromeda · Planet AARON
          </div>
          <h1
            className={`mt-0.5 font-display font-bold text-white tracking-tight text-balance ${
              isCompactLandscape ? 'text-2xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            Jupiter 2011 Incident
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenShop}
            title="Armory Shop (108 Guns, Armors & Skins)"
            className="flex items-center gap-1.5 bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/50 rounded-xl px-3 py-2 text-xs font-semibold text-amber-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>Shop</span>
            <span className="font-mono-hud text-amber-300">
              ({hud.shop.coins.toLocaleString()})
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenGraphics}
            title="Graphics & Performance Settings"
            className="flex items-center gap-1.5 bg-[#0A1120]/90 hover:bg-slate-800 border border-white/15 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
            <span>Graphics</span>
          </button>

          {!hud.multiplayer.roomCode && (
            <div className="flex items-center bg-[#0A1120]/90 border border-white/12 rounded-xl p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setTitleTab('solo')}
                className={`px-3.5 py-2 rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  titleTab === 'solo'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Campaign
              </button>
              <button
                type="button"
                onClick={() => setTitleTab('multiplayer')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  titleTab === 'multiplayer'
                    ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Co-op Room</span>
              </button>
              <button
                type="button"
                onClick={() => setTitleTab('duel')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  titleTab === 'duel'
                    ? 'bg-rose-500 text-white font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Swords className="w-3.5 h-3.5" />
                <span>PvP Duels</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SOLO CAMPAIGN BAY */}
      {titleTab === 'solo' && !hud.multiplayer.roomCode && (
        <div className={isCompactLandscape ? 'mt-2.5' : 'mt-3.5'}>
          {/* 7-Chapter Interactive Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {CHAPTERS.map((ch) => {
              const unlocked = isChapterUnlocked(chapterProgress, ch.id);
              const completed = chapterProgress.completedChapters.includes(ch.id);
              const isSelected = effectiveSelectedChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    if (unlocked) setSelectedChapter(ch.id);
                  }}
                  aria-label={
                    unlocked
                      ? `${ch.label}: ${ch.title}${completed ? ' (Completed)' : ''}`
                      : `${ch.label}: ${ch.title} (Locked — Complete Chapter ${ch.id - 1})`
                  }
                  className={`group relative overflow-hidden text-left rounded-xl border transition-all duration-150 ${
                    isCompactLandscape ? 'p-2' : 'p-2.5 sm:p-3'
                  } ${
                    !unlocked
                      ? 'bg-[#070B15]/60 border-white/8 opacity-60 cursor-not-allowed'
                      : isSelected
                        ? 'bg-white/[0.07] border-white/30 shadow-lg cursor-pointer hover:-translate-y-0.5 active:scale-[0.99]'
                        : 'bg-[#09101E]/75 border-white/10 hover:border-white/22 hover:bg-white/[0.04] cursor-pointer hover:-translate-y-0.5 active:scale-[0.99]'
                  }`}
                  style={{
                    borderColor: unlocked && isSelected ? ch.accentHex : undefined,
                    boxShadow: unlocked && isSelected ? `0 8px 28px -10px ${ch.accentHex}55` : undefined,
                  }}
                >
                  <div className="flex items-center justify-between gap-1.5 text-[10.5px] font-mono-hud">
                    <span
                      className="font-bold uppercase tracking-wide whitespace-nowrap shrink-0"
                      style={{ color: unlocked ? ch.accentHex : '#64748B' }}
                    >
                      {ch.label}
                    </span>
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-slate-400 whitespace-nowrap shrink-0">
                        <Lock className="w-3 h-3 text-slate-400" />
                        <span>Locked · Ch.{ch.id - 1}</span>
                      </span>
                    ) : completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Cleared</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 truncate">{ch.location.split('·')[0].trim()}</span>
                    )}
                  </div>
                  <div className={`mt-0.5 font-display font-bold text-xs sm:text-sm ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                    {ch.title}
                  </div>
                  {!isCompactLandscape && (
                    <div className="mt-0.5 text-[10.5px] text-slate-400 truncate">
                      {unlocked ? ch.location : `Complete Chapter ${ch.id - 1} to unlock`}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Chapter Progression & Unlock Code Section */}
          <div
            className={`mt-2.5 rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${
              allChaptersUnlocked
                ? 'bg-emerald-950/35 border-emerald-500/35'
                : 'bg-[#09101F]/85 border-white/12'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {allChaptersUnlocked ? (
                <Unlock className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-display font-bold text-white flex items-center gap-2">
                  <span>Chapter Unlock Code</span>
                  <span className="font-mono-hud text-[11px] font-semibold text-slate-400">
                    ({unlockedChapterCount}/7 Open)
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {allChaptersUnlocked
                    ? unlockCodeNotice ||
                      (chapterProgress.unlockedAllByCode
                        ? 'All 7 chapters unlocked via code 2480.'
                        : 'All 7 chapters unlocked by campaign completion!')
                    : 'Complete the previous chapter to unlock the next, or enter the unlock code.'}
                </div>
              </div>
            </div>

            {!allChaptersUnlocked ? (
              <form onSubmit={handleUnlockSubmit} className="flex items-center gap-1.5 shrink-0">
                <label htmlFor="chapter-unlock-code" className="sr-only">
                  Chapter unlock code
                </label>
                <input
                  id="chapter-unlock-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  value={unlockCodeInput}
                  onChange={(e) => handleUnlockInputChange(e.target.value)}
                  placeholder="Enter code..."
                  className="w-32 sm:w-36 bg-[#060B15]/95 border border-white/15 rounded-lg px-2.5 py-1.5 min-h-[34px] text-xs font-mono-hud tracking-widest text-white placeholder:text-slate-500 placeholder:tracking-normal focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs px-3 py-1.5 min-h-[34px] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Unlock
                </button>
                {unlockCodeError && (
                  <span role="alert" className="text-[11px] font-medium text-rose-400 ml-1">
                    {unlockCodeError}
                  </span>
                )}
              </form>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 text-xs font-mono-hud font-semibold text-emerald-300">
                  <Check className="w-3.5 h-3.5" />
                  <span>All Unlocked</span>
                </span>
                {chapterProgress.unlockedAllByCode && (
                  <button
                    type="button"
                    onClick={handleResetLocks}
                    title="Re-lock chapters back to sequential progression"
                    className="inline-flex items-center gap-1 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-300 hover:text-white text-[11px] font-medium px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Locks</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Active Chapter Detail & Launch Deck */}
          <div
            className={`mt-2.5 rounded-xl border transition-colors duration-150 ${
              activeChapter.id === 7
                ? 'bg-[#030A05]/95 border-emerald-500/60 shadow-[0_0_32px_rgba(34,197,94,0.22)]'
                : activeChapter.id === 6
                  ? 'bg-black/92 border-purple-500/55 shadow-[0_0_36px_rgba(168,85,247,0.22)]'
                  : 'bg-[#09101F]/80 border-white/12'
            } ${isCompactLandscape ? 'p-3' : 'p-3.5 sm:p-4'}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                {activeChapter.id === 1 && <Rocket className="w-4 h-4 text-amber-400 shrink-0" />}
                {activeChapter.id === 2 && <Shield className="w-4 h-4 text-red-400 shrink-0" />}
                {activeChapter.id === 3 && <Crosshair className="w-4 h-4 text-emerald-400 shrink-0" />}
                {activeChapter.id === 4 && <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />}
                {activeChapter.id === 5 && <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />}
                {activeChapter.id === 6 && <Swords className="w-4 h-4 text-purple-400 shrink-0" />}
                {activeChapter.id === 7 && <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />}
                <h2 className="font-display font-bold text-base sm:text-lg text-white">
                  {activeChapter.id === 7 ? (
                    <span className="inline-flex flex-col leading-tight">
                      <span
                        className="font-black tracking-wider uppercase"
                        style={{
                          color: '#4ADE80',
                          textShadow: '0 0 12px rgba(34,197,94,0.85)',
                        }}
                      >
                        CHAPTER 7 PART 1
                      </span>
                      <span className="text-[11px] font-mono-hud tracking-[0.22em] text-emerald-200 uppercase">
                        THE NORDICS ARC
                      </span>
                    </span>
                  ) : activeChapter.id === 6 ? (
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="font-black tracking-wider uppercase"
                        style={{
                          color: '#080312',
                          WebkitTextStroke: '1px #C084FC',
                          textShadow: '0 0 14px rgba(168,85,247,0.85)',
                        }}
                      >
                        CHAPTER 6:
                      </span>
                      <span className="text-purple-200 text-sm sm:text-base tracking-wide uppercase">
                        THE BUNKER MISSION
                      </span>
                    </span>
                  ) : (
                    `${activeChapter.label}: ${activeChapter.title}`
                  )}
                </h2>
              </div>
              <span className="text-[11px] font-mono-hud text-slate-400">
                {activeChapter.highlights}
              </span>
            </div>

            <p className={`text-slate-300 leading-relaxed ${isCompactLandscape ? 'mt-1.5 text-xs' : 'mt-2 text-sm'}`}>
              {activeChapter.summary}
            </p>

            {/* Crew Roster Strip */}
            <div className={isCompactLandscape ? 'mt-2.5 pt-2 border-t border-white/10' : 'mt-3.5 pt-3 border-t border-white/10'}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                <span className="text-[11px] font-medium text-slate-400">Flight Crew:</span>
                {CREW_MANIFEST.map((m) => (
                  <div key={m.id} className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: m.accent }}
                    />
                    <span className="font-semibold text-slate-200">{m.name}</span>
                    {!isCompactLandscape && (
                      <span className="hidden md:inline text-slate-500">· {m.role.split(' ')[0]}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Chapter-Specific Action Row */}
            <div className={`flex flex-wrap items-center gap-2.5 ${isCompactLandscape ? 'mt-3' : 'mt-4'}`}>
              {activeChapter.id === 1 && (
                <>
                  <button
                    type="button"
                    onClick={onStartStory}
                    className={`flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_22px_rgba(245,158,11,0.3)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Chapter 1 Story</span>
                  </button>
                  <button
                    type="button"
                    onClick={onStartShuttleTasks}
                    className={`flex items-center justify-center gap-2 bg-sky-500/18 hover:bg-sky-500/28 border border-sky-400/40 text-sky-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-sky-300" />
                    <span>Shuttle Tasks</span>
                  </button>
                  <button
                    type="button"
                    onClick={onSkipStory}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Crosshair className="w-4 h-4 text-amber-400" />
                    <span>Europa Combat</span>
                  </button>
                </>
              )}

              {activeChapter.id === 2 && (
                <>
                  <button
                    type="button"
                    onClick={() => onStartChapter2('story')}
                    className={`flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_22px_rgba(239,68,68,0.35)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Chapter 2: Mars</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter2('ship_tasks')}
                    className={`flex items-center justify-center gap-2 bg-sky-500/18 hover:bg-sky-500/28 border border-sky-400/40 text-sky-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-sky-300" />
                    <span>Starship &amp; EVA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter2('base_tasks')}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Shield className="w-4 h-4 text-amber-400" />
                    <span>Ares-01 Base</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter2('combat')}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Crosshair className="w-4 h-4 text-red-400" />
                    <span>Mars Combat</span>
                  </button>
                </>
              )}

              {activeChapter.id === 3 && (
                <>
                  <button
                    type="button"
                    onClick={() => onStartChapter3('story')}
                    className={`flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_22px_rgba(16,185,129,0.32)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Chapter 3: Earth Defense</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter3('combat')}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Crosshair className="w-4 h-4 text-emerald-400" />
                    <span>Orbit Fighter Combat</span>
                  </button>
                </>
              )}

              {activeChapter.id === 4 && (
                <>
                  <button
                    type="button"
                    onClick={() => onStartChapter4('story')}
                    className={`flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_22px_rgba(56,189,248,0.35)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Chapter 4: The Future</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter4('hq_tasks')}
                    className={`flex items-center justify-center gap-2 bg-sky-500/18 hover:bg-sky-500/28 border border-sky-400/40 text-sky-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-sky-300" />
                    <span>Warp Drive HQ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter4('planet')}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Crosshair className="w-4 h-4 text-cyan-400" />
                    <span>Andromeda Planet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter4('station_build')}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>Orbital Station</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter4('part2_story')}
                    className={`flex items-center justify-center gap-2 bg-rose-500/20 hover:bg-rose-500/32 border border-rose-400/50 text-rose-200 font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Crosshair className="w-4 h-4 text-rose-300" />
                    <span>Part 2: Greys UFOs</span>
                  </button>
                </>
              )}

              {activeChapter.id === 5 && (
                <>
                  <button
                    type="button"
                    onClick={() => onStartChapter5('story')}
                    className={`flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_22px_rgba(168,85,247,0.38)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Ch. 5: Part 1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter5('giant_lab')}
                    className={`flex items-center justify-center gap-2 bg-sky-500/18 hover:bg-sky-500/28 border border-sky-400/40 text-sky-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-sky-300" />
                    <span>Giant Weapons Lab</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter5('spy_launch')}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>Spy UFO: AARON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter5('part2_story')}
                    className={`flex items-center justify-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_22px_rgba(217,70,239,0.38)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Ch. 5: Part 2</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter5('part2_hq_tasks')}
                    className={`flex items-center justify-center gap-2 bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/45 text-amber-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-amber-300" />
                    <span>Part 2: Earth HQ Tasks</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter5('part3_story')}
                    className={`flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_22px_rgba(244,63,94,0.42)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Ch. 5: Part 3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter5('part3_combat')}
                    className={`flex items-center justify-center gap-2 bg-rose-500/18 hover:bg-rose-500/28 border border-rose-400/45 text-rose-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Crosshair className="w-4 h-4 text-rose-300" />
                    <span>Part 3: Alien Fleet War</span>
                  </button>
                </>
              )}

              {activeChapter.id === 6 && (
                <>
                  <button
                    type="button"
                    onClick={() => onStartChapter6('story')}
                    className={`flex items-center justify-center gap-2 bg-gradient-to-r from-purple-700 via-purple-600 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-500 text-white font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_26px_rgba(168,85,247,0.48)] ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Ch. 6: The Bunker Mission</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter6('mothership_tasks')}
                    className={`flex items-center justify-center gap-2 bg-purple-500/18 hover:bg-purple-500/28 border border-purple-400/45 text-purple-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-purple-300" />
                    <span>Mothership (8 Tasks)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter6('corridor_combat')}
                    className={`flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700 border border-white/12 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Crosshair className="w-4 h-4 text-fuchsia-400" />
                    <span>Bunker Corridor + Boss</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter6('hack_gate')}
                    className={`flex items-center justify-center gap-2 bg-sky-500/18 hover:bg-sky-500/28 border border-sky-400/45 text-sky-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-sky-300" />
                    <span>Wire &amp; Password Hack</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter6('lab_combat')}
                    className={`flex items-center justify-center gap-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/45 text-rose-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Swords className="w-4 h-4 text-rose-300" />
                    <span>Giant Lab Assault</span>
                  </button>
                </>
              )}

              {activeChapter.id === 7 && (
                <>
                  <button
                    type="button"
                    onClick={() => onStartChapter7('story')}
                    className={`flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm rounded-lg transition-all duration-150 active:scale-[0.98] shadow-[0_6px_24px_rgba(34,197,94,0.38)] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-4 py-2 min-h-[40px]' : 'px-5 py-3 min-h-[44px]'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Ch. 7 Part 1 Story</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter7('hq_tasks')}
                    className={`flex items-center justify-center gap-2 bg-emerald-950/90 hover:bg-emerald-900/90 border border-emerald-400/55 text-emerald-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Wrench className="w-4 h-4 text-emerald-400" />
                    <span>Space HQ: Build Spaceship (5 Tasks)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartChapter7('ending')}
                    className={`flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 font-medium text-sm rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompactLandscape ? 'px-3.5 py-2 min-h-[40px]' : 'px-4 py-3 min-h-[44px]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Watch Part 1 Ending</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Clean App Install Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 ${
              isCompactLandscape ? 'mt-2.5' : 'mt-4'
            }`}
          >
            <span className="text-xs text-slate-400">
              Play offline or pin to Desktop &amp; Mobile Home Screen
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <APKDownloadButton variant={isCompactLandscape ? 'compact' : 'primary'} />
              <PCInstallButton variant={isCompactLandscape ? 'compact' : 'primary'} />
              <PWAInstallButton variant={isCompactLandscape ? 'compact' : 'primary'} />
            </div>
          </div>
        </div>
      )}

      {/* MULTIPLAYER CO-OP / PVP DUEL LOBBY OR CONNECTED ROOM */}
      {(titleTab === 'multiplayer' || titleTab === 'duel' || hud.multiplayer.roomCode) && (
        <div
          className={`animate-ui-caption border-t border-white/10 ${
            isCompactLandscape ? 'mt-2.5 pt-2.5' : 'mt-4 pt-4'
          }`}
        >
          {titleTab === 'duel' && !hud.multiplayer.roomCode && (
            <div className="mb-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#09101F]/90 border border-rose-400/35 p-3">
                <div className="flex items-center gap-1.5 text-xs font-display font-bold text-rose-300">
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Gun Fighting Duel</span>
                </div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Tactical orbital combat deck with cover monoliths. Use your shop guns, armor, and melee blade with 2.5s respawns and spawn shield.
                </p>
              </div>
              <div className="rounded-xl bg-[#09101F]/90 border border-sky-400/35 p-3">
                <div className="flex items-center gap-1.5 text-xs font-display font-bold text-sky-300">
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Spaceship Dogfight Duel</span>
                </div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Pilot Astro-Fighters in zero-G Earth orbit. Outfly opponents with pulse cannons, plasma scatter, and rail beams to hit the kill target first.
                </p>
              </div>
            </div>
          )}

          {hud.multiplayer.error && (
            <div className="mb-3 px-3 py-2 rounded-lg bg-red-500/15 border border-red-400/40 text-xs text-red-200">
              {hud.multiplayer.error}
            </div>
          )}

          {/* Callsign & EVA Suit Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label htmlFor="mp-callsign" className="block text-[11px] font-medium text-slate-400 mb-1">
                Callsign
              </label>
              <input
                id="mp-callsign"
                type="text"
                maxLength={16}
                value={callsign}
                onChange={(e) => {
                  const val = e.target.value;
                  setCallsign(val);
                  if (hud.multiplayer.roomCode) {
                    onUpdateProfile(val, selectedSuit);
                  }
                }}
                placeholder="Astronaut"
                className="w-full bg-[#09101F]/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400 transition-colors"
              />
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 mb-1">EVA Suit</div>
              <div className="grid grid-cols-5 gap-1">
                {CREW_MANIFEST.map((m) => {
                  const active = selectedSuit === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelectedSuit(m.id);
                        if (hud.multiplayer.roomCode) {
                          onUpdateProfile(callsign, m.id);
                        }
                      }}
                      title={m.name}
                      className={`py-2 px-1 rounded-lg border text-[10px] font-semibold truncate transition-all duration-150 cursor-pointer ${
                        active
                          ? 'bg-slate-800 border-white text-white shadow-sm'
                          : 'bg-[#09101F]/80 border-white/10 text-slate-400 hover:text-slate-200'
                      }`}
                      style={{ borderColor: active ? m.accent : undefined }}
                    >
                      <span
                        className="inline-block w-2 h-2 rounded-full mr-1 align-middle"
                        style={{ backgroundColor: m.accent }}
                      />
                      {m.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {!hud.multiplayer.roomCode ? (
            <>
              {/* Create or Join Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onCreateRoom(callsign, selectedSuit)}
                  className={`flex items-center justify-center gap-2 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                    titleTab === 'duel'
                      ? 'bg-rose-500 hover:bg-rose-400 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  {titleTab === 'duel' ? <Swords className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                  <span>{titleTab === 'duel' ? 'Create Duel Room' : 'Create Co-op Room'}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    maxLength={6}
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    placeholder="ROOM CODE"
                    className="flex-1 min-w-0 bg-[#09101F]/90 border border-white/15 rounded-lg px-3 py-2 min-h-[42px] text-sm font-mono-hud uppercase text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="button"
                    disabled={!roomCodeInput.trim()}
                    onClick={() => onJoinRoom(roomCodeInput, callsign, selectedSuit)}
                    className="bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-all duration-150 active:scale-[0.98] cursor-pointer shrink-0"
                  >
                    Join
                  </button>
                </div>
              </div>

              {/* Open Public Rooms */}
              <div className="mt-3.5 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Open Shuttle Rooms</span>
                  <button
                    type="button"
                    onClick={() => void refreshOpenRooms()}
                    className="flex items-center gap-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${loadingRooms ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
                {openRooms.length === 0 ? (
                  <div className="text-xs text-slate-500 py-2">
                    No active rooms right now. Create one and share the invite link!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                    {openRooms.map((rm) => (
                      <button
                        key={rm.code}
                        type="button"
                        onClick={() => onJoinRoom(rm.code, callsign, selectedSuit)}
                        className="flex items-center justify-between bg-[#09101F]/85 hover:bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-xs text-left transition-all duration-150 hover:border-sky-400/35 cursor-pointer"
                      >
                        <div>
                          <span className="font-mono-hud font-bold text-amber-300">{rm.code}</span>
                          <span className="ml-2 text-slate-400 capitalize">{rm.phase.replace('_', ' ')}</span>
                        </div>
                        <span className="font-mono-hud text-sky-300">{rm.playerCount}/8</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* CONNECTED ROOM LOBBY */
            <div className="bg-[#09101F]/85 border border-white/12 rounded-xl p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Room Code</div>
                    <div className="font-mono-hud text-lg font-bold text-amber-300 tracking-widest">
                      {hud.multiplayer.roomCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(hud.multiplayer.roomCode || '');
                      setCopiedCode(true);
                      window.setTimeout(() => setCopiedCode(false), 1500);
                    }}
                    className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied' : 'Code'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const inviteUrl = `${window.location.origin}/?room=${encodeURIComponent(hud.multiplayer.roomCode || '')}`;
                      void navigator.clipboard?.writeText(inviteUrl);
                      setCopiedLink(true);
                      window.setTimeout(() => setCopiedLink(false), 1800);
                    }}
                    className="flex items-center gap-1 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-300 text-xs px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Link Copied' : 'Invite Link'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 font-medium">
                    {hud.multiplayer.reconnecting
                      ? 'Reconnecting...'
                      : hud.multiplayer.connected
                        ? `${hud.multiplayer.players.length}/8 Connected`
                        : 'Connecting...'}
                  </span>
                  <button
                    type="button"
                    onClick={onLeaveRoom}
                    className="flex items-center gap-1 bg-slate-800 hover:bg-red-950/60 border border-white/10 text-slate-300 hover:text-red-300 text-xs px-2.5 py-1.5 rounded-md cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Leave</span>
                  </button>
                </div>
              </div>

              {/* Player Roster with Live Voice Indicators */}
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                {hud.multiplayer.players.map((p) => {
                  const suit = CREW_MANIFEST.find((m) => m.id === p.suit);
                  const isSelf = p.id === hud.multiplayer.playerId;
                  const speaking = isSelf
                    ? hud.voiceChat.speaking && !hud.voiceChat.muted
                    : Boolean(p.voiceSpeaking && !p.voiceMuted);
                  const inVoice = isSelf ? hud.voiceChat.joined : Boolean(p.voiceJoined);
                  const isPeerMuted = !isSelf && hud.voiceChat.mutedPeerIds.includes(p.id);

                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between bg-[#060B15]/90 border rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                        speaking ? 'border-emerald-400/75 bg-emerald-950/20' : 'border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: suit?.accent || '#38BDF8' }}
                        />
                        <span className="font-semibold text-white truncate">
                          {p.name}
                          {isSelf ? ' (You)' : ''}
                        </span>
                        {inVoice && (
                          <span
                            title={
                              speaking
                                ? 'Speaking'
                                : (isSelf ? hud.voiceChat.muted : p.voiceMuted)
                                  ? 'Mic Muted'
                                  : 'Voice Ready'
                            }
                            className={`inline-flex items-center shrink-0 ${
                              speaking
                                ? 'text-emerald-400 animate-pulse'
                                : (isSelf ? hud.voiceChat.muted : p.voiceMuted)
                                  ? 'text-slate-500'
                                  : 'text-sky-400'
                            }`}
                          >
                            {(isSelf ? hud.voiceChat.muted : p.voiceMuted) ? (
                              <MicOff className="w-3.5 h-3.5" />
                            ) : (
                              <Mic className="w-3.5 h-3.5" />
                            )}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isSelf && inVoice && hud.voiceChat.joined && (
                          <button
                            type="button"
                            onClick={() => onTogglePeerVoiceMute(p.id)}
                            title={isPeerMuted ? `Unmute ${p.name}` : `Mute ${p.name}`}
                            className={`p-1 rounded border cursor-pointer ${
                              isPeerMuted
                                ? 'bg-red-500/15 border-red-400/40 text-red-300'
                                : 'bg-slate-800 border-white/10 text-slate-300 hover:text-white'
                            }`}
                          >
                            {isPeerMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                          </button>
                        )}
                        <span
                          title={p.device === 'mobile' ? 'Mobile Player' : 'PC Player'}
                          className={`inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded ${
                            p.device === 'mobile'
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {p.device === 'mobile' ? <Smartphone className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
                        </span>
                        <span className="text-[11px] text-slate-400">{suit?.name}</span>
                        {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Squad Voice Chat Bar */}
              <div className="mt-2.5 pt-2.5 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {!hud.voiceChat.joined ? (
                      <button
                        type="button"
                        disabled={hud.voiceChat.connecting}
                        onClick={onJoinVoice}
                        className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-display font-bold text-xs px-3 py-2 min-h-[36px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{hud.voiceChat.connecting ? 'Connecting Mic...' : 'Join Voice Chat'}</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={onLeaveVoice}
                          className="flex items-center gap-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-400/45 text-red-200 font-semibold text-xs px-2.5 py-1.5 min-h-[36px] rounded-lg whitespace-nowrap cursor-pointer"
                        >
                          <PhoneOff className="w-3.5 h-3.5" />
                          <span>Leave Voice</span>
                        </button>
                        <button
                          type="button"
                          onClick={onToggleVoiceMute}
                          className={`flex items-center gap-1.5 border text-xs font-semibold px-2.5 py-1.5 min-h-[36px] rounded-lg whitespace-nowrap cursor-pointer ${
                            hud.voiceChat.muted
                              ? 'bg-red-500/20 border-red-400/45 text-red-200'
                              : hud.voiceChat.speaking
                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                                : 'bg-slate-800 border-white/15 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          {hud.voiceChat.muted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                          <span>{hud.voiceChat.muted ? 'Mic Muted' : hud.voiceChat.speaking ? 'Speaking' : 'Mic Live'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetVoiceMode(hud.voiceChat.mode === 'open' ? 'ptt' : 'open')}
                          className="bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 text-xs px-2.5 py-1.5 min-h-[36px] rounded-lg whitespace-nowrap cursor-pointer"
                        >
                          {hud.voiceChat.mode === 'open' ? 'Mode: Open Mic' : 'Mode: Push-to-Talk [V]'}
                        </button>
                      </>
                    )}
                  </div>

                  {hud.voiceChat.joined && (
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(hud.voiceChat.outputVolume * 100)}
                        onChange={(e) => onSetVoiceVolume(Number(e.target.value) / 100)}
                        aria-label="Voice chat volume"
                        className="w-20 accent-sky-400 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
                {hud.voiceChat.error && (
                  <div className="mt-1.5 text-[11px] text-amber-300">{hud.voiceChat.error}</div>
                )}
              </div>

              {/* Room Lobby Chat */}
              <div className="mt-3 pt-2.5 border-t border-white/10">
                <div className="text-[11px] font-medium text-slate-400 mb-1.5">Room Squad Chat</div>
                <div className="bg-[#060B15]/90 border border-white/10 rounded-lg p-2 max-h-24 overflow-y-auto flex flex-col gap-1 text-xs mb-2">
                  {hud.chatMessages.length === 0 ? (
                    <div className="text-slate-500">Say hi to your crew before launch...</div>
                  ) : (
                    hud.chatMessages.slice(-20).map((m) => (
                      <div key={m.id} className="leading-snug">
                        <span className="font-semibold" style={{ color: m.accentColor }}>
                          {m.senderName}:{' '}
                        </span>
                        <span className="text-slate-200">{m.text}</span>
                      </div>
                    ))
                  )}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!lobbyChatInput.trim()) return;
                    onSendChat(lobbyChatInput, 'all');
                    setLobbyChatInput('');
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    maxLength={240}
                    value={lobbyChatInput}
                    onChange={(e) => setLobbyChatInput(e.target.value)}
                    placeholder="Chat with room or crew..."
                    className="flex-1 min-w-0 bg-slate-950/90 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>

              {/* Host Launch Buttons */}
              <div className="mt-3 pt-2.5 border-t border-white/10">
                {hud.multiplayer.isHost ? (
                  <div className="flex flex-col gap-2.5">
                    {/* PvP Duel Modes */}
                    <div className="rounded-lg bg-[#060B15]/90 border border-rose-400/30 p-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5 text-xs font-display font-bold text-rose-300">
                          <Swords className="w-3.5 h-3.5" />
                          <span>PvP Duel Modes (1v1 or Free-for-All)</span>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-900 border border-white/10 rounded-md p-0.5 text-[11px] font-mono-hud">
                          <button
                            type="button"
                            onClick={() => setDuelTargetKills(5)}
                            className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                              duelTargetKills === 5
                                ? 'bg-rose-500 text-white font-bold'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            First to 5
                          </button>
                          <button
                            type="button"
                            onClick={() => setDuelTargetKills(10)}
                            className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                              duelTargetKills === 10
                                ? 'bg-rose-500 text-white font-bold'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            First to 10
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onStartDuel('gun', duelTargetKills)}
                          className="flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                        >
                          <Crosshair className="w-4 h-4" />
                          <span>Gun Fighting Duel</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartDuel('space', duelTargetKills)}
                          className="flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                        >
                          <Rocket className="w-4 h-4" />
                          <span>Spaceship Duel</span>
                        </button>
                      </div>
                    </div>

                    {/* Co-op Story Missions */}
                    {!allChaptersUnlocked && (
                      <div className="text-[11px] text-slate-400">
                        Locked chapters open after completing the previous chapter (or enter unlock code in Campaign).
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={onStartStory}
                        className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Chapter 1: Story</span>
                      </button>
                      <button
                        type="button"
                        onClick={onStartShuttleTasks}
                        className="flex items-center justify-center gap-1.5 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-medium text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        <Wrench className="w-4 h-4 text-sky-300" />
                        <span>Shuttle Tasks</span>
                      </button>
                      <button
                        type="button"
                        onClick={onSkipStory}
                        className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-medium text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        <Crosshair className="w-4 h-4 text-sky-400" />
                        <span>Europa</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 2)}
                        onClick={() => onStartChapter2('story')}
                        className="flex items-center justify-center gap-1.5 bg-red-600/90 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        {isChapterUnlocked(chapterProgress, 2) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Chapter 2: Mars</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 3)}
                        onClick={() => onStartChapter3('story')}
                        className="flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        {isChapterUnlocked(chapterProgress, 3) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Chapter 3</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 4)}
                        onClick={() => onStartChapter4('story')}
                        className="flex items-center justify-center gap-1.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        {isChapterUnlocked(chapterProgress, 4) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Chapter 4: Future</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 4)}
                        onClick={() => onStartChapter4('part2_story')}
                        className="flex items-center justify-center gap-1.5 bg-rose-600/90 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        {isChapterUnlocked(chapterProgress, 4) ? <Crosshair className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Ch. 4 Part 2</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 5)}
                        onClick={() => onStartChapter5('story')}
                        className="flex items-center justify-center gap-1.5 bg-purple-600/90 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isChapterUnlocked(chapterProgress, 5) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Ch. 5 Part 1</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 5)}
                        onClick={() => onStartChapter5('part2_story')}
                        className="flex items-center justify-center gap-1.5 bg-fuchsia-600/90 hover:bg-fuchsia-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isChapterUnlocked(chapterProgress, 5) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Ch. 5 Part 2</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 5)}
                        onClick={() => onStartChapter5('part3_story')}
                        className="flex items-center justify-center gap-1.5 bg-rose-600/90 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isChapterUnlocked(chapterProgress, 5) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Ch. 5 Part 3</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 6)}
                        onClick={() => onStartChapter6('story')}
                        className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_16px_rgba(168,85,247,0.4)]"
                      >
                        {isChapterUnlocked(chapterProgress, 6) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Chapter 6: Bunker</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isChapterUnlocked(chapterProgress, 7)}
                        onClick={() => onStartChapter7('story')}
                        className="flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-sm px-3.5 py-2.5 min-h-[40px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_16px_rgba(34,197,94,0.35)]"
                      >
                        {isChapterUnlocked(chapterProgress, 7) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Ch. 7: Nordics</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-xs text-sky-300 font-medium py-1.5">
                    Waiting for room host to launch a Co-op Mission or PvP Duel...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
