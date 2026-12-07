export const SITE_CONFIG = {
  name: 'AI 实战通识馆',
  englishName: 'AI Quest Lab',
  tagline: '面向零基础普通人的现代 AI 互动闯关站',
  owner: 'huxiuzh-ops',
  repo: 'AI-learning-and-test',
  repoUrl: 'https://github.com/huxiuzh-ops/AI-learning-and-test',
  pagesUrl: 'https://huxiuzh-ops.github.io/AI-learning-and-test/',
  issuesUrl: 'https://github.com/huxiuzh-ops/AI-learning-and-test/issues',
  featuredIssuesUrl:
    'https://github.com/huxiuzh-ops/AI-learning-and-test/issues?q=is%3Aissue+label%3A%E4%BC%98%E7%A7%80%E4%BD%9C%E4%B8%9A',
};

export interface Level1HomeworkDraft {
  nickname: string;
  scene: string;
  badPrompt: string;
  goodPrompt: string;
  reflection: string;
}

/**
 * 构造预填好的 GitHub Issue 作业提交链接
 * 与 .github/ISSUE_TEMPLATE/level-01-homework.yml 的字段 id 一一对应
 */
export function buildLevel1IssueUrl(draft: Level1HomeworkDraft): string {
  const base = `${SITE_CONFIG.repoUrl}/issues/new`;
  const params = new URLSearchParams();
  params.set('template', 'level-01-homework.yml');
  params.set('labels', 'level-01,homework,待批改');

  const safeScene = draft.scene.trim() || '日常提效场景';
  const safeName = draft.nickname.trim() || '学员';
  params.set('title', `[第1关作业] ${safeName} - ${safeScene}`);

  if (draft.scene.trim()) {
    params.set('scene', draft.scene.trim());
  }
  if (draft.badPrompt.trim()) {
    params.set('bad_prompt', draft.badPrompt.trim());
  }
  if (draft.goodPrompt.trim()) {
    params.set('good_prompt', draft.goodPrompt.trim());
  }
  if (draft.reflection.trim()) {
    params.set('reflection', draft.reflection.trim());
  }

  return `${base}?${params.toString()}`;
}

export function formatLevel1Markdown(draft: Level1HomeworkDraft): string {
  return [
    `### 真实工作/生活场景`,
    draft.scene.trim() || '（待补充）',
    '',
    `### 改造前：像“搜百度”一样的提问`,
    draft.badPrompt.trim() || '（待补充）',
    '',
    `### 改造后：补齐上下文（身份 + 背景 + 语气/禁区）的提问`,
    draft.goodPrompt.trim() || '（待补充）',
    '',
    `### 对比效果与复盘体会（可粘贴 AI 回答对比或拖入截图）`,
    draft.reflection.trim() || '（待补充）',
  ].join('\n');
}
