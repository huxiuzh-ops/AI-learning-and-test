export type StageId = 'setup' | 'context' | 'assets' | 'agent' | 'mastery';

export type CustomSandboxType = 'tool-picker' | 'api-game' | 'agent-game';

export interface MindsetCard {
  id: string;
  stepTag: string;
  title: string;
  wrongLabel: string;
  wrongText: string;
  rightLabel: string;
  rightText: string;
}

export interface FormulaPiece {
  num: string;
  title: string;
  desc: string;
  color: string;
}

export interface RealWorldNote {
  title: string;
  items: {
    tool: string;
    detail: string;
  }[];
}

export interface SwitchPiece {
  title: string;
  hint: string;
  snippet: string;
}

export interface SandboxOutcome {
  score: number;
  verdict: string;
  changeSummary: string;
  reply: string;
  insight: string;
}

export interface SandboxScenario {
  id: string;
  label: string;
  basePrompt: string;
  rolePiece: SwitchPiece;
  constraintPiece: SwitchPiece;
  samplePiece: SwitchPiece;
  outputs: Record<string, SandboxOutcome>;
}

export interface QuizQuestion {
  id: string;
  tag: string;
  question: string;
  options: {
    value: string;
    label: string;
    hint: string;
  }[];
  correctValue: string;
  explanation: string;
}

export interface HomeworkSpec {
  title: string;
  description: string;
  sceneLabel: string;
  scenePlaceholder: string;
  beforeLabel: string;
  beforePlaceholder: string;
  afterLabel: string;
  afterPlaceholder: string;
  reflectionLabel: string;
  reflectionPlaceholder: string;
  sample: {
    nickname: string;
    scene: string;
    before: string;
    after: string;
    reflection: string;
  };
}

export interface LevelContent {
  id: number;
  label: string;
  issueLabel: string;
  stage: StageId;
  stageLabel: string;
  title: string;
  pageTitle: string;
  oneLiner: string;
  duration: string;
  highlightTag?: string;
  /** 可选：替换默认三开关沙盒为 Game-Anything 风格专属互动小游戏或选型器 */
  customSandbox?: CustomSandboxType;
  /** 可选：在第一步下方展示“真实软件里怎么落地”速查卡 */
  realWorldNote?: RealWorldNote;
  mindsetCards: MindsetCard[];
  formulaTitle: string;
  formulaPieces: FormulaPiece[];
  sandboxPanelTitle: string;
  sandboxInputTitle: string;
  sandboxOutputTitle: string;
  sandboxScenarios: SandboxScenario[];
  quiz: QuizQuestion[];
  homework: HomeworkSpec;
}
