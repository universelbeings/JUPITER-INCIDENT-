import type { WeaponId } from './types';

export const COINS_PER_KILL = 13;

export type ShopGunCategory = 'pistol' | 'smg' | 'rifle' | 'shotgun' | 'sniper' | 'heavy';
export type WeaponModelStyle = 'deagle' | 'pistol' | 'smg' | 'rifle' | 'shotgun' | 'sniper' | 'heavy';

export interface ShopGunItem {
  id: string;
  name: string;
  category: ShopGunCategory;
  slot: Exclude<WeaponId, 'melee'>;
  modelStyle: WeaponModelStyle;
  price: number; // Always >= 200 for shop guns
  damage: number;
  fireRate: number;
  magSize: number;
  maxReserve: number;
  reloadTime: number;
  pellets: number;
  spread: number;
  range: number;
  tracerColor: number;
  bodyColor: number;
  trimColor: number;
  accentHex: string;
  description: string;
}

export interface ShopArmorItem {
  id: string;
  name: string;
  price: number;
  bonusHealth: number;
  bonusShield: number;
  damageReduction: number; // 0..0.32
  accentHex: string;
  description: string;
}

export interface ShopSkinItem {
  id: string;
  name: string;
  price: number;
  suitColor: number;
  gauntletColor: number;
  visorColor: number;
  accentHex: string;
  metalness: number;
  description: string;
}

export const STARTER_SLOT_GUNS: Record<Exclude<WeaponId, 'melee'>, ShopGunItem> = {
  rifle: {
    id: 'starter_rifle',
    name: 'MK-11 Pulse Rifle',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    price: 0,
    damage: 24,
    fireRate: 0.115,
    magSize: 32,
    maxReserve: 256,
    reloadTime: 1.35,
    pellets: 1,
    spread: 0.014,
    range: 140,
    tracerColor: 0x38bdf8,
    bodyColor: 0x1e293b,
    trimColor: 0x475569,
    accentHex: '#38BDF8',
    description: 'Standard-issue NASA Europa assault rifle.',
  },
  shotgun: {
    id: 'starter_shotgun',
    name: 'Europa Breacher',
    category: 'shotgun',
    slot: 'shotgun',
    modelStyle: 'shotgun',
    price: 0,
    damage: 19,
    fireRate: 0.72,
    magSize: 8,
    maxReserve: 64,
    reloadTime: 1.75,
    pellets: 7,
    spread: 0.075,
    range: 52,
    tracerColor: 0x7dd3fc,
    bodyColor: 0x1e293b,
    trimColor: 0x475569,
    accentHex: '#7DD3FC',
    description: 'Standard-issue pump cryo scattergun.',
  },
  railgun: {
    id: 'starter_railgun',
    name: 'Jovian Rail Cannon',
    category: 'sniper',
    slot: 'railgun',
    modelStyle: 'sniper',
    price: 0,
    damage: 120,
    fireRate: 1.05,
    magSize: 5,
    maxReserve: 35,
    reloadTime: 2.0,
    pellets: 1,
    spread: 0.002,
    range: 200,
    tracerColor: 0xf59e0b,
    bodyColor: 0x1e293b,
    trimColor: 0x475569,
    accentHex: '#F59E0B',
    description: 'High-velocity orbital magnetic rail sniper.',
  },
};

interface GunSeed {
  id: string;
  name: string;
  category: ShopGunCategory;
  slot: Exclude<WeaponId, 'melee'>;
  modelStyle: WeaponModelStyle;
  price: number;
  damage: number;
  fireRate: number;
  magSize: number;
  pellets?: number;
  spread: number;
  range: number;
  tracerColor: number;
  bodyColor: number;
  trimColor: number;
  accentHex: string;
  description: string;
}

