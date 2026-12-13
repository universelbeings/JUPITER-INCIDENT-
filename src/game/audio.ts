import type { BgmTrackId, SquadMemberId, WeaponId } from './types';

interface VoiceProfile {
  pitch: number;
  rate: number;
  baseHz: number;
  voiceOffset: number;
}

const CHARACTER_VOICES: Record<SquadMemberId | 'player' | 'system' | 'rescue' | 'nordics', VoiceProfile> = {
  caseoh: { pitch: 0.72, rate: 0.96, baseHz: 145, voiceOffset: 0 },
  joe: { pitch: 1.0, rate: 1.03, baseHz: 210, voiceOffset: 1 },
  darrin: { pitch: 0.88, rate: 0.99, baseHz: 175, voiceOffset: 2 },
  kreekcraft: { pitch: 1.24, rate: 1.14, baseHz: 260, voiceOffset: 3 },
  oalgo: { pitch: 1.12, rate: 1.08, baseHz: 235, voiceOffset: 4 },
  rescue: { pitch: 0.94, rate: 1.02, baseHz: 195, voiceOffset: 5 },
  player: { pitch: 1.04, rate: 1.05, baseHz: 220, voiceOffset: 1 },
  system: { pitch: 0.95, rate: 1.06, baseHz: 320, voiceOffset: 0 },
  nordics: { pitch: 0.35, rate: 0.78, baseHz: 86, voiceOffset: 0 },
};

interface BgmTrackConfig {
  label: string;
  bpm: number;
  baseVol: number;
  chords: number[][]; // 4 bars x 3-4 chord MIDI notes
  bassPattern: number[]; // 16-step semitone offsets relative to chord root (99 = rest)
  leadPattern: number[]; // 16-step MIDI note offsets relative to chord root (99 = rest)
  kickSteps: number[];
  snareSteps: number[];
  hatSteps: number[];
  padWave: OscillatorType;
  bassWave: OscillatorType;
  leadWave: OscillatorType;
  cutoffHz: number;
  padFilterHz: number;
  droneOnly?: boolean;
}

