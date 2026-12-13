export type GamePhase =
  | 'title'
  | 'story'
  | 'shuttle_tasks'
  | 'playing'
  | 'rescue'
  | 'victory'
  | 'gameover'
  | 'ch2_title'
  | 'ch2_story'
  | 'ch2_ship_tasks'
  | 'ch2_mars_arrival'
  | 'ch2_base_tasks'
  | 'ch2_combat'
  | 'ch2_victory'
  | 'ch3_story'
  | 'ch3_combat'
  | 'ch3_return'
  | 'ch3_victory'
  | 'ch4_story'
  | 'ch4_hq_tasks'
  | 'ch4_warp_launch'
  | 'ch4_planet_combat'
  | 'ch4_station_build'
  | 'ch4_station_labs'
  | 'ch4_p2_story'
  | 'ch4_p2_combat'
  | 'ch5_easter_egg'
  | 'ch4_victory'
  | 'ch5_p1_story'
  | 'ch5_giant_lab'
  | 'ch5_spy_launch'
  | 'ch5_p1_victory'
  | 'ch5_p2_story'
  | 'ch5_p2_hq_tasks'
  | 'ch5_p2_launch_ending'
  | 'ch5_p2_victory'
  | 'ch5_p3_story'
  | 'ch5_p3_combat'
  | 'ch5_p3_laser_ending'
  | 'ch5_p3_victory'
  | 'duel_gun'
  | 'duel_space'
  | 'duel_victory'
  | 'ch6_story'
  | 'ch6_mothership_tasks'
  | 'ch6_bunker_story'
  | 'ch6_corridor_combat'
  | 'ch6_hack_gate'
  | 'ch6_lab_combat'
  | 'ch6_return_story'
  | 'ch6_victory'
  | 'ch7_p1_story'
  | 'ch7_p1_hq_tasks'
  | 'ch7_p1_ending'
  | 'ch7_p1_victory';

export type DuelMode = 'gun' | 'space';

export interface DuelKillFeedEntry {
  id: string;
  killerName: string;
  victimName: string;
  weapon: WeaponId;
  killerKills: number;
}

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface ChapterProgressState {
  highestUnlockedChapter: ChapterId;
  completedChapters: ChapterId[];
  unlockedAllByCode: boolean;
}

export type StoryAct = 'cabin' | 'launch' | 'separation' | 'cruise' | 'landing' | 'ambush';

export type RescueAct = 'earth_launch' | 'europa_landing' | 'starship_cabin' | 'earth_return';

export type Ch2StoryAct = 'ch2_earth_launch' | 'ch2_orbit_sep' | 'ch2_mars_transit';

export type Ch3StoryAct = 'ch3_mars_colony_title' | 'ch3_mars_launch' | 'ch3_earth_orbit_deploy';

export type Ch3ReturnAct = 'ch3_space_regroup' | 'ch3_mars_landing';

export type Ch4StoryAct = 'ch4_city_title' | 'ch4_flying_car' | 'ch4_hq_arrival';

export type Ch4WarpAct = 'ch4_warp_burn' | 'ch4_andromeda_arrival';

export type Ch4Part2StoryAct = 'ch4_p2_title_lab' | 'ch4_p2_greys_ambush' | 'ch4_p2_fighter_launch';

export type Ch5EasterEggAct = 'ch5_armada_gathering' | 'ch5_earth_loom' | 'ch5_coming_soon';

export type Ch5Part1StoryAct = 'ch5_tv_neptune' | 'ch5_74h_briefing';

export type Ch5SpyLaunchAct = 'ch5_spy_depart' | 'ch5_planet_aaron' | 'ch5_p1_ending';

export type Ch5Part2StoryAct = 'ch5_p2_warp_earth' | 'ch5_p2_interrogation' | 'ch5_p2_shoot_grey';

export type Ch5Part2EndingAct = 'ch5_p2_grab_dab' | 'ch5_p2_earth_launch' | 'ch5_p2_end_card';

export type Ch5Part3StoryAct = 'ch5_p3_countdown' | 'ch5_p3_aliens_arrive' | 'ch5_p3_earth_help';

export type Ch5Part3EndingAct =
  | 'ch5_p3_open_cannon'
  | 'ch5_p3_charge_10s'
  | 'ch5_p3_fire_mothership'
  | 'ch5_p3_destroyed';

export type Ch6StoryAct =
  | 'ch6_title_card'
  | 'ch6_spy_lands'
  | 'ch6_board_mothership'
  | 'ch6_warp_to_aaron';

export type Ch6BunkerAct = 'ch6_spy_drop' | 'ch6_gate_breach' | 'ch6_enter_corridor';

export type Ch6ReturnAct = 'ch6_lab_demolished' | 'ch6_mothership_return' | 'ch6_earth_home';

export type Ch7Part1StoryAct =
  | 'ch7_title_card'
  | 'ch7_city_tv_normal'
  | 'ch7_tv_flicker_in'
  | 'ch7_nordics_hijack'
  | 'ch7_city_panic'
  | 'ch7_hq_telescope'
  | 'ch7_telescope_destroyed'
  | 'ch7_crew_discuss';

export type Ch7EndingAct = 'ch7_ship_ready' | 'ch7_part2_coming_soon';

export type BgmTrackId =
  | 'title'
  | 'launch_story'
  | 'tasks'
  | 'europa_combat'
  | 'mars_combat'
  | 'space_combat'
  | 'ufo_combat'
  | 'ch5_teaser'
  | 'ch5_lab'
  | 'ch5_hq'
  | 'ch5_final'
  | 'ch6_mothership'
  | 'ch6_bunker'
  | 'ch7_city'
  | 'ch7_horror'
  | 'ch7_hq_build'
  | 'boss'
  | 'ch2_title'
  | 'ch4_future'
  | 'ch4_andromeda'
  | 'ch4_station'
  | 'victory'
  | 'gameover';