const FEATURED_SEEDS: GunSeed[] = [
  // Sidearms & Desert Eagles (Slot 3 Precision / Sidearm)
  {
    id: 'desert_eagle',
    name: 'Desert Eagle .50 AE',
    category: 'pistol',
    slot: 'railgun',
    modelStyle: 'deagle',
    price: 200,
    damage: 88,
    fireRate: 0.36,
    magSize: 7,
    spread: 0.008,
    range: 130,
    tracerColor: 0xfbbf24,
    bodyColor: 0xcbd5e1,
    trimColor: 0x94a3b8,
    accentHex: '#FBBF24',
    description: 'Iconic brushed-chrome .50 Magnum handgun with devastating stopping power.',
  },
  {
    id: 'desert_eagle_gold',
    name: 'Desert Eagle Gold Prime',
    category: 'pistol',
    slot: 'railgun',
    modelStyle: 'deagle',
    price: 540,
    damage: 112,
    fireRate: 0.33,
    magSize: 9,
    spread: 0.006,
    range: 145,
    tracerColor: 0xfde047,
    bodyColor: 0xd97706,
    trimColor: 0xfef08a,
    accentHex: '#FDE047',
    description: '24K gold-plated Desert Eagle tuned for high-caliber precision shots.',
  },
  {
    id: 'desert_eagle_crimson',
    name: 'Desert Eagle Crimson Web',
    category: 'pistol',
    slot: 'railgun',
    modelStyle: 'deagle',
    price: 420,
    damage: 102,
    fireRate: 0.34,
    magSize: 8,
    spread: 0.007,
    range: 140,
    tracerColor: 0xef4444,
    bodyColor: 0x7f1d1d,
    trimColor: 0x18181b,
    accentHex: '#EF4444',
    description: 'Custom anodized scarlet Deagle with crisp heavy kick.',
  },
  {
    id: 'sheriff_revolver',
    name: 'Sheriff .44 Neo-Frontier',
    category: 'pistol',
    slot: 'railgun',
    modelStyle: 'deagle',
    price: 310,
    damage: 94,
    fireRate: 0.38,
    magSize: 6,
    spread: 0.005,
    range: 145,
    tracerColor: 0x38bdf8,
    bodyColor: 0x1e293b,
    trimColor: 0x38bdf8,
    accentHex: '#38BDF8',
    description: 'Precision revolver-framed hand cannon inspired by Neo-Frontier sharpshooters.',
  },
  {
    id: 'ghost_silenced',
    name: 'Ghost Spec-Ops 9mm',
    category: 'pistol',
    slot: 'railgun',
    modelStyle: 'pistol',
    price: 220,
    damage: 44,
    fireRate: 0.18,
    magSize: 15,
    spread: 0.008,
    range: 115,
    tracerColor: 0x34d399,
    bodyColor: 0x0f172a,
    trimColor: 0x334155,
    accentHex: '#34D399',
    description: 'Suppressed tactical pistol with crisp recoil reset.',
  },
  {
    id: 'frenzy_auto',
    name: 'Frenzy Machine Pistol',
    category: 'pistol',
    slot: 'rifle',
    modelStyle: 'pistol',
    price: 240,
    damage: 24,
    fireRate: 0.085,
    magSize: 20,
    spread: 0.022,
    range: 85,
    tracerColor: 0xa855f7,
    bodyColor: 0x2e1065,
    trimColor: 0x9333ea,
    accentHex: '#A855F7',
    description: 'Full-auto pocket SMG sidearm for aggressive rushes.',
  },

  // Rifles (Slot 1 Primary)
  {
    id: 'vandal_prime',
    name: 'Vandal Prime 7.62',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    price: 780,
    damage: 42,
    fireRate: 0.105,
    magSize: 28,
    spread: 0.008,
    range: 165,
    tracerColor: 0xfbbf24,
    bodyColor: 0xf1f5f9,
    trimColor: 0xd97706,
    accentHex: '#FBBF24',
    description: 'High-damage gold-and-ivory rifle built for sharp taps and bursts.',
  },
  {
    id: 'phantom_oni',
    name: 'Phantom Oni Cryo',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    price: 760,
    damage: 36,
    fireRate: 0.09,
    magSize: 34,
    spread: 0.009,
    range: 155,
    tracerColor: 0xf43f5e,
    bodyColor: 0x4c0519,
    trimColor: 0xf43f5e,
    accentHex: '#F43F5E',
    description: 'Suppressed rapid-fire carbine with laser-tight spray control.',
  },
  {
    id: 'ak47_reaver',
    name: 'AK-47 Reaver Dark',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    price: 520,
    damage: 39,
    fireRate: 0.11,
    magSize: 30,
    spread: 0.012,
    range: 155,
    tracerColor: 0xa855f7,
    bodyColor: 0x18181b,
    trimColor: 0x7e22ce,
    accentHex: '#A855F7',
    description: 'Obsidian battle rifle forged with violet energy veins.',
  },
  {
    id: 'm4a1_nebula',
    name: 'M4A1-S Andromeda',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    price: 490,
    damage: 34,
    fireRate: 0.095,
    magSize: 32,
    spread: 0.008,
    range: 160,
    tracerColor: 0x38bdf8,
    bodyColor: 0x0c4a6e,
    trimColor: 0x38bdf8,
    accentHex: '#38BDF8',
    description: 'Balanced galactic carbine with pinpoint accuracy.',
  },
  {
    id: 'scar_h_mars',
    name: 'SCAR-H Ares Heavy',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    price: 620,
    damage: 45,
    fireRate: 0.125,
    magSize: 24,
    spread: 0.01,
    range: 170,
    tracerColor: 0xf97316,
    bodyColor: 0x7c2d12,
    trimColor: 0xf97316,
    accentHex: '#F97316',
    description: 'Heavy desert-tan Marksman battle rifle.',
  },
  {
    id: 'bulldog_burst',
    name: 'Bulldog Spec-Pulse',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    price: 340,
    damage: 31,
    fireRate: 0.1,
    magSize: 30,
    spread: 0.013,
    range: 145,
    tracerColor: 0x22d3ee,
    bodyColor: 0x164e63,
    trimColor: 0x22d3ee,
    accentHex: '#22D3EE',
    description: 'Bullpup space rifle built for mid-range versatility.',
  },

  // SMGs (Slot 1 Primary)
  {
    id: 'spectre_ion',
    name: 'Spectre Ion SMG',
    category: 'smg',
    slot: 'rifle',
    modelStyle: 'smg',
    price: 360,
    damage: 25,
    fireRate: 0.072,
    magSize: 38,
    spread: 0.015,
    range: 110,
    tracerColor: 0x22d3ee,
    bodyColor: 0xe2e8f0,
    trimColor: 0x06b6d4,
    accentHex: '#22D3EE',
    description: 'Ultra-fast clean ceramic SMG with glowing ion chamber.',
  },
  {
    id: 'vector_kriss',
    name: 'KRISS Vector Cryo-45',
    category: 'smg',
    slot: 'rifle',
    modelStyle: 'smg',
    price: 440,
    damage: 27,
    fireRate: 0.068,
    magSize: 36,
    spread: 0.014,
    range: 105,
    tracerColor: 0x60a5fa,
    bodyColor: 0x1e3a8a,
    trimColor: 0x93c5fd,
    accentHex: '#60A5FA',
    description: 'Blistering 1,000 RPM recoil-mitigated submachine gun.',
  },
  {
    id: 'stinger_glitch',
    name: 'Stinger Glitchpop',
    category: 'smg',
    slot: 'rifle',
    modelStyle: 'smg',
    price: 290,
    damage: 22,
    fireRate: 0.064,
    magSize: 32,
    spread: 0.022,
    range: 92,
    tracerColor: 0xec4899,
    bodyColor: 0x3b0764,
    trimColor: 0xec4899,
    accentHex: '#EC4899',
    description: 'Neon cyberpunk micro-SMG that shreds close targets.',
  },
  {
    id: 'p90_orbital',
    name: 'P90 Orbital 50',
    category: 'smg',
    slot: 'rifle',
    modelStyle: 'smg',
    price: 460,
    damage: 26,
    fireRate: 0.075,
    magSize: 50,
    spread: 0.017,
    range: 115,
    tracerColor: 0x10b981,
    bodyColor: 0x064e3b,
    trimColor: 0x10b981,
    accentHex: '#10B981',
    description: '50-round high-capacity bullpup SMG.',
  },

  // Shotguns (Slot 2 Tactical)
  {
    id: 'judge_elderflame',
    name: 'Judge Elderflame Auto-12',
    category: 'shotgun',
    slot: 'shotgun',
    modelStyle: 'shotgun',
    price: 680,
    damage: 24,
    fireRate: 0.34,
    magSize: 10,
    pellets: 8,
    spread: 0.075,
    range: 56,
    tracerColor: 0xf97316,
    bodyColor: 0x450a0a,
    trimColor: 0xf97316,
    accentHex: '#F97316',
    description: 'Full-auto tactical drum shotgun for wiping swarms.',
  },
  {
    id: 'bucky_ice',
    name: 'Bucky Cryo-Pump',
    category: 'shotgun',
    slot: 'shotgun',
    modelStyle: 'shotgun',
    price: 280,
    damage: 22,
    fireRate: 0.62,
    magSize: 8,
    pellets: 8,
    spread: 0.068,
    range: 58,
    tracerColor: 0x38bdf8,
    bodyColor: 0x0f172a,
    trimColor: 0x7dd3fc,
    accentHex: '#38BDF8',
    description: 'Tight-choke cryo pump shotgun with crisp pellet punch.',
  },
  {
    id: 'spas12_titan',
    name: 'SPAS-12 Titan',
    category: 'shotgun',
    slot: 'shotgun',
    modelStyle: 'shotgun',
    price: 460,
    damage: 26,
    fireRate: 0.48,
    magSize: 8,
    pellets: 8,
    spread: 0.07,
    range: 58,
    tracerColor: 0xfbbf24,
    bodyColor: 0x334155,
    trimColor: 0xf59e0b,
    accentHex: '#FBBF24',
    description: 'Classic combat shotgun upgraded with plasma shells.',
  },

  // Snipers (Slot 3 Precision)
  {
    id: 'operator_sentinel',
    name: 'Operator Sentinel .50',
    category: 'sniper',
    slot: 'railgun',
    modelStyle: 'sniper',
    price: 1150,
    damage: 240,
    fireRate: 1.08,
    magSize: 5,
    spread: 0.001,
    range: 240,
    tracerColor: 0x38bdf8,
    bodyColor: 0xe2e8f0,
    trimColor: 0x0284c7,
    accentHex: '#38BDF8',
    description: 'Apex anti-materiel sniper rifle capable of piercing Kei hulls.',
  },
  {
    id: 'awp_dragonfire',
    name: 'AWP Dragonfire',
    category: 'sniper',
    slot: 'railgun',
    modelStyle: 'sniper',
    price: 980,
    damage: 210,
    fireRate: 1.0,
    magSize: 6,
    spread: 0.0015,
    range: 230,
    tracerColor: 0xf59e0b,
    bodyColor: 0x7c2d12,
    trimColor: 0xfbbf24,
    accentHex: '#F59E0B',
    description: 'Legendary gold-and-ember bolt sniper rifle.',
  },
  {
    id: 'marshal_scout',
    name: 'Marshal Light Scout',
    category: 'sniper',
    slot: 'railgun',
    modelStyle: 'sniper',
    price: 380,
    damage: 145,
    fireRate: 0.72,
    magSize: 7,
    spread: 0.002,
    range: 210,
    tracerColor: 0x10b981,
    bodyColor: 0x065f46,
    trimColor: 0x34d399,
    accentHex: '#10B981',
    description: 'Lightweight lever-action precision rifle with fast handling.',
  },

  // Heavy Weapons (Slot 2 / Slot 1)
  {
    id: 'odin_aether',
    name: 'Odin Aether LMG',
    category: 'heavy',
    slot: 'rifle',
    modelStyle: 'heavy',
    price: 920,
    damage: 34,
    fireRate: 0.072,
    magSize: 90,
    spread: 0.016,
    range: 160,
    tracerColor: 0xc084fc,
    bodyColor: 0x312e81,
    trimColor: 0xc084fc,
    accentHex: '#C084FC',
    description: '90-round belt-fed plasma machine gun for holding any corridor.',
  },
  {
    id: 'ares_suppression',
    name: 'Ares Rotary Suppressor',
    category: 'heavy',
    slot: 'rifle',
    modelStyle: 'heavy',
    price: 640,
    damage: 30,
    fireRate: 0.08,
    magSize: 70,
    spread: 0.018,
    range: 150,
    tracerColor: 0xf97316,
    bodyColor: 0x451a03,
    trimColor: 0xf97316,
    accentHex: '#F97316',
    description: 'High-sustained-fire LMG built for Mars Colony defense.',
  },
  {
    id: 'vulcan_cannon',
    name: 'Vulcan Multi-Flak Cannon',
    category: 'heavy',
    slot: 'shotgun',
    modelStyle: 'heavy',
    price: 1050,
    damage: 34,
    fireRate: 0.42,
    magSize: 12,
    pellets: 7,
    spread: 0.055,
    range: 75,
    tracerColor: 0x22c55e,
    bodyColor: 0x14532d,
    trimColor: 0x22c55e,
    accentHex: '#22C55E',
    description: 'Andromeda alien-tech heavy multi-beam cannon.',
  },
];

