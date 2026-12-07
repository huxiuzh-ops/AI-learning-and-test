import { useEffect, useState } from 'react';
import type { Level1HomeworkDraft } from '../config/site';

export type AppTheme = 'light' | 'dark';

export interface LearningProgress {
  theme: AppTheme;
  level1SandboxTried: boolean;
  level1QuizScore: number;
  level1QuizPassed: boolean;
  level1Submitted: boolean;
  xp: number;
  homeworkDraft: Level1HomeworkDraft;
}

// 升级存储版本，确保默认展示全新的清透浅色液态玻璃主题
const STORAGE_KEY = 'ai-learning-and-test:progress:v2';

const DEFAULT_PROGRESS: LearningProgress = {
  theme: 'light',
  level1SandboxTried: false,
  level1QuizScore: 0,
  level1QuizPassed: false,
  level1Submitted: false,
  xp: 0,
  homeworkDraft: {
    nickname: '',
    scene: '',
    badPrompt: '',
    goodPrompt: '',
    reflection: '',
  },
};

function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      homeworkDraft: {
        ...DEFAULT_PROGRESS.homeworkDraft,
        ...(parsed.homeworkDraft ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<LearningProgress>(loadProgress);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // 忽略隐私模式下的存储异常
    }
  }, [progress]);

  const recalcXp = (next: LearningProgress): LearningProgress => {
    let xp = 0;
    if (next.level1SandboxTried) xp += 20;
    if (next.level1QuizPassed) xp += 40;
    if (next.level1Submitted) xp += 40;
    return { ...next, xp };
  };

  const toggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  const markSandboxTried = () => {
    setProgress((prev) => {
      if (prev.level1SandboxTried) return prev;
      return recalcXp({ ...prev, level1SandboxTried: true });
    });
  };

  const recordQuizResult = (score: number, passed: boolean) => {
    setProgress((prev) =>
      recalcXp({
        ...prev,
        level1QuizScore: Math.max(prev.level1QuizScore, score),
        level1QuizPassed: prev.level1QuizPassed || passed,
      }),
    );
  };

  const markHomeworkSubmitted = () => {
    setProgress((prev) =>
      recalcXp({
        ...prev,
        level1Submitted: true,
      }),
    );
  };

  const updateHomeworkDraft = (patch: Partial<Level1HomeworkDraft>) => {
    setProgress((prev) => ({
      ...prev,
      homeworkDraft: {
        ...prev.homeworkDraft,
        ...patch,
      },
    }));
  };

  return {
    progress,
    toggleTheme,
    markSandboxTried,
    recordQuizResult,
    markHomeworkSubmitted,
    updateHomeworkDraft,
  };
}
