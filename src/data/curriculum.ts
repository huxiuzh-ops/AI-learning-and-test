import { LEVELS_PART_1 } from './levels/part1';
import { LEVELS_PART_2 } from './levels/part2';
import type { LevelContent } from './types';

export type {
  FormulaPiece,
  HomeworkSpec,
  LevelContent,
  MindsetCard,
  QuizQuestion,
  SandboxOutcome,
  SandboxScenario,
  StageId,
  SwitchPiece,
} from './types';

export const ALL_LEVELS: LevelContent[] = [...LEVELS_PART_1, ...LEVELS_PART_2];

export function getLevelById(id: number): LevelContent {
  return ALL_LEVELS.find((l) => l.id === id) ?? ALL_LEVELS[0];
}