// Procedural tactical arsenal expansion so the shop offers 108 unique, named guns all >= 200 coins!
const EDITION_PREFIXES = [
  { tag: 'Apex', tierMult: 1.0, priceAdd: 0, body: 0x1e293b, trim: 0x64748b, accent: '#38BDF8', tracer: 0x38bdf8 },
  { tag: 'Cobalt', tierMult: 1.08, priceAdd: 90, body: 0x172554, trim: 0x60a5fa, accent: '#60A5FA', tracer: 0x60a5fa },
  { tag: 'Valkyrie', tierMult: 1.16, priceAdd: 180, body: 0x3b0764, trim: 0xc084fc, accent: '#C084FC', tracer: 0xc084fc },
  { tag: 'Solstice', tierMult: 1.24, priceAdd: 290, body: 0x78350f, trim: 0xfbbf24, accent: '#FBBF24', tracer: 0xfbbf24 },
  { tag: 'Phantom', tierMult: 1.32, priceAdd: 410, body: 0x090d16, trim: 0x2dd4bf, accent: '#2DD4BF', tracer: 0x2dd4bf },
  { tag: 'Radiant', tierMult: 1.42, priceAdd: 560, body: 0x4c0519, trim: 0xfb7185, accent: '#FB7185', tracer: 0xfb7185 },
];