export type WeaponId = 'rifle' | 'shotgun' | 'railgun' | 'melee';

export type HealingItemId = 'medkit' | 'shield_cell';

export type PickupKind = 'ammo' | 'medkit' | 'shield_cell' | 'stim';

export type SquadMemberId = 'caseoh' | 'joe' | 'darrin' | 'kreekcraft' | 'oalgo';

export type ShuttleTaskId =
  | 'o2_pressure'
  | 'nav_align'
  | 'coolant_routing'
  | 'armory_prep'
  | 'comms_array'
  | 'thruster_trim'
  | 'ch2_eat'
  | 'ch2_seed'
  | 'ch2_inspect_parts'
  | 'ch2_inspect_engine'
  | 'ch2_nav_course'
  | 'ch2_eva_solar'
  | 'base_power'
  | 'base_airlock'
  | 'base_armory'
  | 'base_radar'
  | 'base_water'
  | 'base_turrets'
  | 'ch4_warp_core'
  | 'ch4_warp_coils'
  | 'ch4_warp_cryo'
  | 'ch4_warp_nav'
  | 'ch4_warp_shields'
  | 'ch4_warp_ignition'
  | 'ch4_mod_hub'
  | 'ch4_mod_solar_a'
  | 'ch4_mod_solar_b'
  | 'ch4_mod_hab_ring'
  | 'ch4_mod_lab'
  | 'ch4_mod_comms'
  | 'ch4_lab_centrifuge'
  | 'ch4_lab_flora'
  | 'ch4_lab_genome'
  | 'ch4_lab_crystal'
  | 'ch4_lab_synthesis'
  | 'ch5_lab_plasma_guns'
  | 'ch5_lab_rail_cannons'
  | 'ch5_lab_starfighters'
  | 'ch5_lab_aegis_weapons'
  | 'ch5_lab_spy_ufo'
  | 'ch5_lab_aaron_nav'
  | 'ch5_p2_decode_spy'
  | 'ch5_p2_defense_grid'
  | 'ch5_p2_weapons_prep'
  | 'ch5_p2_warp_route'
  | 'ch5_p2_fuel_ships'
  | 'ch5_p2_comms_alert'
  | 'ch6_ms_warp'
  | 'ch6_ms_shields'
  | 'ch6_ms_breach'
  | 'ch6_ms_pods'
  | 'ch6_ms_armory'
  | 'ch6_ms_scanner'
  | 'ch6_ms_reactor'
  | 'ch6_ms_nav'
  | 'ch7_design_ship'
  | 'ch7_inspect_paper'
  | 'ch7_fix_parts'
  | 'ch7_test_gravity'
  | 'ch7_test_water';

export interface WeaponSpec {
  id: WeaponId;
  key: '1' | '2' | '3' | 'X';
  name: string;
  shortName: string;
  damage: number;
  fireRate: number; // seconds between shots
  magSize: number;
  maxReserve: number;
  reloadTime: number; // seconds
  pellets: number;
  spread: number;
  range: number;
  tracerColor: number;
  accentHex: string;
}

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  rifle: {
    id: 'rifle',
    key: '1',
    name: 'MK-11 Pulse Rifle',
    shortName: 'Pulse Rifle',
    damage: 24,
    fireRate: 0.115,
    magSize: 32,
    maxReserve: 256,
    reloadTime: 1.35,
    pellets: 1,
    spread: 0.014,
    range: 140,
    tracerColor: 0x38bdf8,
    accentHex: '#38BDF8',
  },
  shotgun: {
    id: 'shotgun',
    key: '2',
    name: 'Europa Breacher',
    shortName: 'Cryo Shotgun',
    damage: 19,
    fireRate: 0.72,
    magSize: 8,
    maxReserve: 64,
    reloadTime: 1.75,
    pellets: 7,
    spread: 0.075,
    range: 52,
    tracerColor: 0x7dd3fc,
    accentHex: '#7DD3FC',
  },
  railgun: {
    id: 'railgun',
    key: '3',
    name: 'Jovian Rail Cannon',
    shortName: 'Rail Cannon',
    damage: 120,
    fireRate: 1.05,
    magSize: 5,
    maxReserve: 35,
    reloadTime: 2.0,
    pellets: 1,
    spread: 0.002,
    range: 200,
    tracerColor: 0xf59e0b,
    accentHex: '#F59E0B',
  },
  melee: {
    id: 'melee',
    key: 'X',
    name: 'Exo-Fists',
    shortName: 'Fists',
    damage: 62,
    fireRate: 0.32,
    magSize: 1,
    maxReserve: 0,
    reloadTime: 0.25,
    pellets: 1,
    spread: 0,
    range: 4.8,
    tracerColor: 0x38bdf8,
    accentHex: '#38BDF8',
  },
};

export const SPACE_WEAPONS: Record<WeaponId, { name: string; shortName: string }> = {
  rifle: { name: 'Twin Pulse Cannons', shortName: 'Pulse Laser' },
  shotgun: { name: 'Plasma Scatter Flak', shortName: 'Plasma Flak' },
  railgun: { name: 'Heavy Rail Torpedo', shortName: 'Rail Torpedo' },
  melee: { name: 'Wingtip Ram Surge', shortName: 'Surge' },
};

export interface WeaponAmmoState {
  mag: number;
  reserve: number;
}

export interface StoryCaption {
  speaker: string;
  role: string;
  accentColor: string;
  text: string;
}

export interface SquadScreenLabel {
  id: string;
  name: string;
  color: string;
  hp?: number;
  maxHp?: number;
  isRemotePlayer?: boolean;
  voiceSpeaking?: boolean;
  x: number;
  y: number;
  visible: boolean;
}

export interface ShuttleTaskState {
  id: ShuttleTaskId;
  title: string;
  subtitle: string;
  stationLabel: string;
  progress: number; // 0..100
  completed: boolean;
  completedBy?: string;
  position: [number, number, number];
  accentHex: string;
}

