import type { ChapterId, ChapterProgressState } from './types.ts';

export const CHAPTER_UNLOCK_ALL_CODE = '2480';
export const CHAPTER_PROGRESS_STORAGE_KEY = 'jupiter_2011_chapter_progress_v1';
export const ALL_CHAPTER_IDS: readonly ChapterId[] = [1, 2, 3, 4, 5, 6, 7];

export function createInitialChapterProgress(): ChapterProgressState {
  return {
    highestUnlockedChapter: 1,
    completedChapters: [],
    unlockedAllByCode: false,
  };
}

export function isValidChapterId(value: unknown): value is ChapterId {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 7;
}

export function sanitizeChapterProgress(raw: unknown): ChapterProgressState {
  const fallback = createInitialChapterProgress();
  if (!raw || typeof raw !== 'object') return fallback;

  const obj = raw as Partial<ChapterProgressState>;
  const completedSet = new Set<ChapterId>();
  if (Array.isArray(obj.completedChapters)) {
    for (const ch of obj.completedChapters) {
      if (isValidChapterId(ch)) {
        completedSet.add(ch);
      }
    }
  }

  let highest: ChapterId = isValidChapterId(obj.highestUnlockedChapter)
    ? obj.highestUnlockedChapter
    : 1;

  for (const ch of completedSet) {
    const nextChapter = Math.min(7, ch + 1) as ChapterId;
    if (nextChapter > highest) {
      highest = nextChapter;
    }
  }

  const unlockedAllByCode = Boolean(obj.unlockedAllByCode);
  const completedChapters = ALL_CHAPTER_IDS.filter((ch) => completedSet.has(ch));

  return {
    highestUnlockedChapter: highest,
    completedChapters,
    unlockedAllByCode,
  };
}

export function isChapterUnlocked(state: ChapterProgressState, chapter: ChapterId): boolean {
  if (chapter === 1) return true;
  if (state.unlockedAllByCode) return true;
  return chapter <= state.highestUnlockedChapter;
}

export function completeChapter(
  state: ChapterProgressState,
  completedChapter: ChapterId,
): ChapterProgressState {
  const completedSet = new Set<ChapterId>(state.completedChapters);
  completedSet.add(completedChapter);
  const nextChapter = Math.min(7, completedChapter + 1) as ChapterId;
  const highestUnlockedChapter = (
    nextChapter > state.highestUnlockedChapter ? nextChapter : state.highestUnlockedChapter
  ) as ChapterId;

  return {
    highestUnlockedChapter,
    completedChapters: ALL_CHAPTER_IDS.filter((ch) => completedSet.has(ch)),
    unlockedAllByCode: state.unlockedAllByCode,
  };
}

export function tryUnlockAllWithCode(
  state: ChapterProgressState,
  rawCode: string,
): { state: ChapterProgressState; unlocked: boolean } {
  const normalized = rawCode.trim();
  if (normalized !== CHAPTER_UNLOCK_ALL_CODE) {
    return { state, unlocked: false };
  }
  return {
    state: {
      highestUnlockedChapter: 7,
      completedChapters: [...state.completedChapters],
      unlockedAllByCode: true,
    },
    unlocked: true,
  };
}

export function resetChapterProgress(): ChapterProgressState {
  return createInitialChapterProgress();
}