interface PlatformTemplate {
  code: string;
  baseName: string;
  category: ShopGunCategory;
  slot: Exclude<WeaponId, 'melee'>;
  modelStyle: WeaponModelStyle;
  basePrice: number;
  baseDamage: number;
  fireRate: number;
  magSize: number;
  pellets: number;
  spread: number;
  range: number;
  desc: string;
}

const PLATFORM_TEMPLATES: PlatformTemplate[] = [
  {
    code: 'deagle_mk',
    baseName: 'Deagle Sovereign',
    category: 'pistol',
    slot: 'railgun',
    modelStyle: 'deagle',
    basePrice: 240,
    baseDamage: 86,
    fireRate: 0.35,
    magSize: 8,
    pellets: 1,
    spread: 0.007,
    range: 135,
    desc: 'Heavy-frame .50 AE sidearm engineered for one-tap dominance.',
  },
  {
    code: 'usp_tac',
    baseName: 'USP-S Eclipse',
    category: 'pistol',
    slot: 'railgun',
    modelStyle: 'pistol',
    basePrice: 210,
    baseDamage: 52,
    fireRate: 0.21,
    magSize: 14,
    pellets: 1,
    spread: 0.007,
    range: 120,
    desc: 'Precision tactical sidearm with clean recoil recovery.',
  },
  {
    code: 'glock_burst',
    baseName: 'G18 Viper',
    category: 'pistol',
    slot: 'rifle',
    modelStyle: 'pistol',
    basePrice: 205,
    baseDamage: 24,
    fireRate: 0.088,
    magSize: 22,
    pellets: 1,
    spread: 0.019,
    range: 95,
    desc: 'Rapid-fire orbital auto-pistol.',
  },
  {
    code: 'mp7_astro',
    baseName: 'MP7 Astro',
    category: 'smg',
    slot: 'rifle',
    modelStyle: 'smg',
    basePrice: 270,
    baseDamage: 25,
    fireRate: 0.072,
    magSize: 40,
    pellets: 1,
    spread: 0.015,
    range: 112,
    desc: 'Armor-piercing submachine gun for fast close-quarters sweeps.',
  },
  {
    code: 'ump_exo',
    baseName: 'UMP-45 Exo',
    category: 'smg',
    slot: 'rifle',
    modelStyle: 'smg',
    basePrice: 250,
    baseDamage: 29,
    fireRate: 0.09,
    magSize: 30,
    pellets: 1,
    spread: 0.013,
    range: 118,
    desc: 'Hard-hitting .45 ACP space SMG.',
  },
  {
    code: 'mp5_sd',
    baseName: 'MP5-SD Recon',
    category: 'smg',
    slot: 'rifle',
    modelStyle: 'smg',
    basePrice: 260,
    baseDamage: 26,
    fireRate: 0.076,
    magSize: 34,
    pellets: 1,
    spread: 0.013,
    range: 115,
    desc: 'Quiet, agile submachine gun favored by recon teams.',
  },
  {
    code: 'm416_star',
    baseName: 'HK416 Starfire',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    basePrice: 360,
    baseDamage: 35,
    fireRate: 0.095,
    magSize: 32,
    pellets: 1,
    spread: 0.009,
    range: 160,
    desc: 'Gas-piston tactical rifle with razor-sharp burst control.',
  },
  {
    code: 'famas_nova',
    baseName: 'FAMAS Nova',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    basePrice: 320,
    baseDamage: 32,
    fireRate: 0.088,
    magSize: 30,
    pellets: 1,
    spread: 0.011,
    range: 150,
    desc: 'High-cadence bullpup assault rifle.',
  },
  {
    code: 'aug_pulse',
    baseName: 'AUG-A3 Pulsar',
    category: 'rifle',
    slot: 'rifle',
    modelStyle: 'rifle',
    basePrice: 410,
    baseDamage: 38,
    fireRate: 0.105,
    magSize: 30,
    pellets: 1,
    spread: 0.008,
    range: 165,
    desc: 'Scoped tactical assault rifle for mid-to-long engagements.',
  },
  {
    code: 'aa12_breach',
    baseName: 'AA-12 Cyclone',
    category: 'shotgun',
    slot: 'shotgun',
    modelStyle: 'shotgun',
    basePrice: 390,
    baseDamage: 22,
    fireRate: 0.36,
    magSize: 12,
    pellets: 7,
    spread: 0.072,
    range: 55,
    desc: 'Automatic drum-fed shotgun built to clear Kei breaches.',
  },
  {
    code: 'benelli_m4',
    baseName: 'Benelli M4 Helios',
    category: 'shotgun',
    slot: 'shotgun',
    modelStyle: 'shotgun',
    basePrice: 330,
    baseDamage: 24,
    fireRate: 0.5,
    magSize: 8,
    pellets: 8,
    spread: 0.068,
    range: 58,
    desc: 'Semi-auto combat shotgun with tight spread.',
  },
  {
    code: 'barrett_rail',
    baseName: 'Barrett M99 Rail',
    category: 'sniper',
    slot: 'railgun',
    modelStyle: 'sniper',
    basePrice: 580,
    damage: undefined as never,
    baseDamage: 185,
    fireRate: 0.96,
    magSize: 6,
    pellets: 1,
    spread: 0.0015,
    range: 230,
    desc: 'Anti-armor rail sniper capable of punching through Overlords.',
  } as unknown as PlatformTemplate,
  {
    code: 'scar_sniper',
    baseName: 'SSR-20 Marksman',
    category: 'sniper',
    slot: 'railgun',
    modelStyle: 'sniper',
    basePrice: 480,
    baseDamage: 138,
    fireRate: 0.56,
    magSize: 10,
    pellets: 1,
    spread: 0.002,
    range: 215,
    desc: 'Semi-auto designated marksman rifle with quick follow-up shots.',
  },
  {
    code: 'm249_saw',
    baseName: 'M249 Exo-SAW',
    category: 'heavy',
    slot: 'rifle',
    modelStyle: 'heavy',
    basePrice: 520,
    baseDamage: 32,
    fireRate: 0.076,
    magSize: 80,
    pellets: 1,
    spread: 0.016,
    range: 155,
    desc: 'Belt-fed squad automatic weapon built for wave defense.',
  },
];

