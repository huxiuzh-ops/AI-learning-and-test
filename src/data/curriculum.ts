export type StageId = 'mindset' | 'assets' | 'agent' | 'mastery';

export interface LevelSummary {
  id: number;
  label: string;
  stage: StageId;
  stageLabel: string;
  title: string;
  oneLiner: string;
  duration: string;
  status: 'available' | 'coming_soon';
  highlightTag?: string;
}

export const CURRICULUM: LevelSummary[] = [
  {
    id: 1,
    label: '第 1 关',
    stage: 'mindset',
    stageLabel: '心智破冰',
    title: '别把 AI 当百度',
    oneLiner: '把它当成刚入职的聪明实习生，背景给足才会出活。',
    duration: '约 8 分钟',
    status: 'available',
    highlightTag: '已开放',
  },
  {
    id: 2,
    label: '第 2 关',
    stage: 'mindset',
    stageLabel: '心智破冰',
    title: '给 AI 写岗位说明书',
    oneLiner: '把模糊想法变成固定结构，告别每次开盲盒。',
    duration: '约 10 分钟',
    status: 'coming_soon',
  },
  {
    id: 3,
    label: '第 3 关',
    stage: 'assets',
    stageLabel: 'Skill 与工具',
    title: '什么是 Skill？',
    oneLiner: '把你的写作风格与工作流程封成“技能料理包”，随时复用。',
    duration: '约 12 分钟',
    status: 'coming_soon',
    highlightTag: '核心预告',
  },
  {
    id: 4,
    label: '第 4 关',
    stage: 'assets',
    stageLabel: 'Skill 与工具',
    title: '工具调用与 MCP',
    oneLiner: '像插 Type-C 接口一样，给 AI 装上查文档与搜网页的双手。',
    duration: '约 10 分钟',
    status: 'coming_soon',
  },
  {
    id: 5,
    label: '第 5 关',
    stage: 'agent',
    stageLabel: '驾驭 Agent',
    title: '什么是 Agent？',
    oneLiner: '用动画看懂「大脑 + 上下文 + 工具」如何组成数字员工。',
    duration: '约 15 分钟',
    status: 'coming_soon',
    highlightTag: '原理预告',
  },
  {
    id: 6,
    label: '第 6 关',
    stage: 'agent',
    stageLabel: '驾驭 Agent',
    title: '搭出你的第 1 个 Agent',
    oneLiner: '零代码串起 Skill 与工具，亲手做出一个自动帮手。',
    duration: '约 15 分钟',
    status: 'coming_soon',
  },
  {
    id: 7,
    label: '第 7 关',
    stage: 'mastery',
    stageLabel: '避坑实战',
    title: '固定流程 vs 自主 Agent',
    oneLiner: '分清什么活该用流水线、什么活该放权给 AI 发挥。',
    duration: '约 10 分钟',
    status: 'coming_soon',
  },
  {
    id: 8,
    label: '第 8 关',
    stage: 'mastery',
    stageLabel: '避坑实战',
    title: '防翻车与毕业实战',
    oneLiner: '识破 AI 幻觉、守住隐私红线，交付你的个人提效方案。',
    duration: '约 15 分钟',
    status: 'coming_soon',
  },
];
