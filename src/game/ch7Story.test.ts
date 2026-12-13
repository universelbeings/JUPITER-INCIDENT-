import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CH7_ENDING_DURATION,
  CH7_ENDING_TITLE,
  CH7_NORDICS_MONOLOGUE,
  CH7_STORY_DURATION,
  CH7_SUBTITLE_TEXT,
  CH7_TELESCOPE_LAST_MESSAGE,
  CH7_TITLE_TEXT,
  getCh7EndingBeat,
  getCh7FloorHeightAt,
  getCh7StoryBeat,
  INITIAL_CH7_P1_TASKS,
} from './ch7Story';

test('Chapter 7 Part 1 title card copy uses exact requested text', () => {
  assert.equal(CH7_TITLE_TEXT, 'CHAPTER 7 PART 1');
  assert.equal(CH7_SUBTITLE_TEXT, 'THE NORDICS ARC');
  const beat = getCh7StoryBeat(1.5);
  assert.equal(beat.act, 'ch7_title_card');
  assert.ok(beat.caption.text.includes('CHAPTER 7 PART 1'));
  assert.ok(beat.caption.text.includes('THE NORDICS ARC'));
});

test('Chapter 7 story progresses through normal TV -> flicker -> Nordics analog horror -> city panic -> Space HQ telescope -> destruction -> discussion', () => {
  const normal = getCh7StoryBeat(6.0);
  assert.equal(normal.act, 'ch7_city_tv_normal');
  assert.equal(normal.tvMode, 'normal');

  const flicker = getCh7StoryBeat(10.5);
  assert.equal(flicker.act, 'ch7_tv_flicker_in');
  assert.equal(flicker.tvMode, 'flicker');

  const hijack = getCh7StoryBeat(15.0);
  assert.equal(hijack.act, 'ch7_nordics_hijack');
  assert.equal(hijack.tvMode, 'analog_horror');
  assert.equal(hijack.caption.speaker, 'NORDICS');
  assert.equal(hijack.caption.text, CH7_NORDICS_MONOLOGUE);
  assert.ok(hijack.caption.text.includes('SUPREME BEINGS OF THE PLANER MERICA'));
  assert.ok(hijack.caption.text.includes('COUNT YOUR LAST DAYS.'));

  const panic = getCh7StoryBeat(26.5);
  assert.equal(panic.act, 'ch7_city_panic');
  assert.equal(panic.tvMode, 'normal');

  const telescope = getCh7StoryBeat(31.0);
  assert.equal(telescope.act, 'ch7_hq_telescope');
  assert.equal(telescope.tvMode, 'telescope_ok');

  const attack = getCh7StoryBeat(35.0);
  assert.equal(attack.act, 'ch7_telescope_destroyed');
  assert.equal(attack.tvMode, 'telescope_attack');

  const lost = getCh7StoryBeat(37.0);
  assert.equal(lost.act, 'ch7_telescope_destroyed');
  assert.equal(lost.tvMode, 'telescope_lost');
  assert.ok(lost.caption.text.includes(CH7_TELESCOPE_LAST_MESSAGE));
  assert.equal(CH7_TELESCOPE_LAST_MESSAGE, 'MAYBE ITS OVER FOR US');

  const discuss = getCh7StoryBeat(40.0);
  assert.equal(discuss.act, 'ch7_crew_discuss');
  assert.ok(CH7_STORY_DURATION > 40);
});

test('Chapter 7 Part 1 defines all 5 spaceship building & interior testing tasks', () => {
  assert.equal(INITIAL_CH7_P1_TASKS.length, 5);
  const ids = INITIAL_CH7_P1_TASKS.map((t) => t.id);
  assert.deepEqual(ids, [
    'ch7_design_ship',
    'ch7_inspect_paper',
    'ch7_fix_parts',
    'ch7_test_gravity',
    'ch7_test_water',
  ]);
  for (const task of INITIAL_CH7_P1_TASKS) {
    assert.equal(task.completed, false);
    assert.equal(task.progress, 0);
  }
  // Gravity & water supply stations must be placed inside the spaceship bay (y > 1.5, z >= 5)
  const grav = INITIAL_CH7_P1_TASKS[3];
  const water = INITIAL_CH7_P1_TASKS[4];
  assert.ok(grav.position[2] >= 5.0 && grav.position[1] > 1.5);
  assert.ok(water.position[2] >= 8.0 && water.position[1] > 1.5);
});

test('Chapter 7 Part 1 ending reaches PART 2 COMING SOON and walkable ramp smoothly climbs into spaceship', () => {
  const ready = getCh7EndingBeat(2.0);
  assert.equal(ready.act, 'ch7_ship_ready');
  const soon = getCh7EndingBeat(6.5);
  assert.equal(soon.act, 'ch7_part2_coming_soon');
  assert.equal(CH7_ENDING_TITLE, 'PART 2 COMING SOON');
  assert.ok(soon.caption.text.includes('PART 2 COMING SOON'));
  assert.ok(CH7_ENDING_DURATION >= 8.0);

  // Walkable floor check from Space HQ deck up boarding ramp onto spaceship deck
  assert.equal(getCh7FloorHeightAt(0, 0), 0);
  const midRamp = getCh7FloorHeightAt(0, 2.05);
  assert.ok(midRamp > 0.2 && midRamp < 0.45);
  assert.equal(getCh7FloorHeightAt(0, 6.0), 0.65);
});