function buildExpandedShopGuns(): ShopGunItem[] {
  const list: ShopGunItem[] = [];

  for (const seed of FEATURED_SEEDS) {
    const pellets = seed.pellets ?? 1;
    const price = Math.max(200, seed.price);
    list.push({
      id: seed.id,
      name: seed.name,
      category: seed.category,
      slot: seed.slot,
      modelStyle: seed.modelStyle,
      price,
      damage: seed.damage,
      fireRate: seed.fireRate,
      magSize: seed.magSize,
      maxReserve: Math.max(seed.magSize * 5, seed.slot === 'shotgun' ? 64 : seed.slot === 'railgun' ? 42 : 280),
      reloadTime: seed.modelStyle === 'deagle' || seed.modelStyle === 'pistol' ? 1.05 : seed.modelStyle === 'smg' ? 1.15 : seed.slot === 'shotgun' ? 1.55 : seed.modelStyle === 'sniper' ? 1.85 : 1.3,
      pellets,
      spread: seed.spread,
      range: seed.range,
      tracerColor: seed.tracerColor,
      bodyColor: seed.bodyColor,
      trimColor: seed.trimColor,
      accentHex: seed.accentHex,
      description: seed.description,
    });
  }

  for (const tpl of PLATFORM_TEMPLATES) {
    for (let eIdx = 0; eIdx < EDITION_PREFIXES.length; eIdx++) {
      const ed = EDITION_PREFIXES[eIdx];
      const price = Math.max(200, Math.round((tpl.basePrice + ed.priceAdd) / 5) * 5);
      const damage = Math.round(tpl.baseDamage * (0.94 + eIdx * 0.075));
      const magSize = tpl.magSize + (eIdx >= 3 ? (tpl.pellets > 1 ? 2 : 4) : 0);
      list.push({
        id: `${tpl.code}_${ed.tag.toLowerCase()}`,
        name: `${tpl.baseName} · ${ed.tag}`,
        category: tpl.category,
        slot: tpl.slot,
        modelStyle: tpl.modelStyle,
        price,
        damage,
        fireRate: Number(Math.max(0.058, tpl.fireRate * (1 - eIdx * 0.025)).toFixed(3)),
        magSize,
        maxReserve: Math.max(magSize * 5, tpl.slot === 'shotgun' ? 64 : tpl.slot === 'railgun' ? 45 : 280),
        reloadTime: tpl.modelStyle === 'deagle' || tpl.modelStyle === 'pistol' ? 1.08 : tpl.modelStyle === 'smg' ? 1.18 : tpl.slot === 'shotgun' ? 1.5 : tpl.modelStyle === 'sniper' ? 1.8 : 1.32,
        pellets: tpl.pellets,
        spread: Number(Math.max(0.001, tpl.spread * (1 - eIdx * 0.04)).toFixed(4)),
        range: tpl.range + eIdx * 4,
        tracerColor: ed.tracer,
        bodyColor: ed.body,
        trimColor: ed.trim,
        accentHex: ed.accent,
        description: `${ed.tag} Edition — ${tpl.desc}`,
      });
    }
  }

  // Guarantee 108+ unique guns all >= 200 coins (24 featured + 14*6=84 = 108 total!)
  return list;
}

