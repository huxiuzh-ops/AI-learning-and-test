import type { LevelContent } from '../data/curriculum';

export const SITE_CONFIG = {
  name: 'AI 实战通识馆',
  tagline: '面向零基础普通人的现代 AI 互动闯关站',
  owner: 'huxiuzh-ops',
  repo: 'AI-learning-and-test',
  repoUrl: 'https://github.com/huxiuzh-ops/AI-learning-and-test',
  pagesUrl: 'https://huxiuzh-ops.github.io/AI-learning-and-test/',
  issuesUrl: 'https://github.com/huxiuzh-ops/AI-learning-and-test/issues',
  featuredIssuesUrl:
    'https://github.com/huxiuzh-ops/AI-learning-and-test/issues?q=is%3Aissue+label%3A%E4%BC%98%E7%A7%80%E4%BD%9C%E4%B8%9A',
};

export interface LevelHomeworkDraft {
  nickname: string;
  scene: string;
  before: string;
  after: string;
  reflection: string;
}

/**
 * 按关卡类型自动选择对应的专用 GitHub Issue 表单模板：
 * - 第 5 关（Skill）-> 02-skill-package.yml
 * - 第 6~8 关（MCP / Agent / 作品秀）-> 03-project-showcase.yml
 * - 其余关卡 -> 01-practice-report.yml
 */
export function buildLevelIssueUrl(
  level: LevelContent,
  draft: LevelHomeworkDraft,
): string {
  const base = `${SITE_CONFIG.repoUrl}/issues/new`;
  const params = new URLSearchParams();

  const isSkill = level.id === 5;
  const isShowcase = level.id >= 6 && level.id <= 8;

  const template = isSkill
    ? '02-skill-package.yml'
    : isShowcase
      ? '03-project-showcase.yml'
      : '01-practice-report.yml';

  const extraTag = isSkill
    ? ',skill-submission'
    : isShowcase
      ? ',project-showcase'
      : '';

  params.set('template', template);
  params.set('labels', `${level.issueLabel},homework${extraTag},待批改`);

  const safeScene = draft.scene.trim() || level.title;
  const safeName = draft.nickname.trim() || '学员';
  const prefix = isSkill
    ? '[Skill 技能包]'
    : isShowcase
      ? '[作品秀]'
      : `[${level.label}作业]`;

  params.set('title', `${prefix} ${safeName} - ${safeScene}`);
  params.set('level_name', `${level.label}：${level.title}`);
  if (draft.scene.trim()) params.set('scene', draft.scene.trim());
  if (draft.before.trim()) params.set('before_work', draft.before.trim());
  if (draft.after.trim()) params.set('after_work', draft.after.trim());
  if (draft.reflection.trim()) params.set('reflection', draft.reflection.trim());

  return `${base}?${params.toString()}`;
}

export function formatLevelMarkdown(
  level: LevelContent,
  draft: LevelHomeworkDraft,
): string {
  return [
    `### 关卡`,
    `${level.label}：${level.title}`,
    '',
    `### ${level.homework.sceneLabel.replace('（必填）', '')}`,
    draft.scene.trim() || '（待补充）',
    '',
    `### ${level.homework.beforeLabel.replace('（必填）', '')}`,
    draft.before.trim() || '（待补充）',
    '',
    `### ${level.homework.afterLabel.replace('（必填）', '')}`,
    draft.after.trim() || '（待补充）',
    '',
    `### 实测效果与复盘`,
    draft.reflection.trim() || '（待补充）',
  ].join('\n');
}