export const INITIAL_SHUTTLE_TASKS: ShuttleTaskState[] = [
  {
    id: 'nav_align',
    title: 'Align Jovian Nav Core',
    subtitle: 'Lock Jupiter slingshot vector on the cockpit holo-table',
    stationLabel: 'Flight Deck · Nav Console',
    progress: 0,
    completed: false,
    position: [0, 1.15, -2.0],
    accentHex: '#38BDF8',
  },
  {
    id: 'o2_pressure',
    title: 'Calibrate O2 Scrubbers',
    subtitle: 'Balance cabin oxygen pressure before deep-space burn',
    stationLabel: 'Starboard Life-Support Rack',
    progress: 0,
    completed: false,
    position: [3.05, 1.25, -0.15],
    accentHex: '#10B981',
  },
  {
    id: 'comms_array',
    title: 'Tune Deep-Space Antenna',
    subtitle: 'Sync high-gain Jovian telemetry link with Earth DSN',
    stationLabel: 'Port Flight Deck · Comms Rack',
    progress: 0,
    completed: false,
    position: [-3.05, 1.25, 0.15],
    accentHex: '#A855F7',
  },
  {
    id: 'coolant_routing',
    title: 'Route Cryo-Coolant',
    subtitle: 'Flip coolant breakers along the port engineering bay',
    stationLabel: 'Port Cryo-Bus Bay',
    progress: 0,
    completed: false,
    position: [-3.05, 1.25, 2.35],
    accentHex: '#F59E0B',
  },
  {
    id: 'thruster_trim',
    title: 'Prime RCS Maneuvering Jets',
    subtitle: 'Pressurize attitude thrusters for Europa orbital insertion',
    stationLabel: 'Starboard Mid-Deck · RCS Panel',
    progress: 0,
    completed: false,
    position: [3.05, 1.25, 3.15],
    accentHex: '#EC4899',
  },
  {
    id: 'armory_prep',
    title: 'Unlock Europa Armory',
    subtitle: 'Unseal weapon lockers & load pulse magazines',
    stationLabel: 'Aft Airlock Armory',
    progress: 0,
    completed: false,
    position: [0, 1.25, 5.25],
    accentHex: '#EF4444',
  },
];

export const INITIAL_CH2_SHIP_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch2_nav_course',
    title: 'Lock Mars Aerocapture Vector',
    subtitle: 'Plot Martian entry angle on the forward Starship holo-bridge',
    stationLabel: 'Inside Starship · Holo-Bridge',
    progress: 0,
    completed: false,
    position: [0, 1.15, -3.15],
    accentHex: '#06B6D4',
  },
  {
    id: 'ch2_eat',
    title: 'Eat Crew Rations',
    subtitle: 'Refuel with hot Mars ration packs & hydration at the Galley',
    stationLabel: 'Inside Starship · Crew Galley',
    progress: 0,
    completed: false,
    position: [-2.65, 1.25, -1.65],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch2_seed',
    title: 'Plant Mars Hydro-Seeds',
    subtitle: 'Seed pressurized botanical pods for the Martian colony',
    stationLabel: 'Inside Starship · Bio-Pod Dome',
    progress: 0,
    completed: false,
    position: [2.65, 1.25, -1.35],
    accentHex: '#10B981',
  },
  {
    id: 'ch2_inspect_parts',
    title: 'Inspect Hull & Heat Tiles',
    subtitle: 'Step outside the airlock onto the EVA catwalk to scan hull plates',
    stationLabel: 'Outside EVA · Hull Catwalk',
    progress: 0,
    completed: false,
    position: [1.65, 1.25, 6.2],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch2_eva_solar',
    title: 'Unfurl EVA Solar Wing & Comms',
    subtitle: 'Deploy the port exterior solar array & deep-space relay beacon',
    stationLabel: 'Outside EVA · Port Solar Wing',
    progress: 0,
    completed: false,
    position: [-1.95, 1.25, 7.6],
    accentHex: '#A855F7',
  },
  {
    id: 'ch2_inspect_engine',
    title: 'Inspect Raptor Engines',
    subtitle: 'Walk to the aft space gantry & verify outer vacuum Raptor bells',
    stationLabel: 'Outside EVA · Aft Engine Gantry',
    progress: 0,
    completed: false,
    position: [0, 1.25, 10.6],
    accentHex: '#EF4444',
  },
];

export const INITIAL_CH2_BASE_TASKS: ShuttleTaskState[] = [
  {
    id: 'base_power',
    title: 'Boot Ares Fusion Core',
    subtitle: 'Spin up the central geothermal fusion reactor inside the dome',
    stationLabel: 'Ares-01 Hub · Fusion Core',
    progress: 0,
    completed: false,
    position: [0, 1.25, -3.4],
    accentHex: '#38BDF8',
  },
  {
    id: 'base_water',
    title: 'Purify Martian Subsurface Ice',
    subtitle: 'Activate cryo-melt filtration inside the NW habitat lab',
    stationLabel: 'Ares-01 · NW Water Extractor',
    progress: 0,
    completed: false,
    position: [-3.1, 1.25, -2.5],
    accentHex: '#06B6D4',
  },
  {
    id: 'base_airlock',
    title: 'Pressurize Habitat Seals',
    subtitle: 'Lock Martian dust filters & verify base oxygen pressure',
    stationLabel: 'Ares-01 · Main Airlock',
    progress: 0,
    completed: false,
    position: [-4.4, 1.25, 0.2],
    accentHex: '#10B981',
  },
  {
    id: 'base_armory',
    title: 'Unlock Exo-Weapon Rack',
    subtitle: 'Fabricate pulse ammo & arm squad defense rifles',
    stationLabel: 'Ares-01 · Armory Wing',
    progress: 0,
    completed: false,
    position: [4.4, 1.25, 0.2],
    accentHex: '#F59E0B',
  },
  {
    id: 'base_turrets',
    title: 'Arm Automated Perimeter Defense',
    subtitle: 'Power up rooftop defense pylons before surface breach alert',
    stationLabel: 'Ares-01 · SE Defense Terminal',
    progress: 0,
    completed: false,
    position: [3.1, 1.25, 2.75],
    accentHex: '#A855F7',
  },
  {
    id: 'base_radar',
    title: 'Scan Mars Perimeter',
    subtitle: 'Initialize long-range radar sweep for anomalous signatures',
    stationLabel: 'Ares-01 · Comms Deck',
    progress: 0,
    completed: false,
    position: [0, 1.25, 4.1],
    accentHex: '#EF4444',
  },
];