export const SHOP_GUNS: ShopGunItem[] = buildExpandedShopGuns();

export const SHOP_ARMORS: ShopArmorItem[] = [
  {
    id: 'starter_eva',
    name: 'NASA Standard EVA Suit',
    price: 0,
    bonusHealth: 0,
    bonusShield: 0,
    damageReduction: 0,
    accentHex: '#94A3B8',
    description: 'Flight-certified baseline EVA armor.',
  },
  {
    id: 'kevlar_exo',
    name: 'Kevlar Exo-Vest',
    price: 220,
    bonusHealth: 20,
    bonusShield: 15,
    damageReduction: 0.08,
    accentHex: '#38BDF8',
    description: '+20 Max HP, +15 Shield, 8% incoming damage reduction.',
  },
  {
    id: 'titan_ceramic',
    name: 'Titan Ceramic Plate',
    price: 420,
    bonusHealth: 35,
    bonusShield: 25,
    damageReduction: 0.14,
    accentHex: '#F59E0B',
    description: '+35 Max HP, +25 Shield, 14% incoming damage reduction.',
  },
  {
    id: 'cryo_weave',
    name: 'Europa Cryo-Weave Mk II',
    price: 680,
    bonusHealth: 50,
    bonusShield: 40,
    damageReduction: 0.18,
    accentHex: '#22D3EE',
    description: '+50 Max HP, +40 Shield, 18% incoming damage reduction.',
  },
  {
    id: 'ares_siege',
    name: 'Ares Mars Siege Rig',
    price: 960,
    bonusHealth: 70,
    bonusShield: 55,
    damageReduction: 0.22,
    accentHex: '#EF4444',
    description: '+70 Max HP, +55 Shield, 22% incoming damage reduction.',
  },
  {
    id: 'andromeda_aegis',
    name: 'Andromeda Quantum Aegis',
    price: 1450,
    bonusHealth: 100,
    bonusShield: 75,
    damageReduction: 0.28,
    accentHex: '#A855F7',
    description: '+100 Max HP, +75 Shield, 28% incoming damage reduction.',
  },
];

