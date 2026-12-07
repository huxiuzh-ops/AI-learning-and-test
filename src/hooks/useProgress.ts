import { useEffect, useState } from 'react';
import type { LevelHomeworkDraft } from '../config/site';
import { ALL_LEVELS } from '../data/curriculum';

export type AppTheme = 'light' | 'dark';

export interface SingleLevelProgress {
  sandboxTried: boolean;
  quizScore: number;
  quizPassed: boolean;
  submitted: boolean;
  xp: number; // 0 ~ 100
  draft: LevelHomeworkDraft;
}

export interface LearningProgress {
  theme: AppTheme;
  levels: Record<number, SingleLevelProgress>;
}

const STORAGE_KEY = 'ai-learning-and-test:progress:v4';

export const EMPTY_DRAFT: LevelHomeworkDraft = {
  nickname: '',
  scene: '',
  before: '',
  after: '',
  reflection: '',
};

export function createDefaultLevelProgress(): SingleLevelProgress {
  return {
    sandboxTried: false,
    quizScore: 0,
    quizPassed: false,
    submitted: false,
    xp: 0,
    draft: { ...EMPTY_DRAFT },
  };
}

function calcLevelXp(item: SingleLevelProgress): SingleLevelProgress {
  let xp = 0;
  if (item.sandboxTried) xp += 20;
  if (item.quizPassed) xp += 40;
  if (item.submitted) xp += 40;
  return { ...item, xp };
}

function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { theme: 'light', levels: {} };
    }
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      levels: parsed.levels ?? {},
    };
  } catch {
    return { theme: 'light', levels: {} };
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<LearningProgress>(loadProgress);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // 忽略隐私模式存储限制
    }
  }, [progress]);

  const getLevelProgress = (levelId: number): SingleLevelProgress => {
    const saved = progress.levels[levelId];
    if (!saved) return createDefaultLevelProgress();
    return {
      ...createDefaultLevelProgress(),
      ...saved,
      draft: { ...EMPTY_DRAFT, ...(saved.draft ?? {}) },
    };
  };

  const updateLevel = (
    levelId: number,
    updater: (prev: SingleLevelProgress) => SingleLevelProgress,
  ) => {
    setProgress((prev) => {
      const current = prev.levels[levelId] ?? createDefaultLevelProgress();
      const merged: SingleLevelProgress = {
        ...createDefaultLevelProgress(),
        ...current,
        draft: { ...EMPTY_DRAFT, ...(current.draft ?? {}) },
      };
      const nextItem = calcLevelXp(updater(merged));
      return {
        ...prev,
        levels: {
          ...prev.levels,
          [levelId]: nextItem,
        },
      };
    });
  };

  const toggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  const markSandboxTried = (levelId: number) => {
    updateLevel(levelId, (prev) => ({ ...prev, sandboxTried: true }));
  };

  const recordQuizResult = (levelId: number, score: number, passed: boolean) => {
    updateLevel(levelId, (prev) => ({
      ...prev,
      quizScore: Math.max(prev.quizScore, score),
      quizPassed: prev.quizPassed || passed,
    }));
  };

  const markHomeworkSubmitted = (levelId: number) => {
    updateLevel(levelId, (prev) => ({ ...prev, submitted: true }));
  };

  const updateHomeworkDraft = (
    levelId: number,
    patch: Partial<LevelHomeworkDraft>,
  ) => {
    updateLevel(levelId, (prev) => ({
      ...prev,
      draft: { ...prev.draft, ...patch },
    }));
  };

  const totalXp = ALL_LEVELS.reduce(
    (sum, level) => sum + (progress.levels[level.id]?.xp ?? 0),
    0,
  );
  const maxTotalXp = ALL_LEVELS.length * 100;
  const clearedLevelsCount = ALL_LEVELS.filter(
    (level) => (progress.levels[level.id]?.xp ?? 0) >= 60,
  ).length;

  // 下一个推荐闯的关卡（从第 0 关起手开始推荐第一个尚未掌握的关卡）
  const nextRecommendedLevelId =
    ALL_LEVELS.find((l) => (progress.levels[l.id]?.xp ?? 0) < 60)?.id ?? 0;

  return {
    progress,
    totalXp,
    maxTotalXp,
    clearedLevelsCount,
    nextRecommendedLevelId,
    getLevelProgress,
    toggleTheme,
    markSandboxTried,
    recordQuizResult,
    markHomeworkSubmitted,
    updateHomeworkDraft,
  };
}