export const INITIAL_CH4_HQ_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch4_warp_core',
    title: 'Mount Antimatter Warp Core',
    subtitle: 'Anchor the central magnetic bottle into the Warp Starship cradle',
    stationLabel: 'Space HQ · Central Warp Cradle',
    progress: 0,
    completed: false,
    position: [0, 1.25, -2.8],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch4_warp_coils',
    title: 'Align Alcubierre Warp Rings',
    subtitle: 'Calibrate twin superconducting torus coils for Andromeda jump',
    stationLabel: 'Space HQ · West Coil Bay',
    progress: 0,
    completed: false,
    position: [-4.1, 1.25, -1.2],
    accentHex: '#A855F7',
  },
  {
    id: 'ch4_warp_cryo',
    title: 'Prime Zero-Point Cryo Coolant',
    subtitle: 'Flood liquid helium injectors across the warp field emitters',
    stationLabel: 'Space HQ · East Cryo Manifold',
    progress: 0,
    completed: false,
    position: [4.1, 1.25, -1.2],
    accentHex: '#06B6D4',
  },
  {
    id: 'ch4_warp_nav',
    title: 'Lock Andromeda Astrometrics',
    subtitle: 'Plot hyper-corridor coordinates to Andromeda-IX ice-flora world',
    stationLabel: 'Space HQ · Astrometrics Holo-Deck',
    progress: 0,
    completed: false,
    position: [-3.4, 1.25, 2.6],
    accentHex: '#10B981',
  },
  {
    id: 'ch4_warp_shields',
    title: 'Calibrate Deflector Hull Grid',
    subtitle: 'Polarize forward hull deflectors against intergalactic dust',
    stationLabel: 'Space HQ · Starboard Shield Array',
    progress: 0,
    completed: false,
    position: [3.4, 1.25, 2.6],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch4_warp_ignition',
    title: 'Charge Warp Ignition Matrix',
    subtitle: 'Sync final launch capacitor with orbital crew telemetry',
    stationLabel: 'Space HQ · Aft Launch Console',
    progress: 0,
    completed: false,
    position: [0, 1.25, 4.4],
    accentHex: '#EC4899',
  },
];

export const INITIAL_CH4_STATION_BUILD_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch4_mod_hub',
    title: 'Lock Central Docking Hub',
    subtitle: 'Engage magnetic clamps on the core orbital truss spine',
    stationLabel: 'Orbit Dock · Core Spine Console',
    progress: 0,
    completed: false,
    position: [0, 1.25, -3.2],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch4_mod_solar_a',
    title: 'Join Port Solar Wing Array',
    subtitle: 'Guide & weld the 40m photovoltaic truss to the port pylon',
    stationLabel: 'Orbit Dock · Port Truss Control',
    progress: 0,
    completed: false,
    position: [-4.2, 1.25, -0.6],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch4_mod_solar_b',
    title: 'Join Starboard Solar Wing Array',
    subtitle: 'Latch & power the starboard high-output solar collectors',
    stationLabel: 'Orbit Dock · Starboard Truss Control',
    progress: 0,
    completed: false,
    position: [4.2, 1.25, -0.6],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch4_mod_hab_ring',
    title: 'Dock Rotating Habitat Ring',
    subtitle: 'Mate the centrifuge gravity ring onto the central airlock',
    stationLabel: 'Orbit Dock · Ring Alignment Rig',
    progress: 0,
    completed: false,
    position: [-3.1, 1.25, 2.9],
    accentHex: '#10B981',
  },
  {
    id: 'ch4_mod_lab',
    title: 'Attach Andromeda Bio-Lab Pod',
    subtitle: 'Seal pressurized research cylinder for exoplanet samples',
    stationLabel: 'Orbit Dock · Bio-Lab Clamp',
    progress: 0,
    completed: false,
    position: [3.1, 1.25, 2.9],
    accentHex: '#A855F7',
  },
  {
    id: 'ch4_mod_comms',
    title: 'Mount Quantum Relay Spire',
    subtitle: 'Link Andromeda station telemetry back to Earth Space HQ',
    stationLabel: 'Orbit Dock · Aft Relay Deck',
    progress: 0,
    completed: false,
    position: [0, 1.25, 4.5],
    accentHex: '#06B6D4',
  },
];

