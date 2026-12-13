import { INITIAL_CH7_P1_TASKS, type Ch7EndingAct, type Ch7Part1StoryAct, type StoryCaption } from './types.ts';

export { INITIAL_CH7_P1_TASKS };

export const CH7_TITLE_TEXT = 'CHAPTER 7 PART 1';
export const CH7_SUBTITLE_TEXT = 'THE NORDICS ARC';

export const CH7_NORDICS_MONOLOGUE =
  "HUMANS, WE NORDICS, THE SUPREME BEINGS OF THE PLANER MERICA, WE'VE SEEN YOU GROW FROM STONE AGE, AND NOW. YOU'VE GROWN INTO A CIVILIZATION POWERFUL ENOUGH TO EQUAL US, WE NORDICS HAVE NOW DECIDED TO ERASE YOU'RE BEING FROM THE UNIVERSE, BECAUSE, WE ARE THE SUPREME BEINGS, AND AS YOU'RE GROWING, WE CAN'T LET YOU EQUAL TO US, WE'RE THE ONLY ONES, WHO WILL RULE, THE UNIVERSE, COUNT YOUR LAST DAYS.";

export const CH7_TELESCOPE_LAST_MESSAGE = 'MAYBE ITS OVER FOR US';
export const CH7_ENDING_TITLE = 'PART 2 COMING SOON';

export const CH7_STORY_DURATION = 43.0;
export const CH7_ENDING_DURATION = 9.5;

export interface Ch7StoryBeat {
  act: Ch7Part1StoryAct;
  location: string;
  tvMode: 'normal' | 'flicker' | 'analog_horror' | 'telescope_ok' | 'telescope_attack' | 'telescope_lost';
  caption: StoryCaption;
}

export function getCh7StoryBeat(t: number): Ch7StoryBeat {
  if (t < 4.0) {
    return {
      act: 'ch7_title_card',
      location: 'CHAPTER 7 PART 1 · THE NORDICS ARC',
      tvMode: 'normal',
      caption: {
        speaker: 'Transmission',
        role: 'Earth Broadcast Network',
        accentColor: '#22C55E',
        text: `${CH7_TITLE_TEXT} — ${CH7_SUBTITLE_TEXT}`,
      },
    };
  }
  if (t < 9.5) {
    return {
      act: 'ch7_city_tv_normal',
      location: 'Earth City Plaza · Normal TV Broadcast (2m Elapsed)',
      tvMode: 'normal',
      caption: {
        speaker: 'City Broadcast',
        role: 'Starlight Entertainment Channel',
        accentColor: '#38BDF8',
        text: 'Normal people in the cities watched their evening entertainment channel peacefully for two minutes—until the screen began to distort...',
      },
    };
  }
  if (t < 11.8) {
    return {
      act: 'ch7_tv_flicker_in',
      location: 'Earth City Plaza · Broadcast Signal Hijacked!',
      tvMode: 'flicker',
      caption: {
        speaker: 'Emergency Static',
        role: 'Analog Hijack Override',
        accentColor: '#EF4444',
        text: 'Every television in the city suddenly flickered violently with static—an unknown alien signal from Planet Merica broke through!',
      },
    };
  }
  if (t < 25.0) {
    return {
      act: 'ch7_nordics_hijack',
      location: 'NORDICS Analog Horror Transmission · Planet Merica',
      tvMode: 'analog_horror',
      caption: {
        speaker: 'NORDICS',
        role: 'Supreme Beings of Planet Merica',
        accentColor: '#22C55E',
        text: CH7_NORDICS_MONOLOGUE,
      },
    };
  }
  if (t < 29.0) {
    return {
      act: 'ch7_city_panic',
      location: 'Earth City Plaza · Frightened Citizens Talking',
      tvMode: 'normal',
      caption: {
        speaker: 'Frightened Citizen',
        role: 'City Crowd',
        accentColor: '#F59E0B',
        text: 'The TV flickered right back to the normal entertainment channel... Everyone in the city was terrified and talking to each other: "Did you hear that?! The Nordics are coming to erase us!"',
      },
    };
  }
  if (t < 34.0) {
    return {
      act: 'ch7_hq_telescope',
      location: 'Space HQ · Deep Space Orbital Telescope Feed',
      tvMode: 'telescope_ok',
      caption: {
        speaker: 'Joe',
        role: 'Space HQ Monitor',
        accentColor: '#38BDF8',
        text: 'Inside Space HQ, everyone is scanning deep space through our orbital space telescope on the main screen—Wait, what is that warping in?!',
      },
    };
  }
  if (t < 38.5) {
    return {
      act: 'ch7_telescope_destroyed',
      location: 'Space HQ · Telescope Destroyed by Nordics Warship!',
      tvMode: t < 35.6 ? 'telescope_attack' : 'telescope_lost',
      caption: {
        speaker: 'Telescope Final Ping',
        role: 'Destroyed Orbital Probe',
        accentColor: '#EF4444',
        text: `An ultra-advanced NORDICS spaceship obliterated our space telescope! The last message on the TV screen reads: "${CH7_TELESCOPE_LAST_MESSAGE}"`,
      },
    };
  }
  return {
    act: 'ch7_crew_discuss',
    location: 'Space HQ · Emergency Crew Briefing & Ship Hangar',
    tvMode: 'telescope_lost',
    caption: {
      speaker: 'CaseOh',
      role: 'Heavy Payload Specialist',
      accentColor: '#F97316',
      text: 'The telescope is gone, but we are NOT giving up! Squad—design a brand-new spaceship, inspect every mistake on paper, fit the parts, and test artificial gravity and water supply!',
    },
  };
}

export function getCh7EndingBeat(t: number): {
  act: Ch7EndingAct;
  location: string;
  caption: StoryCaption;
} {
  if (t < 4.5) {
    return {
      act: 'ch7_ship_ready',
      location: 'Space HQ Hangar · New Spaceship Complete',
      caption: {
        speaker: 'Darrin',
        role: 'Propulsion Engineer',
        accentColor: '#22C55E',
        text: 'Blueprint approved, parts locked in, artificial gravity calibrated, and water supply pressurized! Our new spaceship is ready for the Nordics!',
      },
    };
  }
  return {
    act: 'ch7_part2_coming_soon',
    location: 'CHAPTER 7 PART 1 COMPLETE · PART 2 COMING SOON',
    caption: {
      speaker: 'Space Command',
      role: 'THE NORDICS ARC',
      accentColor: '#22C55E',
      text: `End of Chapter 7 Part 1 — ${CH7_ENDING_TITLE}`,
    },
  };
}

export function getCh7FloorHeightAt(x: number, z: number): number {
  // Space HQ floor sits at y = 0; boarding ramp rises smoothly into the spaceship deck (y = 0.65)
  if (Math.abs(x) <= 1.7 && z >= 1.1 && z <= 3.0) {
    const t = Math.max(0, Math.min(1, (z - 1.1) / 1.9));
    return t * 0.65;
  }
  if (Math.abs(x) <= 3.1 && z > 3.0 && z <= 10.6) {
    return 0.65;
  }
  return 0;
}