export const SHOP_SKINS: ShopSkinItem[] = [
  {
    id: 'skin_nasa_default',
    name: 'Discovery 2011 Crew',
    price: 0,
    suitColor: 0xe2e8f0,
    gauntletColor: 0x334155,
    visorColor: 0x38bdf8,
    accentHex: '#F59E0B',
    metalness: 0.45,
    description: 'Classic NASA orbital suit & tactical slate gauntlets.',
  },
  {
    id: 'skin_reaver_noir',
    name: 'Reaver Obsidian',
    price: 250,
    suitColor: 0x18181b,
    gauntletColor: 0x27272a,
    visorColor: 0xa855f7,
    accentHex: '#A855F7',
    metalness: 0.85,
    description: 'Shadow-forged obsidian plating with glowing violet knuckle ridges.',
  },
  {
    id: 'skin_prime_gold',
    name: 'Prime Sovereign Gold',
    price: 450,
    suitColor: 0xf8fafc,
    gauntletColor: 0xd97706,
    visorColor: 0xfbbf24,
    accentHex: '#FBBF24',
    metalness: 0.9,
    description: 'Polished white-and-gold ceremonial vanguard gauntlets.',
  },
  {
    id: 'skin_oni_crimson',
    name: 'Oni Crimson Guard',
    price: 380,
    suitColor: 0x450a0a,
    gauntletColor: 0x7f1d1d,
    visorColor: 0xf43f5e,
    accentHex: '#F43F5E',
    metalness: 0.72,
    description: 'Scarlet samurai exo-armor with blazing crimson accents.',
  },
  {
    id: 'skin_ion_cyan',
    name: 'Ion Cryo-Chrome',
    price: 340,
    suitColor: 0xe0f2fe,
    gauntletColor: 0x0284c7,
    visorColor: 0x22d3ee,
    accentHex: '#22D3EE',
    metalness: 0.78,
    description: 'Clean futuristic titanium with bright cyan energy cores.',
  },
  {
    id: 'skin_glitchpop',
    name: 'Glitchpop Neon 2145',
    price: 520,
    suitColor: 0x2e1065,
    gauntletColor: 0xbe185d,
    visorColor: 0xf472b6,
    accentHex: '#EC4899',
    metalness: 0.68,
    description: 'Cyberpunk magenta-and-violet street tech suit.',
  },
  {
    id: 'skin_viper_emerald',
    name: 'Andromeda Venom',
    price: 410,
    suitColor: 0x052e16,
    gauntletColor: 0x15803d,
    visorColor: 0x34d399,
    accentHex: '#10B981',
    metalness: 0.76,
    description: 'Bioluminescent emerald exo-suit harvested from Andromeda flora.',
  },
  {
    id: 'skin_elderflame',
    name: 'Elderflame Magma',
    price: 690,
    suitColor: 0x1c1917,
    gauntletColor: 0x9a3412,
    visorColor: 0xf97316,
    accentHex: '#F97316',
    metalness: 0.82,
    description: 'Volcanic dragon-scale gauntlets radiating molten orange heat.',
  },
];

export function getGunById(id: string): ShopGunItem {
  if (id === 'starter_rifle') return STARTER_SLOT_GUNS.rifle;
  if (id === 'starter_shotgun') return STARTER_SLOT_GUNS.shotgun;
  if (id === 'starter_railgun') return STARTER_SLOT_GUNS.railgun;
  return SHOP_GUNS.find((g) => g.id === id) ?? STARTER_SLOT_GUNS.rifle;
}

export function getArmorById(id: string): ShopArmorItem {
  return SHOP_ARMORS.find((a) => a.id === id) ?? SHOP_ARMORS[0];
}

export function getSkinById(id: string): ShopSkinItem {
  return SHOP_SKINS.find((s) => s.id === id) ?? SHOP_SKINS[0];
}