export const INITIAL_CH4_STATION_LAB_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch4_lab_centrifuge',
    title: 'Analyze Glacial Core Ice',
    subtitle: 'Spin Andromeda permafrost cores for suspended microbes',
    stationLabel: 'Station Lab · Cryo Centrifuge',
    progress: 0,
    completed: false,
    position: [-3.4, 1.25, -2.0],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch4_lab_flora',
    title: 'Splice Cryo-Flora Spores',
    subtitle: 'Sequence sub-zero photosynthesis enzymes from Andromeda greens',
    stationLabel: 'Station Lab · Botanical Chamber',
    progress: 0,
    completed: false,
    position: [3.4, 1.25, -2.0],
    accentHex: '#10B981',
  },
  {
    id: 'ch4_lab_genome',
    title: 'Map Kei Exo-Genome',
    subtitle: 'Decode neural weaknesses from Andromeda Kei tissue samples',
    stationLabel: 'Station Lab · Holo-Sequencer',
    progress: 0,
    completed: false,
    position: [-3.4, 1.25, 2.1],
    accentHex: '#EF4444',
  },
  {
    id: 'ch4_lab_crystal',
    title: 'Test Warp-Resonance Crystal',
    subtitle: 'Measure subspace output from harvested Andromeda shards',
    stationLabel: 'Station Lab · Plasma Spectrometer',
    progress: 0,
    completed: false,
    position: [3.4, 1.25, 2.1],
    accentHex: '#A855F7',
  },
  {
    id: 'ch4_lab_synthesis',
    title: 'Synthesize Andromeda Discovery',
    subtitle: 'Compile final orbital research & transmit breakthrough to Earth',
    stationLabel: 'Station Lab · Central Mainframe',
    progress: 0,
    completed: false,
    position: [0, 1.25, -3.5],
    accentHex: '#F59E0B',
  },
];

export const INITIAL_CH5_GIANT_LAB_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch5_lab_plasma_guns',
    title: 'Forge Hyper-Plasma Guns',
    subtitle: 'Run particle compression experiments to craft high-tech squad rifles & sidearms',
    stationLabel: 'Giant Lab · West Firearms Foundry',
    progress: 0,
    completed: false,
    position: [-5.6, 1.25, -3.2],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch5_lab_rail_cannons',
    title: 'Calibrate Quantum Rail Weapons',
    subtitle: 'Test hyper-velocity magnetic coils & armor-piercing orbital beams',
    stationLabel: 'Giant Lab · East Ballistics Bench',
    progress: 0,
    completed: false,
    position: [5.6, 1.25, -3.2],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch5_lab_starfighters',
    title: 'Build High-Tech Spaceships',
    subtitle: 'Assemble hypersonic delta-wing interceptors inside the central holo-cradle',
    stationLabel: 'Giant Lab · North Starship Bay',
    progress: 0,
    completed: false,
    position: [0, 1.25, -5.2],
    accentHex: '#10B981',
  },
  {
    id: 'ch5_lab_aegis_weapons',
    title: 'Synthesize Antimatter Ordnance',
    subtitle: 'Charge heavy planetary defense turrets & warhead batteries for the 74-hour deadline',
    stationLabel: 'Giant Lab · SW Ordnance Vault',
    progress: 0,
    completed: false,
    position: [-6.0, 1.25, 2.2],
    accentHex: '#A855F7',
  },
  {
    id: 'ch5_lab_spy_ufo',
    title: 'Construct Stealth Spy UFO',
    subtitle: 'Reverse-engineer captured Grey saucer tech into a human covert Spy UFO',
    stationLabel: 'Giant Lab · SE Spy Craft Pad',
    progress: 0,
    completed: false,
    position: [6.0, 1.25, 2.2],
    accentHex: '#22D3EE',
  },
  {
    id: 'ch5_lab_aaron_nav',
    title: 'Lock Recon Course: Planet AARON',
    subtitle: 'Upload quantum cloak telemetry & deep-space route to alien planet AARON',
    stationLabel: 'Giant Lab · South Launch Control',
    progress: 0,
    completed: false,
    position: [0, 1.25, 5.4],
    accentHex: '#EF4444',
  },
];

export const INITIAL_CH5_P2_HQ_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch5_p2_decode_spy',
    title: 'Decode Spy UFO AARON Intel',
    subtitle: 'Analyze captured Planet AARON war fleet coordinates from our Stealth Spy UFO',
    stationLabel: 'Earth HQ · NW Spy Intel Terminal',
    progress: 0,
    completed: false,
    position: [-5.4, 1.25, -2.8],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch5_p2_defense_grid',
    title: 'Fortify Earth Defense Grid',
    subtitle: 'Raise global orbital shields & satellite cannons with 40 hours remaining',
    stationLabel: 'Earth HQ · North Holo-Globe Array',
    progress: 0,
    completed: false,
    position: [0, 1.25, -5.2],
    accentHex: '#10B981',
  },
  {
    id: 'ch5_p2_weapons_prep',
    title: 'Load Lab Weapons Rack',
    subtitle: 'Unlock the high-tech lab plasma rifles & quantum sidearms for final deployment',
    stationLabel: 'Earth HQ · NE Weapons Lab Vault',
    progress: 0,
    completed: false,
    position: [5.4, 1.25, -2.8],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch5_p2_warp_route',
    title: 'Calibrate Counter-Attack Vectors',
    subtitle: 'Lock hyper-warp slingshot trajectories to intercept the incoming alien armada',
    stationLabel: 'Earth HQ · West Flight Astrometrics',
    progress: 0,
    completed: false,
    position: [-5.6, 1.25, 2.2],
    accentHex: '#A855F7',
  },
  {
    id: 'ch5_p2_fuel_ships',
    title: 'Prime Strike Starships',
    subtitle: 'Pressurize fusion thrusters on the Earth HQ launch bay interceptors',
    stationLabel: 'Earth HQ · East Hangar Gantry',
    progress: 0,
    completed: false,
    position: [5.6, 1.25, 2.2],
    accentHex: '#22D3EE',
  },
  {
    id: 'ch5_p2_comms_alert',
    title: 'Issue Earth Squad Scramble',
    subtitle: 'Sync combat suits and authorize full orbital launch against Planet AARON forces',
    stationLabel: 'Earth HQ · South Command Deck',
    progress: 0,
    completed: false,
    position: [0, 1.25, 5.2],
    accentHex: '#EF4444',
  },
];