const BGM_TRACKS: Record<BgmTrackId, BgmTrackConfig> = {
  title: {
    label: 'Orbital Briefing',
    bpm: 88,
    baseVol: 0.28,
    // Cm9 -> Abmaj7 -> Fm9 -> Gsus4
    chords: [
      [48, 55, 58, 62],
      [44, 51, 55, 60],
      [41, 48, 51, 55],
      [43, 48, 53, 55],
    ],
    bassPattern: [0, 99, 99, 99, 7, 99, 99, 99, 0, 99, 99, 99, 12, 99, 7, 99],
    leadPattern: [12, 99, 15, 99, 19, 99, 14, 99, 12, 99, 15, 99, 19, 99, 22, 99],
    kickSteps: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    hatSteps: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    padWave: 'triangle',
    bassWave: 'sine',
    leadWave: 'sine',
    cutoffHz: 1100,
    padFilterHz: 950,
  },
  launch_story: {
    label: 'Jovian Liftoff',
    bpm: 112,
    baseVol: 0.27,
    // Cm -> Ab -> Eb -> Bb
    chords: [
      [48, 55, 60, 63],
      [44, 51, 56, 60],
      [51, 58, 63, 67],
      [46, 53, 58, 62],
    ],
    bassPattern: [0, 99, 0, 99, 7, 99, 0, 99, 0, 99, 0, 99, 12, 99, 7, 99],
    leadPattern: [12, 99, 99, 15, 19, 99, 17, 99, 15, 99, 14, 99, 12, 99, 7, 99],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'triangle',
    leadWave: 'triangle',
    cutoffHz: 1500,
    padFilterHz: 1200,
  },
  tasks: {
    label: 'Zero-G Engineering',
    bpm: 96,
    baseVol: 0.25,
    // Dm9 -> Bbmaj7 -> Gm7 -> A7sus4
    chords: [
      [50, 57, 60, 64],
      [46, 53, 57, 62],
      [43, 50, 53, 58],
      [45, 50, 55, 57],
    ],
    bassPattern: [0, 99, 99, 99, 99, 99, 7, 99, 0, 99, 99, 99, 12, 99, 99, 99],
    leadPattern: [12, 99, 14, 99, 19, 99, 15, 99, 14, 99, 12, 99, 19, 99, 17, 99],
    kickSteps: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    padWave: 'triangle',
    bassWave: 'sine',
    leadWave: 'sine',
    cutoffHz: 1200,
    padFilterHz: 1050,
  },
  europa_combat: {
    label: 'Cryo-Perimeter Defense',
    bpm: 130,
    baseVol: 0.29,
    // Em -> C -> D -> Bm
    chords: [
      [40, 47, 52, 55],
      [36, 43, 48, 52],
      [38, 45, 50, 54],
      [35, 42, 47, 50],
    ],
    bassPattern: [0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 10, 12, 7, 5],
    leadPattern: [12, 99, 15, 99, 19, 99, 15, 14, 12, 99, 19, 99, 24, 99, 19, 17],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'sawtooth',
    leadWave: 'square',
    cutoffHz: 1750,
    padFilterHz: 1150,
  },
  mars_combat: {
    label: 'Red Planet Siege',
    bpm: 134,
    baseVol: 0.3,
    // Dm -> Eb -> Gm -> A (Martian Phrygian tension)
    chords: [
      [38, 45, 50, 53],
      [39, 46, 51, 55],
      [43, 50, 55, 58],
      [45, 52, 57, 61],
    ],
    bassPattern: [0, 0, 12, 0, 7, 0, 12, 0, 0, 0, 12, 7, 13, 12, 7, 1],
    leadPattern: [12, 99, 13, 12, 19, 99, 17, 15, 13, 99, 12, 99, 19, 20, 19, 15],
    kickSteps: [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'square',
    leadWave: 'sawtooth',
    cutoffHz: 1900,
    padFilterHz: 1200,
  },
  space_combat: {
    label: 'Orbital Dogfight',
    bpm: 138,
    baseVol: 0.3,
    // Am -> Fmaj7 -> G -> Em7 (cosmic synthwave dogfight)
    chords: [
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [43, 50, 55, 59],
      [40, 47, 52, 55],
    ],
    bassPattern: [0, 12, 0, 12, 0, 12, 7, 12, 0, 12, 0, 12, 10, 12, 7, 12],
    leadPattern: [12, 99, 15, 19, 24, 99, 19, 15, 12, 99, 14, 17, 21, 99, 19, 17],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'sawtooth',
    leadWave: 'triangle',
    cutoffHz: 2150,
    padFilterHz: 1400,
  },
  boss: {
    label: 'Kei Overlord Assault',
    bpm: 142,
    baseVol: 0.31,
    // F#m -> G -> A -> C#
    chords: [
      [42, 49, 54, 57],
      [43, 50, 55, 59],
      [45, 52, 57, 61],
      [37, 44, 49, 53],
    ],
    bassPattern: [0, 12, 0, 12, 0, 12, 7, 12, 0, 12, 0, 12, 10, 12, 7, 12],
    leadPattern: [12, 15, 19, 24, 19, 15, 12, 19, 12, 16, 19, 24, 23, 19, 16, 14],
    kickSteps: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'sawtooth',
    leadWave: 'sawtooth',
    cutoffHz: 2300,
    padFilterHz: 1450,
  },
  ch2_title: {
    label: 'Chapter 2 Prelude',
    bpm: 72,
    baseVol: 0.3,
    chords: [
      [38, 45, 50, 57],
      [38, 45, 50, 57],
      [38, 45, 50, 57],
      [38, 45, 50, 57],
    ],
    bassPattern: [0, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99],
    leadPattern: [99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99],
    kickSteps: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    hatSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    padWave: 'sawtooth',
    bassWave: 'sine',
    leadWave: 'sine',
    cutoffHz: 750,
    padFilterHz: 680,
    droneOnly: true,
  },
  ch4_future: {
    label: 'Neo-Earth 2145 Skyline',
    bpm: 116,
    baseVol: 0.28,
    // Cmaj9 -> Amin9 -> Fmaj7 -> G6
    chords: [
      [48, 55, 60, 62],
      [45, 52, 57, 59],
      [41, 48, 53, 57],
      [43, 50, 55, 59],
    ],
    bassPattern: [0, 99, 12, 99, 7, 99, 0, 99, 0, 99, 12, 99, 7, 10, 12, 99],
    leadPattern: [12, 99, 16, 19, 24, 99, 19, 99, 16, 14, 12, 99, 19, 99, 21, 99],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1],
    padWave: 'triangle',
    bassWave: 'triangle',
    leadWave: 'sine',
    cutoffHz: 1800,
    padFilterHz: 1450,
  },
  ch4_andromeda: {
    label: 'Andromeda Ice & Flora',
    bpm: 128,
    baseVol: 0.29,
    // Em9 -> Cmaj7 -> Am9 -> B7
    chords: [
      [40, 47, 52, 54],
      [36, 43, 48, 52],
      [45, 52, 57, 59],
      [47, 54, 59, 63],
    ],
    bassPattern: [0, 0, 12, 0, 7, 0, 12, 0, 0, 0, 12, 7, 10, 12, 7, 5],
    leadPattern: [12, 99, 15, 19, 22, 99, 19, 15, 14, 99, 17, 21, 24, 99, 19, 17],
    kickSteps: [1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'triangle',
    leadWave: 'triangle',
    cutoffHz: 1950,
    padFilterHz: 1350,
  },
  ch4_station: {
    label: 'Orbital Bio-Lab',
    bpm: 100,
    baseVol: 0.26,
    // Fmaj7 -> G6 -> Em7 -> Am9
    chords: [
      [41, 48, 53, 57],
      [43, 50, 55, 59],
      [40, 47, 52, 55],
      [45, 52, 57, 59],
    ],
    bassPattern: [0, 99, 99, 99, 7, 99, 12, 99, 0, 99, 99, 99, 7, 99, 12, 99],
    leadPattern: [12, 99, 16, 19, 24, 99, 21, 99, 19, 99, 16, 14, 12, 99, 19, 99],
    kickSteps: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0],
    padWave: 'triangle',
    bassWave: 'sine',
    leadWave: 'sine',
    cutoffHz: 1550,
    padFilterHz: 1250,
  },
  ch5_lab: {
    label: 'Giant Weapons Forge · 74 Hours',
    bpm: 122,
    baseVol: 0.28,
    // Dm9 -> Bbmaj7 -> Gm9 -> A7sus4
    chords: [
      [38, 45, 50, 53],
      [34, 41, 46, 50],
      [43, 50, 55, 58],
      [45, 50, 55, 57],
    ],
    bassPattern: [0, 12, 0, 99, 7, 12, 0, 99, 0, 12, 0, 99, 10, 12, 7, 99],
    leadPattern: [12, 99, 15, 19, 22, 99, 19, 15, 14, 99, 19, 24, 21, 99, 19, 17],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'triangle',
    leadWave: 'triangle',
    cutoffHz: 1850,
    padFilterHz: 1300,
  },
  ch5_hq: {
    label: 'Earth HQ · 40 Hours Remaining',
    bpm: 116,
    baseVol: 0.28,
    // Em9 -> Cmaj7 -> Am9 -> B7sus4
    chords: [
      [40, 47, 52, 55],
      [36, 43, 48, 52],
      [33, 40, 45, 48],
      [35, 42, 47, 51],
    ],
    bassPattern: [0, 12, 0, 99, 7, 12, 0, 99, 0, 12, 0, 99, 11, 12, 7, 99],
    leadPattern: [12, 99, 15, 19, 24, 99, 19, 15, 14, 99, 19, 23, 24, 99, 19, 16],
    kickSteps: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'triangle',
    leadWave: 'triangle',
    cutoffHz: 1920,
    padFilterHz: 1350,
  },
  ch5_final: {
    label: 'Earth Final Stand · Armada Defense',
    bpm: 146,
    baseVol: 0.31,
    // Em -> C -> D -> Bm / B7 (high-stakes heroic battle for Earth)
    chords: [
      [40, 47, 52, 55],
      [36, 43, 48, 52],
      [38, 45, 50, 54],
      [35, 42, 47, 51],
    ],
    bassPattern: [0, 12, 0, 12, 7, 12, 0, 12, 0, 12, 7, 12, 10, 12, 7, 5],
    leadPattern: [12, 99, 15, 19, 24, 99, 23, 19, 14, 99, 19, 22, 24, 99, 19, 17],
    kickSteps: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'sawtooth',
    leadWave: 'triangle',
    cutoffHz: 2250,
    padFilterHz: 1480,
  },
  ch6_mothership: {
    label: 'Mothership Warp Transit',
    bpm: 112,
    baseVol: 0.28,
    // C#m9 -> Amaj7 -> F#m9 -> G#7sus4
    chords: [
      [37, 44, 49, 52],
      [33, 40, 44, 49],
      [42, 49, 54, 57],
      [44, 49, 54, 56],
    ],
    bassPattern: [0, 12, 0, 99, 7, 12, 0, 99, 0, 12, 0, 99, 10, 12, 7, 99],
    leadPattern: [12, 99, 15, 19, 24, 99, 19, 15, 12, 99, 14, 19, 22, 99, 19, 16],
    kickSteps: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'triangle',
    leadWave: 'sine',
    cutoffHz: 1760,
    padFilterHz: 1220,
  },
  ch6_bunker: {
    label: 'The Bunker Mission · AARON',
    bpm: 138,
    baseVol: 0.31,
    // C#m -> Bb -> F#m -> G#7 (dark neon stealth-industrial bunker siege)
    chords: [
      [37, 44, 49, 52],
      [34, 41, 46, 49],
      [42, 49, 54, 57],
      [44, 51, 56, 60],
    ],
    bassPattern: [0, 0, 12, 0, 7, 0, 12, 0, 0, 0, 12, 7, 11, 12, 7, 5],
    leadPattern: [12, 99, 15, 19, 22, 99, 19, 15, 12, 99, 16, 20, 24, 99, 19, 17],
    kickSteps: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'square',
    leadWave: 'sawtooth',
    cutoffHz: 2180,
    padFilterHz: 1340,
  },
  ch7_city: {
    label: 'Evening City Broadcast',
    bpm: 102,
    baseVol: 0.25,
    chords: [
      [48, 55, 60, 64],
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [43, 50, 55, 59],
    ],
    bassPattern: [0, 99, 12, 99, 7, 99, 0, 99, 0, 99, 12, 99, 7, 99, 10, 99],
    leadPattern: [12, 99, 16, 19, 16, 99, 14, 99, 12, 99, 15, 19, 21, 99, 19, 99],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    padWave: 'triangle',
    bassWave: 'sine',
    leadWave: 'sine',
    cutoffHz: 1450,
    padFilterHz: 1200,
  },
  ch7_horror: {
    label: 'NORDICS Analog Transmission',
    bpm: 66,
    baseVol: 0.3,
    chords: [
      [34, 41, 45, 49],
      [33, 40, 44, 48],
      [31, 38, 42, 46],
      [30, 37, 41, 45],
    ],
    bassPattern: [0, 99, 99, 99, 99, 99, 99, 99, 0, 99, 99, 99, 99, 99, 99, 99],
    leadPattern: [99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99],
    kickSteps: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    hatSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    padWave: 'sawtooth',
    bassWave: 'sawtooth',
    leadWave: 'sine',
    cutoffHz: 620,
    padFilterHz: 540,
    droneOnly: true,
  },
  ch7_hq_build: {
    label: 'Space HQ Ship Forge',
    bpm: 118,
    baseVol: 0.28,
    chords: [
      [40, 47, 52, 55],
      [36, 43, 48, 52],
      [45, 52, 57, 60],
      [47, 54, 59, 62],
    ],
    bassPattern: [0, 12, 0, 99, 7, 12, 0, 99, 0, 12, 0, 99, 10, 12, 7, 99],
    leadPattern: [12, 99, 15, 19, 24, 99, 19, 15, 14, 99, 17, 21, 24, 99, 19, 17],
    kickSteps: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    padWave: 'triangle',
    bassWave: 'triangle',
    leadWave: 'triangle',
    cutoffHz: 1840,
    padFilterHz: 1280,
  },
  ufo_combat: {
    label: 'Greys Orbital Ambush',
    bpm: 140,
    baseVol: 0.3,
    // C#m -> A -> F#m -> G#7
    chords: [
      [37, 44, 49, 52],
      [33, 40, 45, 49],
      [42, 49, 54, 57],
      [44, 51, 56, 60],
    ],
    bassPattern: [0, 12, 0, 12, 7, 12, 10, 12, 0, 12, 0, 12, 11, 12, 7, 12],
    leadPattern: [12, 15, 19, 24, 22, 19, 15, 19, 12, 16, 19, 23, 24, 20, 19, 16],
    kickSteps: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1],
    hatSteps: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    padWave: 'sawtooth',
    bassWave: 'square',
    leadWave: 'sawtooth',
    cutoffHz: 2450,
    padFilterHz: 1500,
  },
  ch5_teaser: {
    label: 'Chapter V: Earth Invasion',
    bpm: 84,
    baseVol: 0.31,
    // Dm -> Bbm -> Gm -> A7
    chords: [
      [38, 45, 50, 53],
      [34, 41, 46, 49],
      [43, 50, 55, 58],
      [33, 40, 45, 49],
    ],
    bassPattern: [0, 99, 0, 99, 12, 99, 7, 99, 0, 99, 0, 99, 10, 99, 7, 99],
    leadPattern: [12, 99, 15, 99, 17, 99, 19, 99, 18, 99, 15, 99, 13, 99, 12, 99],
    kickSteps: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    padWave: 'sawtooth',
    bassWave: 'sawtooth',
    leadWave: 'triangle',
    cutoffHz: 1350,
    padFilterHz: 1050,
  },
  victory: {
    label: 'Homeward Horizon',
    bpm: 104,
    baseVol: 0.28,
    // C -> Fmaj7 -> G -> Am
    chords: [
      [48, 55, 60, 64],
      [41, 48, 53, 60],
      [43, 50, 55, 59],
      [45, 52, 57, 60],
    ],
    bassPattern: [0, 99, 99, 99, 7, 99, 12, 99, 0, 99, 99, 99, 7, 99, 12, 99],
    leadPattern: [12, 99, 16, 19, 24, 99, 19, 99, 16, 99, 19, 99, 24, 99, 26, 99],
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSteps: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    padWave: 'triangle',
    bassWave: 'triangle',
    leadWave: 'triangle',
    cutoffHz: 1850,
    padFilterHz: 1650,
  },
  gameover: {
    label: 'Signal Lost',
    bpm: 68,
    baseVol: 0.25,
    // Am -> F -> Dm -> E
    chords: [
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [38, 45, 50, 53],
      [40, 47, 52, 56],
    ],
    bassPattern: [0, 99, 99, 99, 99, 99, 99, 99, 7, 99, 99, 99, 99, 99, 99, 99],
    leadPattern: [12, 99, 99, 99, 15, 99, 99, 99, 14, 99, 99, 99, 12, 99, 99, 99],
    kickSteps: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    snareSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    hatSteps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    padWave: 'sine',
    bassWave: 'sine',
    leadWave: 'sine',
    cutoffHz: 850,
    padFilterHz: 650,
  },
};

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private rumbleSource: AudioBufferSourceNode | null = null;
  private rumbleGain: GainNode | null = null;
  private muted = false;
  private bgmEnabled = true;
  private voiceEnabled = true;

  // BGM Lookahead Sequencer state
  private desiredBgmTrack: BgmTrackId = 'title';
  private activeBgmTrack: BgmTrackId | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmBar = 0;
  private bgmNextNoteTime = 0;
  private bgmDuckUntil = 0;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.45;
      this.masterGain.connect(this.ctx.destination);

      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 3400;
      this.bgmFilter.Q.value = 0.6;

      this.bgmBus = this.ctx.createGain();
      this.bgmBus.gain.value = this.getTargetBgmGain();
      this.bgmFilter.connect(this.bgmBus);
      this.bgmBus.connect(this.masterGain);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    this.ensureBgmRunning();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.stopVoice();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, this.ctx.currentTime, 0.04);
    }
    if (this.bgmBus && this.ctx) {
      this.bgmBus.gain.setTargetAtTime(this.getTargetBgmGain(), this.ctx.currentTime, 0.08);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (this.bgmBus && this.ctx) {
      this.bgmBus.gain.setTargetAtTime(this.getTargetBgmGain(), this.ctx.currentTime, 0.12);
    }
    if (enabled) {
      this.ensureBgmRunning();
    }
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public getBgmTrackLabel(): string {
    return BGM_TRACKS[this.desiredBgmTrack].label;
  }

  public setBgmTrack(track: BgmTrackId): void {
    if (this.desiredBgmTrack === track && this.activeBgmTrack === track) return;
    this.desiredBgmTrack = track;
    if (!this.ctx || !this.bgmBus) return;

    if (this.activeBgmTrack !== track) {
      this.activeBgmTrack = track;
      this.bgmStep = 0;
      this.bgmBar = 0;
      this.bgmNextNoteTime = Math.max(this.ctx.currentTime + 0.05, this.bgmNextNoteTime);
      this.bgmBus.gain.setTargetAtTime(this.getTargetBgmGain(), this.ctx.currentTime, 0.18);
    }
    this.ensureBgmRunning();
  }

  private getTargetBgmGain(): number {
    if (this.muted || !this.bgmEnabled) return 0.0001;
    const cfg = BGM_TRACKS[this.desiredBgmTrack];
    const duckFactor = this.ctx && this.ctx.currentTime < this.bgmDuckUntil ? 0.42 : 1.0;
    return cfg.baseVol * duckFactor;
  }

  private ensureBgmRunning(): void {
    if (!this.ctx || !this.bgmBus || this.bgmTimer !== null) return;
    this.activeBgmTrack = this.desiredBgmTrack;
    this.bgmNextNoteTime = this.ctx.currentTime + 0.06;
    this.bgmTimer = window.setInterval(() => {
      this.scheduleBgmSteps();
    }, 45);
  }

  private scheduleBgmSteps(): void {
    if (!this.ctx || !this.bgmBus || !this.bgmFilter) return;
    if (this.ctx.state !== 'running') return;

    // Update ducking release smoothly
    this.bgmBus.gain.setTargetAtTime(this.getTargetBgmGain(), this.ctx.currentTime, 0.14);

    if (this.muted || !this.bgmEnabled) {
      // Keep playhead roughly synced in case user unmutes
      while (this.bgmNextNoteTime < this.ctx.currentTime + 0.14) {
        const cfg = BGM_TRACKS[this.desiredBgmTrack];
        const sixteenth = 60 / cfg.bpm / 4;
        this.bgmNextNoteTime += sixteenth;
        this.bgmStep = (this.bgmStep + 1) % 16;
        if (this.bgmStep === 0) this.bgmBar = (this.bgmBar + 1) % cfg.chords.length;
      }
      return;
    }

    const trackId = this.desiredBgmTrack;
    const cfg = BGM_TRACKS[trackId];
    const sixteenth = 60 / cfg.bpm / 4;

    if (this.bgmNextNoteTime < this.ctx.currentTime - 0.35) {
      this.bgmNextNoteTime = this.ctx.currentTime + 0.04;
    }

    while (this.bgmNextNoteTime < this.ctx.currentTime + 0.16) {
      this.triggerBgmStep(cfg, this.bgmBar, this.bgmStep, this.bgmNextNoteTime, sixteenth);
      this.bgmNextNoteTime += sixteenth;
      this.bgmStep = (this.bgmStep + 1) % 16;
      if (this.bgmStep === 0) {
        this.bgmBar = (this.bgmBar + 1) % cfg.chords.length;
      }
    }
  }

  private triggerBgmStep(
    cfg: BgmTrackConfig,
    bar: number,
    step: number,
    time: number,
    sixteenth: number,
  ): void {
    if (!this.ctx || !this.bgmFilter) return;
    const chord = cfg.chords[bar % cfg.chords.length];
    const rootMidi = chord[0];
    const barDur = sixteenth * 16;

    // 1. Warm Chord Pad on beat 1 (step 0)
    if (step === 0) {
      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(cfg.padFilterHz * 0.65, time);
      padFilter.frequency.linearRampToValueAtTime(cfg.padFilterHz, time + barDur * 0.45);
      padFilter.frequency.linearRampToValueAtTime(cfg.padFilterHz * 0.75, time + barDur);

      const padGain = this.ctx.createGain();
      const padPeak = cfg.droneOnly ? 0.14 : 0.085;
      padGain.gain.setValueAtTime(0.0001, time);
      padGain.gain.linearRampToValueAtTime(padPeak, time + Math.min(0.45, barDur * 0.25));
      padGain.gain.setValueAtTime(padPeak * 0.85, time + barDur * 0.72);
      padGain.gain.exponentialRampToValueAtTime(0.0008, time + barDur + 0.08);

      padFilter.connect(padGain);
      padGain.connect(this.bgmFilter);

      chord.forEach((midi, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = cfg.padWave;
        osc.frequency.setValueAtTime(midiToHz(midi + 12), time);
        osc.detune.setValueAtTime((idx % 2 === 0 ? -1 : 1) * 6, time);
        osc.connect(padFilter);
        osc.start(time);
        osc.stop(time + barDur + 0.12);
      });
    }

    // 2. Bassline
    const bassOffset = cfg.bassPattern[step];
    if (bassOffset !== 99) {
      const freq = midiToHz(rootMidi + bassOffset - 12);
      const dur = cfg.droneOnly ? barDur * 0.9 : sixteenth * 1.45;
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = cfg.bassWave;
      osc.frequency.setValueAtTime(freq, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(cfg.cutoffHz * 0.6, time);
      filt.frequency.exponentialRampToValueAtTime(Math.max(180, cfg.cutoffHz * 0.22), time + dur);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(cfg.droneOnly ? 0.26 : 0.2, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.bgmFilter);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    }

    // 3. Lead / Arpeggio
    const leadOffset = cfg.leadPattern[step];
    if (leadOffset !== 99) {
      const freq = midiToHz(rootMidi + leadOffset);
      const dur = sixteenth * 1.75;
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = cfg.leadWave;
      osc.frequency.setValueAtTime(freq, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(cfg.cutoffHz * 1.4, time);
      filt.frequency.exponentialRampToValueAtTime(cfg.cutoffHz * 0.55, time + dur);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.11, time + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.bgmFilter);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    }

    // 4. Kick Drum
    if (cfg.kickSteps[step]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(cfg.droneOnly ? 82 : 125, time);
      osc.frequency.exponentialRampToValueAtTime(36, time + 0.14);
      gain.gain.setValueAtTime(cfg.droneOnly ? 0.34 : 0.28, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
      osc.connect(gain);
      gain.connect(this.bgmFilter);
      osc.start(time);
      osc.stop(time + 0.2);
    }

    // 5. Snare
    if (cfg.snareSteps[step] && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1650, time);
      filt.Q.value = 0.7;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.11, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(this.bgmFilter);
      src.start(time);
      src.stop(time + 0.12);
    }

    // 6. Hi-Hat
    if (cfg.hatSteps[step] && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.setValueAtTime(5200, time);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(step % 2 === 0 ? 0.048 : 0.028, time);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.045);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(this.bgmFilter);
      src.start(time);
      src.stop(time + 0.055);
    }
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!enabled) this.stopVoice();
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  public stopVoice(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis cancellation errors
      }
    }
  }

  public speakCharacterLine(
    speaker: SquadMemberId | 'player' | 'system' | 'rescue' | 'nordics',
    text: string,
    interrupt = true,
  ): void {
    if (this.muted || !this.voiceEnabled) return;
    const clean = text.replace(/["*]/g, '').trim();
    if (!clean) return;

    if (this.ctx) {
      this.bgmDuckUntil = Math.max(this.bgmDuckUntil, this.ctx.currentTime + 2.6);
      if (this.bgmBus) {
        this.bgmBus.gain.setTargetAtTime(this.getTargetBgmGain(), this.ctx.currentTime, 0.08);
      }
    }

    const profile = CHARACTER_VOICES[speaker] ?? CHARACTER_VOICES.joe;
    this.playRadioChirp();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        if (interrupt) {
          window.speechSynthesis.cancel();
        }
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.pitch = profile.pitch;
        utterance.rate = profile.rate;
        utterance.volume = 0.92;

        const allVoices = window.speechSynthesis.getVoices();
        const enVoices = allVoices.filter((v) => v.lang.toLowerCase().startsWith('en'));
        const pool = enVoices.length > 0 ? enVoices : allVoices;
        if (pool.length > 0) {
          utterance.voice = pool[profile.voiceOffset % pool.length];
        }
        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        // Fall through to synthesized radio cadence
      }
    }

    this.playRadioCadence(profile.baseHz);
  }

  private playRadioCadence(baseHz: number): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [baseHz, baseHz * 1.18, baseHz * 0.94, baseHz * 1.1];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.055, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.048);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.052);
    });
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.8;
    }
    return buffer;
  }

  public startRocketRumble(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.rumbleSource) return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 3.0);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.55, now + 2.0);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);

    this.rumbleSource = src;
    this.rumbleGain = gain;
  }

  public setRocketRumbleLevel(level: number): void {
    if (!this.ctx || !this.rumbleGain) return;
    this.rumbleGain.gain.setTargetAtTime(Math.max(0.001, level * 0.55), this.ctx.currentTime, 0.15);
  }

  public stopRocketRumble(): void {
    if (!this.ctx || !this.rumbleSource || !this.rumbleGain) return;
    const now = this.ctx.currentTime;
    try {
      this.rumbleGain.gain.setTargetAtTime(0.0001, now, 0.25);
      const src = this.rumbleSource;
      window.setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore already stopped
        }
      }, 650);
    } catch {
      // ignore
    }
    this.rumbleSource = null;
    this.rumbleGain = null;
  }

  public playRadioChirp(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.setValueAtTime(1560, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playShot(weapon: WeaponId, style?: string): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (weapon === 'melee') {
      // Crisp Valorant-style punch/whoosh impact
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.13);
      this.playNoiseBurst(0.08, 1100, 0.2);
      return;
    }

    if (style === 'deagle') {
      // Heavy booming .50 AE Desert Eagle crack
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.21);
      this.playNoiseBurst(0.14, 2600, 0.28);
      return;
    }

    if (style === 'pistol') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
      this.playNoiseBurst(0.05, 2900, 0.14);
      return;
    }

    if (style === 'smg') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(135, now + 0.065);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
      this.playNoiseBurst(0.045, 2500, 0.12);
      return;
    }

    if (weapon === 'rifle') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.11);
      this.playNoiseBurst(0.06, 2200, 0.14);
    } else if (weapon === 'shotgun') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.26);
      this.playNoiseBurst(0.22, 1300, 0.34);
    } else {
      // Railgun / Sniper
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(1250, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.32);
      osc2.frequency.setValueAtTime(310, now);
      osc2.frequency.exponentialRampToValueAtTime(55, now + 0.35);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.37);
      osc2.stop(now + 0.37);
      this.playNoiseBurst(0.16, 3200, 0.18);
    }
  }

  public playPurchase(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const freqs = [587.33, 880, 1174.66];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playInspect(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.08);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private playNoiseBurst(duration: number, cutoffHz: number, volume: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoffHz, now);
    filter.Q.value = 0.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playReload(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.setValueAtTime(720, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playHitMarker(kill: boolean): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(kill ? 1480 : 980, now);
    osc.frequency.exponentialRampToValueAtTime(kill ? 1860 : 620, now + 0.07);
    gain.gain.setValueAtTime(kill ? 0.18 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playKeiExplosion(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.28);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.31);
    this.playNoiseBurst(0.24, 650, 0.24);
  }

  public playKeiSpawn(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(520, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.55);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  public playPlayerHurt(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playPickup(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.setValueAtTime(780, now + 0.06);
    osc.frequency.setValueAtTime(1040, now + 0.12);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playHeal(kind: 'medkit' | 'shield_cell' | 'stim'): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    if (kind === 'shield_cell') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(1080, now + 0.28);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.36);
      return;
    }

    const notes = kind === 'medkit' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880, 1174.66];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.13, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
    if (kind === 'medkit') {
      this.playNoiseBurst(0.16, 2600, 0.07);
    }
  }

  public playTaskTick(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.05);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playTaskComplete(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880, now + 0.08);
    osc.frequency.setValueAtTime(1174.66, now + 0.16);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  public playWarpJump(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.85);
    osc2.frequency.setValueAtTime(220, now);
    osc2.frequency.exponentialRampToValueAtTime(60, now + 1.15);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.25);
    osc2.stop(now + 1.25);
    this.playNoiseBurst(0.75, 2200, 0.22);
  }

  public playSampleCollected(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [659.25, 880, 1318.5].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.16, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.25);
    });
  }

  public playUfoSiren(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(7.5, now);
    lfoGain.gain.setValueAtTime(190, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(gain);
    gain.connect(this.masterGain);
    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.98);
    osc.stop(now + 0.98);
  }

  public playInvasionHorn(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [55, 58.27, 110].forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 2.2);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 2.2);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.35);
    });
  }

  public playNeptuneExplosion(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 1.85);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.95);
    this.playNoiseBurst(1.15, 760, 0.28);
  }

  public playSpyUfoCloak(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.65);
    osc2.frequency.setValueAtTime(630, now);
    osc2.frequency.exponentialRampToValueAtTime(290, now + 0.85);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.92);
    osc2.stop(now + 0.92);
  }

  public playPunchImpact(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
    this.playNoiseBurst(0.11, 520, 0.24);
  }

  public playDabClap(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Crisp dap/fist-bump + upbeat synth chord
    this.playNoiseBurst(0.08, 1850, 0.22);
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      gain.gain.setValueAtTime(0.12, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.36);
    });
  }

  public playCountdownTick(countNum: number): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = countNum <= 3 ? 'sawtooth' : 'triangle';
    const freq = countNum <= 3 ? 880 - (3 - countNum) * 60 : 560;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.14);
    gain.gain.setValueAtTime(countNum <= 3 ? 0.22 : 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playLaserChargePulse(progress: number): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const f = 220 + progress * 980;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + 0.22);
    gain.gain.setValueAtTime(0.09 + progress * 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playPlanetaryLaserBoom(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Deep planetary beam discharge + harmonic hyper-laser screech + shatter boom
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(195, now);
    subOsc.frequency.exponentialRampToValueAtTime(32, now + 2.2);
    subGain.gain.setValueAtTime(0.32, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.25);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 2.3);

    const beamOsc = this.ctx.createOscillator();
    const beamGain = this.ctx.createGain();
    beamOsc.type = 'triangle';
    beamOsc.frequency.setValueAtTime(1320, now);
    beamOsc.frequency.exponentialRampToValueAtTime(310, now + 1.45);
    beamGain.gain.setValueAtTime(0.24, now);
    beamGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    beamOsc.connect(beamGain);
    beamGain.connect(this.masterGain);
    beamOsc.start(now);
    beamOsc.stop(now + 1.55);

    this.playNoiseBurst(1.35, 920, 0.3);
  }

  public playDoorSlide(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.linearRampToValueAtTime(56, now + 0.9);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.0);
    this.playNoiseBurst(0.85, 380, 0.16);
  }

  public playCablePlug(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.22);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
    this.playNoiseBurst(0.08, 2800, 0.14);
  }

  public playComputerHackSuccess(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.25);
    });
  }

  public playTvFlickerStatic(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    this.playNoiseBurst(0.28, 3200, 0.26);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(60, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.14);
    osc.frequency.linearRampToValueAtTime(55, now + 0.28);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playAnalogHorrorDrone(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [55, 58.2, 110.5].forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.94, now + 1.8);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.9);
    });
  }

  public playTelescopeShatter(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.95);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.05);
    this.playNoiseBurst(0.75, 1900, 0.28);
  }

  public playStampApprove(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    this.playNoiseBurst(0.07, 900, 0.22);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playGravityHum(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.4);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playWaterFlow(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    this.playNoiseBurst(0.35, 1400, 0.16);
  }

  public dispose(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.stopVoice();
    this.stopRocketRumble();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
