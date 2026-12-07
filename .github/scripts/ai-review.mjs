// GitHub Actions AI 助教自动初评脚本（零额外依赖，使用 Node 22 原生 fetch）

const {
  GITHUB_TOKEN,
  GITHUB_REPOSITORY,
  ISSUE_NUMBER,
  ISSUE_TITLE = '',
  ISSUE_BODY = '',
  ISSUE_AUTHOR = '同学',
  AI_API_KEY = '',
  AI_BASE_URL = 'https://api.deepseek.com/v1',
  AI_MODEL = 'deepseek-chat',
} = process.env;

const REVIEW_MARKER = '<!-- ai-learning-assistant-review -->';

async function githubFetch(path, options = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${res.status}: ${text}`);
  }
  return res.json();
}

async function postComment(body) {
  await githubFetch(`/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body: `${REVIEW_MARKER}\n${body}` }),
  });
}

async function hasAlreadyReviewed() {
  const comments = await githubFetch(
    `/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}/comments?per_page=50`,
  );
  return comments.some(
    (c) => typeof c.body === 'string' && c.body.includes(REVIEW_MARKER),
  );
}

async function run() {
  if (!GITHUB_TOKEN || !GITHUB_REPOSITORY || !ISSUE_NUMBER) {
    console.log('缺少 GitHub 运行上下文，跳过评审。');
    return;
  }

  // 防重复刷接口：同一 Issue 已自动初评过则跳过
  if (await hasAlreadyReviewed()) {
    console.log(`Issue #${ISSUE_NUMBER} 已有 AI 初评，跳过重复触发。`);
    return;
  }

  const trimmedBody = ISSUE_BODY.trim();

  // 第一道免费护栏：正文过短时，不消耗大模型额度，直接友好提示补充
  if (trimmedBody.length < 40) {
    await postComment(
      [
        `👋 你好 @${ISSUE_AUTHOR}，已收到你的作业提交！`,
        '',
        '系统检测到当前作业内容还比较简短（少于 40 字），建议补充完整的 **「真实场景 + 改造前提问 + 改造后提问」**，方便 AI 助教和导师为你给出更有针对性的点评。',
      ].join('\n'),
    );
    return;
  }

  // 未配置 AI_API_KEY 时优雅降级为“格式检查 + 人工批改回执”，不报错红叉
  if (!AI_API_KEY.trim()) {
    await postComment(
      [
        `🎉 你好 @${ISSUE_AUTHOR}，你的第 1 关作业已成功收录！`,
        '',
        '- ✅ 基础格式校验：通过（包含有效正文内容）',
        '- ⏳ 评审状态：当前仓库暂未开启 AI 自动初评密钥，已进入 **导师人工批改队列**，请耐心等待点评！',
        '',
        '> 提示（给仓库管理员）：在仓库 `Settings → Secrets and variables → Actions` 配置 `AI_API_KEY` 后，即可自动激活 AI 助教 15 秒初评。',
      ].join('\n'),
    );
    return;
  }

  // 截断超长正文，控制单次 Token 成本
  const safeContent = trimmedBody.slice(0, 3500);
  const endpoint = `${AI_BASE_URL.replace(/\/+$/, '')}/chat/completions`;

  const systemPrompt = [
    '你是「AI 实战通识馆」的温柔、专业、接地气的 AI 助教（面向零基础学习者）。',
    '请针对学员提交的第 1 关《别把 AI 当百度：理解大模型与 Context》作业进行结构化初评。',
    '评审维度（满分 100 分）：',
    '1. 场景真实度（20分）：是否贴近真实日常工作/生活痛点；',
    '2. Context 完整度（40分）：改造后的提问是否补齐了「身份背景 / 目标受众 / 格式与禁区约束 / 参考样例」中的至少 2~3 项；',
    '3. 对比明显度（20分）：改造前后是否存在肉眼可见的思路跃迁；',
    '4. 复盘思考（20分）：是否有自己的实测体感。',
    '输出要求（严格使用简体中文、Markdown 格式，控制在 450 字以内）：',
    '- 第一行给出【AI 助教初评得分：XX / 100】与一句具体夸奖（绝不空泛敷衍）；',
    '- 【亮点拆解】：列出 2 条做得好的地方；',
    '- 【升级建议】：给出 1~2 条立刻就能用上的具体改写建议，并附 1 段“高手进阶版参考提问”；',
    '- 末尾提醒学员：本评语为 AI 助教初评，导师复核后将更新最终标签（已通过 / 优秀作业）。',
  ].join('\n');

  const userPrompt = `作业标题：${ISSUE_TITLE}\n\n作业正文：\n${safeContent}`;

  const aiRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${AI_API_KEY.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: AI_MODEL,
      temperature: 0.4,
      max_tokens: 700,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!aiRes.ok) {
    const errText = await aiRes.text();
    throw new Error(`AI API ${aiRes.status}: ${errText.slice(0, 300)}`);
  }

  const data = await aiRes.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();

  if (!reply) {
    throw new Error('AI API 返回内容为空');
  }

  await postComment(
    [
      `🤖 **AI 助教自动初评**（致 @${ISSUE_AUTHOR}）`,
      '',
      reply,
      '',
      '---',
      '*由 GitHub Actions 自动生成 · 人工导师稍后会进行终评与加精*',
    ].join('\n'),
  );
}

run().catch(async (err) => {
  console.error('AI 助教初评执行异常：', err);
  // 即使外部 API 暂时限流，也不影响学员正常交作业
  try {
    await postComment(
      `👋 你好 @${ISSUE_AUTHOR}，你的作业已成功提交！AI 助教刚刚遇到一点网络波动，已自动转交导师人工点评。`,
    );
  } catch (commentErr) {
    console.error('回执评论发送失败：', commentErr);
  }
});