export const INITIAL_CH6_MOTHERSHIP_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch6_ms_warp',
    title: 'Stabilize Mothership Warp Drive',
    subtitle: 'Hold steady subspace compression on our transit course to Planet AARON',
    stationLabel: 'Mothership · Bow Warp Console',
    progress: 0,
    completed: false,
    position: [0, 1.25, -7.2],
    accentHex: '#A855F7',
  },
  {
    id: 'ch6_ms_shields',
    title: 'Polarize Bunker-Entry Shields',
    subtitle: 'Reinforce cloaking deflectors to slip past Planet AARON orbital sensors',
    stationLabel: 'Mothership · Port Shield Bay',
    progress: 0,
    completed: false,
    position: [-9.2, 1.25, -4.6],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch6_ms_armory',
    title: 'Charge Heavy Breach Weapons',
    subtitle: 'Sync squad pulse magazines & plasma sidearms for subterranean Grey combat',
    stationLabel: 'Mothership · Starboard Armory',
    progress: 0,
    completed: false,
    position: [9.2, 1.25, -4.6],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch6_ms_reactor',
    title: 'Balance Antimatter Core',
    subtitle: 'Cool twin fusion manifolds powering the Human Mothership en route',
    stationLabel: 'Mothership · West Reactor Deck',
    progress: 0,
    completed: false,
    position: [-9.8, 1.25, 0.8],
    accentHex: '#EC4899',
  },
  {
    id: 'ch6_ms_scanner',
    title: 'Map Bunker Underground Grid',
    subtitle: 'Lock seismic radar onto the Grey underground weapons factory beneath AARON',
    stationLabel: 'Mothership · East Recon Array',
    progress: 0,
    completed: false,
    position: [9.8, 1.25, 0.8],
    accentHex: '#22D3EE',
  },
  {
    id: 'ch6_ms_breach',
    title: 'Compile Bunker Gate Decrypter',
    subtitle: 'Upload wire-splice bypass firmware & multi-cipher brute-forcer to wristpads',
    stationLabel: 'Mothership · SW Cyber Warfare',
    progress: 0,
    completed: false,
    position: [-6.4, 1.25, 5.8],
    accentHex: '#C084FC',
  },
  {
    id: 'ch6_ms_pods',
    title: 'Link Spy UFO Drop Beacon',
    subtitle: 'Lock extraction transponder onto our Spy UFO ahead of Bunker gate drop-off',
    stationLabel: 'Mothership · SE Drop Hangar',
    progress: 0,
    completed: false,
    position: [6.4, 1.25, 5.8],
    accentHex: '#10B981',
  },
  {
    id: 'ch6_ms_nav',
    title: 'Confirm AARON Orbit Arrival',
    subtitle: 'Authorize final deceleration burn above Planet AARON and dispatch Spy UFO',
    stationLabel: 'Mothership · Aft Command Bridge',
    progress: 0,
    completed: false,
    position: [0, 1.25, 7.6],
    accentHex: '#EF4444',
  },
];

export const INITIAL_CH7_P1_TASKS: ShuttleTaskState[] = [
  {
    id: 'ch7_design_ship',
    title: 'Design the Spaceship',
    subtitle: 'Draft the new deep-space interceptor frame on the Space HQ Holo-CAD station',
    stationLabel: 'Space HQ · Holo-CAD Design Table',
    progress: 0,
    completed: false,
    position: [-7.5, 1.25, -5.8],
    accentHex: '#22C55E',
  },
  {
    id: 'ch7_inspect_paper',
    title: 'Inspect Paper Mistakes & Approve',
    subtitle: 'Inspect design mistakes on the paper blueprint, mark corrections, and stamp APPROVED',
    stationLabel: 'Space HQ · Blueprint Inspection Desk',
    progress: 0,
    completed: false,
    position: [7.5, 1.25, -5.8],
    accentHex: '#F59E0B',
  },
  {
    id: 'ch7_fix_parts',
    title: 'Take Parts & Fix in Spaceship',
    subtitle: 'Haul thrusters, armor plates, and hull components from the parts rack onto the spaceship',
    stationLabel: 'Hangar Bay · Parts & Hull Gantry',
    progress: 0,
    completed: false,
    position: [-7.5, 1.25, 1.4],
    accentHex: '#38BDF8',
  },
  {
    id: 'ch7_test_gravity',
    title: 'Test Artificial Gravity Inside Ship',
    subtitle: 'Board the spaceship ramp and calibrate the interior Artificial Gravity core ring',
    stationLabel: 'Inside Spaceship · Gravity Deck',
    progress: 0,
    completed: false,
    position: [0, 1.9, 5.2],
    accentHex: '#A855F7',
  },
  {
    id: 'ch7_test_water',
    title: 'Test Water Supply Inside Ship',
    subtitle: 'Pressurize and test clean water supply tanks and pipes inside the spaceship bay',
    stationLabel: 'Inside Spaceship · Water Supply Bay',
    progress: 0,
    completed: false,
    position: [0, 1.9, 8.2],
    accentHex: '#06B6D4',
  },
];

export type Ch6DestructibleKind = 'ufo_hull' | 'weapon_forge' | 'antimatter_vat' | 'ordnance_rack';

export interface Ch6DestructibleState {
  id: number;
  name: string;
  kind: Ch6DestructibleKind;
  hp: number;
  maxHp: number;
  destroyed: boolean;
  position: [number, number, number];
  accent: string;
}

