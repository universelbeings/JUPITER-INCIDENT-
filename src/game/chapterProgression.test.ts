import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CHAPTER_IDS,
  CHAPTER_UNLOCK_ALL_CODE,
  completeChapter,
  createInitialChapterProgress,
  isChapterUnlocked,
  resetChapterProgress,
  sanitizeChapterProgress,
  tryUnlockAllWithCode,
} from './chapterProgression.ts';

test('fresh progression only has Chapter 1 unlocked and Chapters 2-7 locked', () => {
  const state = createInitialChapterProgress();
  assert.equal(state.highestUnlockedChapter, 1);
  assert.deepEqual(state.completedChapters, []);
  assert.equal(state.unlockedAllByCode, false);

  assert.equal(isChapterUnlocked(state, 1), true);
  for (const ch of [2, 3, 4, 5, 6, 7] as const) {
    assert.equal(isChapterUnlocked(state, ch), false, `Chapter ${ch} should start locked`);
  }
});

test('completing each chapter sequentially unlocks only the next chapter', () => {
  let state = createInitialChapterProgress();

  state = completeChapter(state, 1);
  assert.equal(state.highestUnlockedChapter, 2);
  assert.deepEqual(state.completedChapters, [1]);
  assert.equal(isChapterUnlocked(state, 2), true);
  assert.equal(isChapterUnlocked(state, 3), false);

  state = completeChapter(state, 2);
  assert.equal(state.highestUnlockedChapter, 3);
  assert.equal(isChapterUnlocked(state, 3), true);
  assert.equal(isChapterUnlocked(state, 4), false);

  for (const ch of [3, 4, 5, 6, 7] as const) {
    state = completeChapter(state, ch);
  }
  assert.equal(state.highestUnlockedChapter, 7);
  assert.deepEqual(state.completedChapters, [...ALL_CHAPTER_IDS]);
  for (const ch of ALL_CHAPTER_IDS) {
    assert.equal(isChapterUnlocked(state, ch), true);
  }
});

test('entering code 2480 unlocks all 7 chapters immediately while invalid codes keep chapters locked', () => {
  const initial = createInitialChapterProgress();

  const bad1 = tryUnlockAllWithCode(initial, '');
  assert.equal(bad1.unlocked, false);
  assert.equal(isChapterUnlocked(bad1.state, 2), false);

  const bad2 = tryUnlockAllWithCode(initial, '1234');
  assert.equal(bad2.unlocked, false);
  assert.equal(isChapterUnlocked(bad2.state, 7), false);

  const good = tryUnlockAllWithCode(initial, ` ${CHAPTER_UNLOCK_ALL_CODE} `);
  assert.equal(good.unlocked, true);
  assert.equal(good.state.unlockedAllByCode, true);
  assert.equal(good.state.highestUnlockedChapter, 7);
  for (const ch of ALL_CHAPTER_IDS) {
    assert.equal(isChapterUnlocked(good.state, ch), true, `Chapter ${ch} should unlock after 2480`);
  }
});

test('resetChapterProgress restores Chapter-1-only lock state and sanitizeChapterProgress validates persisted data', () => {
  const unlocked = tryUnlockAllWithCode(createInitialChapterProgress(), '2480').state;
  const reset = resetChapterProgress();
  assert.equal(reset.highestUnlockedChapter, 1);
  assert.equal(reset.unlockedAllByCode, false);
  assert.equal(isChapterUnlocked(reset, 2), false);

  const restored = sanitizeChapterProgress({
    highestUnlockedChapter: 2,
    completedChapters: [1, 3, 99, 'bad'],
    unlockedAllByCode: false,
  });
  assert.equal(restored.highestUnlockedChapter, 4);
  assert.deepEqual(restored.completedChapters, [1, 3]);
  assert.equal(isChapterUnlocked(restored, 4), true);
  assert.equal(isChapterUnlocked(restored, 5), false);

  assert.deepEqual(sanitizeChapterProgress(unlocked), unlocked);
  assert.deepEqual(sanitizeChapterProgress(null), createInitialChapterProgress());
});
