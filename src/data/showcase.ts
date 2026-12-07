export interface ShowcaseGameItem {
  id: string;
  title: string;
  author: string;
  levelTag: string;
  badge: string;
  summary: string;
  mechanics: string;
  /** 相对于 public/ 的静态 HTML 路径 */
  htmlPath: string;
}

export interface ShowcaseSkillItem {
  id: string;
  name: string;
  title: string;
  author: string;
  category: string;
  summary: string;
  repoPath: string;
  content: string;
}

export const SHOWCASE_GAMES: ShowcaseGameItem[] = [
  {
    id: 'token-guardian',
    title: 'Token 窗口守卫战',
    author: '官方示范 · 001 号作品（Game-Anything 理念）',
    levelTag: '对应第 2 关 / 第 7 关',
    badge: '策略决策小游戏',
    summary:
      '面对不断涌入的对话、长报告与广告垃圾，你要在 100% Token 容量内决定「原样保留 / 摘要压缩 / 直接丢弃」，守住核心红线不爆窗！',
    mechanics: '单文件纯 HTML5，零外部依赖，适合零基础直观体验上下文工程。',
    htmlPath: 'showcase/games/token-guardian.html',
  },
];

export const SHOWCASE_SKILLS: ShowcaseSkillItem[] = [
  {
    id: 'weekly-report-pro',
    name: 'weekly-report-pro',
    title: '反黑话高管周报技能包',
    author: '官方示范 · 001 号 Skill',
    category: '职场提效',
    summary:
      '把每周五凌乱的碎片笔记 10 秒整理成老板 30 秒看懂的三栏周报，彻底封杀“赋能、抓手、闭环”等假大空黑话。',
    repoPath: 'showcase/skills/weekly-report-pro/SKILL.md',
    content: `---
name: weekly-report-pro
description: 当用户发来凌乱的工作记录、碎片事项或要求“帮我写周报”时自动触发，将其整理为老板 30 秒看懂、零黑话、有重点的部门周报。
---

# 反黑话高管周报技能包（weekly-report-pro）

## 执行步骤
1. **提炼成果价值**：把“做了什么事”改写为“推进了什么结果”，最多保留 3~4 条最重要进展。
2. **固定三栏结构**：
   - 【本周核心成果】（每条 1 句话，突出实际产出）
   - 【协作与推进】（跨部门对齐、支持项）
   - 【下周重点 & 需拍板事项】（把需要领导决策或协调的卡点前置）
3. **字数自检**：全文严格控制在 240 字以内，适合在飞书 / 企业微信 / 邮件直接阅读。

## 风格与禁区红线
- **严禁黑话**：禁止出现“深度赋能、打通闭环、抓手、颗粒度、组合拳”等空泛词汇。
- **严禁编造**：原文未提供的百分比、转化率或人名一律不得自行补充；若信息不足，在末尾简短追问 1 句。
- **口吻参考**：干练、克制、说人话，像靠谱的资深同事做口头简报。`,
  },
  {
    id: 'plain-chinese-explainer',
    name: 'plain-chinese-explainer',
    title: '黑话秒变大白话科普技能包',
    author: '官方示范 · 002 号 Skill',
    category: '学习阅读',
    summary:
      '把晦涩的合同条款、行业研报或 AI 技术文 30 秒翻译成菜市场级生活比喻，顺手标出隐藏风险。',
    repoPath: 'showcase/skills/plain-chinese-explainer/SKILL.md',
    content: `---
name: plain-chinese-explainer
description: 当用户发来晦涩的技术文档、研报、合同条款或说“说人话”“讲成大白话”时自动触发，30 秒翻译成零基础也能秒懂的大白话。
---

# 黑话秒变大白话科普技能包（plain-chinese-explainer）

## 执行步骤
1. **一句话定性**：用“这事儿说白了就是……”作为开头，不超过 30 字讲清本质。
2. **菜市场级比喻**：找 1 个点外卖、充手机、逛超市级别的日常类比解释核心机制。
3. **利益关联**：用 2~3 条短句说清「跟我有什么关系（省钱 / 省事 / 要避什么坑）」。
4. **隐藏风险提示**：如原文藏有免责、隐私或费用坑点，文末单列一行【注意】。

## 风格与禁区红线
- **严禁用术语解释术语**：必须保留的专有名词（如 MCP、API）需紧跟括号中文解释。
- **短句优先**：每句话尽量不超过 25 字，段落之间留白，手机屏幕一眼扫完。`,
  },
];