export const INITIAL_CH6_LAB_DESTRUCTIBLES: Ch6DestructibleState[] = [
  { id: 0, name: 'UFO Assembly Frame A', kind: 'ufo_hull', hp: 220, maxHp: 220, destroyed: false, position: [-18, 0, -18], accent: '#A855F7' },
  { id: 1, name: 'UFO Assembly Frame B', kind: 'ufo_hull', hp: 220, maxHp: 220, destroyed: false, position: [0, 0, -21], accent: '#A855F7' },
  { id: 2, name: 'UFO Assembly Frame C', kind: 'ufo_hull', hp: 220, maxHp: 220, destroyed: false, position: [18, 0, -18], accent: '#A855F7' },
  { id: 3, name: 'Plasma Weapon Forge North', kind: 'weapon_forge', hp: 180, maxHp: 180, destroyed: false, position: [-21, 0, -6], accent: '#EC4899' },
  { id: 4, name: 'Plasma Weapon Forge Center', kind: 'weapon_forge', hp: 190, maxHp: 190, destroyed: false, position: [0, 0, -8], accent: '#EC4899' },
  { id: 5, name: 'Plasma Weapon Forge East', kind: 'weapon_forge', hp: 180, maxHp: 180, destroyed: false, position: [21, 0, -6], accent: '#EC4899' },
  { id: 6, name: 'Antimatter Vat Alpha', kind: 'antimatter_vat', hp: 160, maxHp: 160, destroyed: false, position: [-16, 0, 7], accent: '#22D3EE' },
  { id: 7, name: 'Antimatter Vat Beta', kind: 'antimatter_vat', hp: 160, maxHp: 160, destroyed: false, position: [16, 0, 7], accent: '#22D3EE' },
  { id: 8, name: 'Antimatter Core Reactor', kind: 'antimatter_vat', hp: 210, maxHp: 210, destroyed: false, position: [0, 0, 4], accent: '#38BDF8' },
  { id: 9, name: 'Warhead Munitions Rack W', kind: 'ordnance_rack', hp: 150, maxHp: 150, destroyed: false, position: [-22, 0, 17], accent: '#F59E0B' },
  { id: 10, name: 'Grey Schematic Server', kind: 'ordnance_rack', hp: 165, maxHp: 165, destroyed: false, position: [0, 0, 14], accent: '#C084FC' },
  { id: 11, name: 'Warhead Munitions Rack E', kind: 'ordnance_rack', hp: 150, maxHp: 150, destroyed: false, position: [22, 0, 17], accent: '#F59E0B' },
];

export type Ch6HackNearbyAction = 'grab_wire' | 'plug_wire' | 'open_computer' | 'enter_lab' | null;

export interface Ch6HackState {
  wireGrabbed: boolean;
  wirePlugged: boolean;
  passwordCracked: boolean;
  gateOpen: boolean;
  modalOpen: boolean;
  nearbyAction: Ch6HackNearbyAction;
}

export interface AndromedaSampleSpec {
  id: number;
  name: string;
  collected: boolean;
  position: [number, number, number];
  accent: string;
}

export type AndromedaSampleState = AndromedaSampleSpec;

export const INITIAL_CH4_SAMPLES: AndromedaSampleSpec[] = [
  { id: 0, name: 'Glacial Core Crystal', collected: false, position: [-42, 0, 26], accent: '#38BDF8' },
  { id: 1, name: 'Bioluminescent Canopy Spore', collected: false, position: [44, 0, 24], accent: '#10B981' },
  { id: 2, name: 'Cryo-Fern Symbiont Pod', collected: false, position: [-54, 0, -6], accent: '#22C55E' },
  { id: 3, name: 'Andromeda Subspace Shard', collected: false, position: [52, 0, -8], accent: '#A855F7' },
  { id: 4, name: 'Kei Exo-Genome Sample', collected: false, position: [6, 0, 64], accent: '#F59E0B' },
];

export type GraphicsQualityPreset = 'low' | 'medium' | 'high' | 'ultra';
export type FrameRateCap = 30 | 60 | 0;
export type ScreenZoomMode = 'normal' | 'wide' | 'ultra';

export interface GraphicsSettings {
  preset: GraphicsQualityPreset;
  renderScale: number; // 0.6 .. 1.25
  shadows: boolean;
  bloom: boolean;
  particleDensity: 'low' | 'medium' | 'high';
  fpsCap: FrameRateCap;
  showFps: boolean;
}

export const GRAPHICS_PRESETS: Record<GraphicsQualityPreset, Omit<GraphicsSettings, 'showFps'>> = {
  low: {
    preset: 'low',
    renderScale: 0.7,
    shadows: false,
    bloom: false,
    particleDensity: 'low',
    fpsCap: 60,
  },
  medium: {
    preset: 'medium',
    renderScale: 0.85,
    shadows: true,
    bloom: false,
    particleDensity: 'medium',
    fpsCap: 60,
  },
  high: {
    preset: 'high',
    renderScale: 1.0,
    shadows: true,
    bloom: true,
    particleDensity: 'high',
    fpsCap: 0,
  },
  ultra: {
    preset: 'ultra',
    renderScale: 1.25,
    shadows: true,
    bloom: true,
    particleDensity: 'high',
    fpsCap: 0,
  },
};

export type VoiceChatMode = 'open' | 'ptt';

export interface VoiceChatHudState {
  joined: boolean;
  connecting: boolean;
  muted: boolean;
  speaking: boolean;
  mode: VoiceChatMode;
  pttActive: boolean;
  outputVolume: number; // 0..1
  mutedPeerIds: string[];
  connectedPeerIds: string[];
  error: string | null;
}

export interface MultiplayerPlayerState {
  id: string;
  name: string;
  suit: SquadMemberId;
  device?: 'pc' | 'mobile';
  isHost: boolean;
  ready: boolean;
  voiceJoined?: boolean;
  voiceMuted?: boolean;
  voiceSpeaking?: boolean;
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
  kills: number;
  deaths?: number;
  score: number;
  respawnTimer?: number;
  spawnProtectTimer?: number;
}

export interface MultiplayerHudInfo {
  enabled: boolean;
  connected: boolean;
  reconnecting: boolean;
  roomCode: string | null;
  playerId: string | null;
  playerName: string;
  playerSuit: SquadMemberId;
  isHost: boolean;
  players: MultiplayerPlayerState[];
  error: string | null;
}

export type ChatTarget = 'all' | SquadMemberId;

