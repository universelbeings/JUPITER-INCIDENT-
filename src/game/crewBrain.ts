import {
  CREW_MANIFEST,
  type ChatTarget,
  type GamePhase,
  type ShuttleTaskState,
  type SquadMemberId,
  type SquadStance,
} from './types';

export interface CrewChatContext {
  phase: GamePhase;
  playerName: string;
  wave: number;
  enemiesRemaining: number;
  health: number;
  shield: number;
  kills: number;
  shuttleTasks: ShuttleTaskState[];
  nearbyCrewmate: SquadMemberId | null;
  stances: Record<SquadMemberId, SquadStance>;
}

export interface CrewReply {
  responderId: SquadMemberId;
  text: string;
  stanceUpdate?: SquadStance;
  applyToAll?: boolean;
}

const VOICE_BIOS: Record<
  SquadMemberId,
  {
    greet: string[];
    shuttle: string[];
    combat: string[];
    follow: string[];
    hold: string[];
    aggressive: string[];
    lore: string[];
    joke: string[];
  }
> = {
  caseoh: {
    greet: [
      'Yo! CaseOh here — armored up and ready to pancake some Keis!',
      'What’s good! Stay behind my heavy suit if things get spicy.',
      'Hey! Careful with the zero-G snacks, I’m guarding the whole payload bay.',
    ],
    shuttle: [
      'Shuttle’s rumbling steady. Let’s knock out those stations before Jupiter pulls us in!',
      'Don’t blame me if the Space Shuttle feels heavy — I’m carrying extra railgun cells for the squad!',
    ],
    combat: [
      'Keis are ugly up close! Keep blasting their glowing cores!',
      'I’m laying down heavy suppressive fire — nobody touches this crew!',
    ],
    follow: [
      'Roger that! Moving right beside you — heavy backup incoming!',
      'On your six! Let’s roll together and clear these ice ridges!',
    ],
    hold: [
      'Locking boots to the Europa ice! Holding this perimeter line!',
      'Standing ground right here by the shuttle wreckage!',
    ],
    aggressive: [
      'CHARGE! Pushing straight into the Kei swarm — watch this!',
      'Full throttle forward! Those Keis aren’t ready for heavy payload!',
    ],
    lore: [
      'Jupiter 2011 mission was supposed to be routine orbiter recon until those red rifts opened over Europa!',
      'Even after the Space Shuttle crashed into the ice ridge, the hull held together enough for our armory!',
    ],
    joke: [
      'Bro did you just call the Space Shuttle overweight? That’s pure muscle and titanium plating!',
      'Even a Kei Overlord backs up when I stomp across the ice!',
    ],
  },
  joe: {
    greet: [
      'Joe on comms. All orbital vectors and helmet telemetry look sharp.',
      'Copy that! Watching our sector — tell me if you need nav or squad formation updates.',
    ],
    shuttle: [
      'Earth boosters separated clean. Check the Flight Deck Holo-Nav and the aft stations so we can clear the burn.',
      'Trajectory to Jupiter is locked — just finish the remaining shuttle calibration panels!',
    ],
    combat: [
      'Watch the flanks! Kei Spitters shoot purple plasma from long range.',
      'Stay mobile and use the shuttle hull for cover when your Cryo Shield recharges!',
    ],
    follow: [
      'Copy, falling in beside you. Matching your pace!',
      'Forming up on your position — eyes forward!',
    ],
    hold: [
      'Holding our current defensive sector. Keeping comms clear.',
      'Roger, anchoring perimeter defense right here.',
    ],
    aggressive: [
      'Advancing to intercept! Engaging closest Kei targets!',
      'Copy, pushing the frontline forward — cover our flank!',
    ],
    lore: [
      'It’s 2011 and NASA cleared our Space Shuttle for deep-space slingshot to Jupiter’s icy moon Europa.',
      'Those dimensional rifts popped out right as our landing skids touched down. Stay sharp!',
    ],
    joke: [
      'I calculated a 99.8% chance we survive this — and 0.2% that CaseOh eats all the cryo rations.',
      'Best pilot in the Jovian sector, even when landing sideways on an ice sheet!',
    ],
  },
  darrin: {
    greet: [
      'Darrin checking in! Thrusters, cryo-seals, and pulse rifles are tuned to perfection.',
      'Hey teammate! Need an engineering check or weapon backup?',
    ],
    shuttle: [
      'Head over to the Port Cryo-Bus Bay or Starboard O2 rack if any gauges are still amber.',
      'External tank drop was textbook. Just finish prepping the armory and coolant lines!',
    ],
    combat: [
      'My Rail Cannon punches right through armored Kei Overlords — save heavy rounds for the boss!',
      'Check those glowing supply crates near the crashed shuttle if you run low on ammo or armor!',
    ],
    follow: [
      'Right behind you! Keeping your shield sensors covered!',
      'Moving with you — let’s sweep the ridge together!',
    ],
    hold: [
      'Digging in! Setting defensive crossfire from here!',
      'Holding position near the shuttle reactors!',
    ],
    aggressive: [
      'Overclocking suit thrusters and pushing forward!',
      'Advancing on the Kei rifts — time to shut them down!',
    ],
    lore: [
      'We modified a NASA Space Shuttle with deep-space cryo boosters just to make it from Earth to Jupiter in 2011.',
      'The heat tiles survived reentry and Europa crash impact — best bird NASA ever flew.',
    ],
    joke: [
      'If something sparks, hit it with wrench calibration or shoot it with a Pulse Rifle. Works every time.',
      'Keis hate two things: sub-zero Europa winds and my calibrated plasma coils.',
    ],
  },
  kreekcraft: {
    greet: [
      'Yo what’s up! KreekCraft on recon — spotting every Kei before they blink!',
      'Let’s go!! Squad comms loud and clear, ready to clutch this!',
    ],
    shuttle: [
      'Bro this Space Shuttle interior is sick! Don’t forget to unlock the Aft Airlock Armory before we hit Europa!',
      'We’re floating past Jupiter soon — get all green checkmarks locked in!',
    ],
    combat: [
      'WATCH OUT behind the ice rocks! Purple Kei Spitters love sneaking up!',
      'Huge shots! Keep strafing and hit R to reload between bursts!',
    ],
    follow: [
      'Bet! Running right next to you — duo clutch mode!',
      'On your wing! Let’s wipe this wave together!',
    ],
    hold: [
      'Locked down! Watching the perimeter like a hawk!',
      'Staying put right here, calling out every portal!',
    ],
    aggressive: [
      'RUSHING IN! Taking down those Keis head-on!',
      'Full send!! Pushing straight at the enemy wave!',
    ],
    lore: [
      'Nobody on Earth knows what happened in Jupiter 2011 except us — we ARE the Europa squad!',
      'First the boosters blew off in orbit, then we crashed on Europa, then Keis spawned out of nowhere!',
    ],
    joke: [
      'Chat is going wild right now watching us fight alien Keis on Europa!',
      'One tap with the Rail Cannon — boom, clipped!',
    ],
  },
  oalgo: {
    greet: [
      'O Algo online. Suit vitals synced, visor radar active.',
      'Telemetry clear! Ask me for wave counts, task progress, or squad orders anytime.',
    ],
    shuttle: [
      'Telemetry shows all shuttle stations mapped on your checklist. Walk up and hold E or click to calibrate.',
      'Atmospheric O2 and coolant routing must hit 100% before we initiate Europa descent.',
    ],
    combat: [
      'Scanning Europa ice plain: keep moving to dodge magenta Kei orbs!',
      'Target priority updated: eliminate Stalkers first before Overlords close the distance.',
    ],
    follow: [
      'Escort protocol engaged. Matching your coordinates.',
      'Following your lead — tactical sensors locked onto your beacon.',
    ],
    hold: [
      'Perimeter anchor confirmed. Holding sector coordinates.',
      'Defensive grid active at current station.',
    ],
    aggressive: [
      'Offensive intercept enabled. Advancing toward nearest Kei signature.',
      'Engaging forward assault vector!',
    ],
    lore: [
      '2011 mission logs flagged an anomalous energy spike beneath Europa’s frozen crust — those are the Kei rifts.',
      'Data recorders inside our crashed Space Shuttle are still transmitting distress pings to Earth.',
    ],
    joke: [
      'My telemetry confirms CaseOh’s footsteps register as minor Europa moonquakes.',
      'Probability of awesome comeback: 100%. Keep firing!',
    ],
  },
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function resolveTargetCrewmate(
  rawText: string,
  explicitTarget: ChatTarget,
  nearby: SquadMemberId | null,
): SquadMemberId {
  if (explicitTarget !== 'all') return explicitTarget;
  const lower = rawText.toLowerCase();
  if (lower.includes('caseoh') || lower.includes('case')) return 'caseoh';
  if (lower.includes('joe')) return 'joe';
  if (lower.includes('darrin')) return 'darrin';
  if (lower.includes('kreek')) return 'kreekcraft';
  if (lower.includes('algo')) return 'oalgo';
  if (nearby) return nearby;
  const ids: SquadMemberId[] = ['joe', 'caseoh', 'kreekcraft', 'darrin', 'oalgo'];
  return pickRandom(ids);
}

export function generateCrewReply(
  rawText: string,
  explicitTarget: ChatTarget,
  ctx: CrewChatContext,
): CrewReply {
  const responderId = resolveTargetCrewmate(rawText, explicitTarget, ctx.nearbyCrewmate);
  const bio = VOICE_BIOS[responderId];
  const lower = rawText.toLowerCase().trim();
  const applyToAll = explicitTarget === 'all' && !lower.match(/\b(caseoh|case|joe|darrin|kreek|kreekcraft|algo)\b/);

  // Tactical Squad Stance Commands
  if (/(follow|with me|on me|regroup|come here|stick close|cover me)/.test(lower)) {
    return { responderId, text: pickRandom(bio.follow), stanceUpdate: 'follow', applyToAll };
  }
  if (/(hold|stay|defend|guard|stop|wait here)/.test(lower)) {
    return { responderId, text: pickRandom(bio.hold), stanceUpdate: 'hold', applyToAll };
  }
  if (/(attack|push|charge|rush|hunt|aggressive|kill)/.test(lower)) {
    return { responderId, text: pickRandom(bio.aggressive), stanceUpdate: 'aggressive', applyToAll };
  }

  // Contextual Status Report
  if (/(status|report|how many|left|health|ammo|task|what do|where)/.test(lower)) {
    if (
      ctx.phase === 'shuttle_tasks' ||
      ctx.phase === 'ch2_ship_tasks' ||
      ctx.phase === 'ch2_base_tasks' ||
      ctx.phase === 'ch7_p1_hq_tasks'
    ) {
      const pending = ctx.shuttleTasks.filter((t) => !t.completed);
      const areaLabel =
        ctx.phase === 'ch7_p1_hq_tasks'
          ? 'Space HQ & New Spaceship'
          : ctx.phase === 'ch2_ship_tasks'
            ? 'Starship & EVA'
            : ctx.phase === 'ch2_base_tasks'
              ? 'Ares-01 Mars Base'
              : 'Shuttle';
      if (pending.length === 0) {
        return {
          responderId,
          text: `All ${ctx.shuttleTasks.length} ${areaLabel} tasks are complete! Brace for the next phase!`,
        };
      }
      const next = pending[0];
      return {
        responderId,
        text: `We have ${pending.length} ${areaLabel} task${pending.length > 1 ? 's' : ''} left. Head to ${next.stationLabel} to ${next.title.toLowerCase()}!`,
      };
    }
    if (ctx.phase === 'playing' || ctx.phase === 'ch2_combat') {
      const hpNote =
        ctx.health < 45
          ? 'Your suit health is low — grab a green Med Crate nearby!'
          : `You’re at ${Math.round(ctx.health)} HP and ${Math.round(ctx.shield)} shield.`;
      return {
        responderId,
        text: `Wave ${ctx.wave} in progress — ${ctx.enemiesRemaining} Keis left and you have ${ctx.kills} kills! ${hpNote}`,
      };
    }
  }

  // Lore / Story / Keis / Shuttle / Mars / Nordics questions
  if (/(2011|jupiter|europa|mars|ares|starship|shuttle|nasa|crash|kei|keis|alien|booster|story|incident|nordic|nordics|merica|telescope|gravity|water|blueprint|paper)/.test(lower)) {
    if (ctx.phase.startsWith('ch7_')) {
      return {
        responderId,
        text: 'The Nordics hijacked every Earth TV from Planet Merica and blew up our space telescope—we’re building a brand-new spaceship with calibrated artificial gravity and water supply right now!',
      };
    }
    if (ctx.phase.startsWith('ch2_')) {
      return {
        responderId,
        text: 'Chapter 2 took us from Earth Starbase straight to Ares-01 on Mars — and now the Keis followed us here too!',
      };
    }
    return { responderId, text: pickRandom(bio.lore) };
  }

  // Humor / Banter
  if (/(joke|funny|lol|haha|bro|eat|heavy|weight|food|seed|plant)/.test(lower)) {
    if (ctx.phase === 'ch2_ship_tasks') {
      return {
        responderId,
        text: 'Don’t forget the Galley rations and Mars hydro-seeds inside before stepping outside onto the Raptor engine catwalk!',
      };
    }
    return { responderId, text: pickRandom(bio.joke) };
  }

  // Greeting / Direct chat
  if (/(^|\b)(hi|hey|hello|yo|sup|whats up|what's up|ready|team)(\b|$)/.test(lower)) {
    return { responderId, text: pickRandom(bio.greet) };
  }

  // Phase-specific smart fallback
  if (ctx.phase === 'ch7_p1_hq_tasks') {
    return {
      responderId,
      text: 'Help us design the spaceship, inspect the paper blueprint for mistakes and approve it, install the parts, then board the ramp to test artificial gravity and water supply!',
    };
  }
  if (ctx.phase === 'shuttle_tasks') {
    return { responderId, text: pickRandom(bio.shuttle) };
  }
  if (ctx.phase === 'ch2_ship_tasks') {
    return {
      responderId,
      text: 'Finish eating at the Galley, planting the Mars seeds, and step out the airlock to inspect the hull & Raptor engines!',
    };
  }
  if (ctx.phase === 'ch2_base_tasks') {
    return {
      responderId,
      text: 'Ares-01 Mars Base is looking futuristic! Let’s power up the Fusion Core, Airlock, Armory, and Radar!',
    };
  }
  if (ctx.phase === 'playing' || ctx.phase === 'ch2_combat') {
    return { responderId, text: pickRandom(bio.combat) };
  }

  const memberName = CREW_MANIFEST.find((m) => m.id === responderId)?.name || 'Crew';
  return {
    responderId,
    text: `${memberName} copies: "${rawText.slice(0, 60)}" — ready when you are, Captain!`,
  };
}
