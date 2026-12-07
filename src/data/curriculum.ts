import { NEW_CORE_LEVELS } from './levels/part0';
import { LEVELS_PART_1 } from './levels/part1';
import { LEVELS_PART_2 } from './levels/part2';
import type { LevelContent } from './types';

export type {
  CustomSandboxType,
  FormulaPiece,
  HomeworkSpec,
  LevelContent,
  MindsetCard,
  QuizQuestion,
  RealWorldNote,
  SandboxOutcome,
  SandboxScenario,
  StageId,
  SwitchPiece,
} from './types';

// 合并全部 11 个实战关卡（第 0 关 ~ 第 10 关）并按编号排序
export const ALL_LEVELS: LevelContent[] = [
  ...NEW_CORE_LEVELS,
  ...LEVELS_PART_1,
  ...LEVELS_PART_2,
].sort((a, b) => a.id - b.id);

export function getLevelById(id: number): LevelContent {
  return ALL_LEVELS.find((l) => l.id === id) ?? ALL_LEVELS[0];
}