export type SquadStance = 'hold' | 'follow' | 'aggressive';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  accentColor: string;
  text: string;
  target?: ChatTarget;
  isNpc?: boolean;
  timestamp: number;
}

export interface NearbyCrewmateInfo {
  id: SquadMemberId;
  name: string;
  role: string;
  accent: string;
  stance: SquadStance;
}

export interface EquippedWeaponHudSummary {
  id: string;
  name: string;
  shortName: string;
  accentHex: string;
  magSize: number;
  reloadTime: number;
}

export interface ShopHudState {
  coins: number;
  ownedGunIds: string[];
  ownedArmorIds: string[];
  ownedSkinIds: string[];
  equippedGuns: Record<Exclude<WeaponId, 'melee'>, string>;
  equippedArmorId: string;
  equippedSkinId: string;
}

export interface HudState {
  chapter: ChapterId;
  phase: GamePhase;
  storyAct: StoryAct;
  storyProgress: number; // 0..1
  rescueAct: RescueAct;
  rescueProgress: number; // 0..1
  ch2StoryAct: Ch2StoryAct;
  ch2Progress: number; // 0..1
  ch3StoryAct: Ch3StoryAct;
  ch3ReturnAct: Ch3ReturnAct;
  ch3Progress: number; // 0..1
  ch4StoryAct: Ch4StoryAct;
  ch4WarpAct: Ch4WarpAct;
  ch4Progress: number; // 0..1
  ch4P2StoryAct: Ch4Part2StoryAct;
  ch4P2Progress: number; // 0..1
  ch5EggAct: Ch5EasterEggAct;
  ch5EggProgress: number; // 0..1
  ch5P1StoryAct: Ch5Part1StoryAct;
  ch5SpyLaunchAct: Ch5SpyLaunchAct;
  ch5Progress: number; // 0..1
  ch5P2StoryAct: Ch5Part2StoryAct;
  ch5P2EndingAct: Ch5Part2EndingAct;
  ch5P2Progress: number; // 0..1
  ch5P3StoryAct: Ch5Part3StoryAct;
  ch5P3EndingAct: Ch5Part3EndingAct;
  ch5P3Countdown: number; // 10 down to 0
  ch5P3LaserCharge: number; // 0..10 seconds
  ch5P3Progress: number; // 0..1
  ch6StoryAct: Ch6StoryAct;
  ch6BunkerAct: Ch6BunkerAct;
  ch6ReturnAct: Ch6ReturnAct;
  ch6Progress: number; // 0..1
  ch6Hack: Ch6HackState;
  ch6DestructiblesDestroyed: number;
  ch6DestructiblesTotal: number;
  ch7StoryAct: Ch7Part1StoryAct;
  ch7EndingAct: Ch7EndingAct;
  ch7Progress: number; // 0..1
  ch7TvBroadcastMode: 'normal' | 'flicker' | 'analog_horror' | 'telescope_ok' | 'telescope_attack' | 'telescope_lost';
  ch4SamplesCollected: number;
  ch4SamplesTotal: number;
  ch4NearbySample: AndromedaSampleState | null;
  storyCaption: StoryCaption | null;
  missionYear: string;
  locationLabel: string;
  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  activeWeapon: WeaponId;
  ammo: Record<WeaponId, WeaponAmmoState>;
  equippedWeaponInfo: Record<WeaponId, EquippedWeaponHudSummary>;
  reloading: boolean;
  reloadProgress: number;
  wave: number;
  totalWaves: number;
  endlessMode: boolean;
  enemiesRemaining: number;
  kills: number;
  shotsFired: number;
  shotsHit: number;
  score: number;
  bossName: string | null;
  bossHealth: number;
  bossMaxHealth: number;
  hitMarkerTimer: number;
  killMarkerTimer: number;
  crosshairSpread: number;
  damageFlash: number;
  healFlash: number;
  medkits: number;
  maxMedkits: number;
  shieldCells: number;
  maxShieldCells: number;
  pointerLocked: boolean;
  touchControlsEnabled: boolean;
  muted: boolean;
  bgmEnabled: boolean;
  bgmTrackLabel: string;
  voiceEnabled: boolean;
  radioCallout: { speaker: string; text: string; color: string } | null;
  waveBanner: string | null;
  squadLabels: SquadScreenLabel[];
  shuttleTasks: ShuttleTaskState[];
  nearbyTask: ShuttleTaskState | null;
  nearbyCrewmate: NearbyCrewmateInfo | null;
  interactActive: boolean;
  chatMessages: ChatMessage[];
  squadStances: Record<SquadMemberId, SquadStance>;
  fps: number;
  screenZoomMode: ScreenZoomMode;
  graphics: GraphicsSettings;
  voiceChat: VoiceChatHudState;
  shop: ShopHudState;
  multiplayer: MultiplayerHudInfo;
  duelMode: DuelMode | null;
  duelTargetKills: number;
  duelWinnerId: string | null;
  duelWinnerName: string | null;
  duelRespawnLeft: number;
  duelSpawnShieldLeft: number;
  duelKillFeed: DuelKillFeedEntry[];
  chapterProgress: ChapterProgressState;
}

export const CREW_MANIFEST: Array<{
  id: SquadMemberId;
  name: string;
  role: string;
  accent: string;
}> = [
  { id: 'caseoh', name: 'CaseOh', role: 'Heavy Payload Specialist', accent: '#F97316' },
  { id: 'joe', name: 'Joe', role: 'Orbital Navigator', accent: '#38BDF8' },
  { id: 'darrin', name: 'Darrin', role: 'Propulsion Engineer', accent: '#10B981' },
  { id: 'kreekcraft', name: 'KreekCraft', role: 'Recon & Comms Lead', accent: '#EF4444' },
  { id: 'oalgo', name: 'O Algo', role: 'Telemetry Specialist', accent: '#F59E0B' },
];
