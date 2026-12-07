// GitHub Actions AI 助教自动初评脚本
// 默认原生接入 Google Gemini 免费 API，自动动态发现最新可用 Flash 模型（永不因旧模型下架失效）

const {
  GITHUB_TOKEN,
  GITHUB_REPOSITORY,
  ISSUE_NUMBER,
  ISSUE_TITLE = '',
  ISSUE_BODY = '',
  ISSUE_AUTHOR = '同学',
  ISSUE_LABELS = '',
  GEMINI_API_KEY = '',
  AI_API_KEY = '',
  AI_BASE_URL = '',
  AI_MODEL = '',
} = process.env;

const REVIEW_MARKER = '<!-- ai-learning-assistant-review -->';

const DEFAULT_GEMINI_BASE_URL =
  'https://generativelanguage.googleapis.com/v1beta/openai';

// 静态兜底候选表（当动态发现接口不可用时按序尝试）
const FALLBACK_GEMINI_MODELS = [
  'gemini-flash-latest',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3-flash',
  'gemini-2.5-flash-lite',
];

// 按关卡定制专属初评侧重点（完整覆盖第 0~10 关）
const LEVEL_RUBRICS = {
  'level-00':
    '第 0 关《主流 AI 与 Agent 工具全景》：重点看选定的 2 款主力工具是否契合自身场景与操作习惯，第一步行动是否具体可行、避免工具焦虑。',
  'level-01':
    '第 1 关《玩转 API：Base URL 与 API Key》：重点检查 Base URL / Model 是否填写准确，并务必提醒绝对不可在作业中暴露真实 API Key 明文（若疑似泄露需第一时间告警撤销）。',
  'level-02':
    '第 2 关《别把 AI 当百度》：重点看是否补齐了身份背景、具体格式/禁区或参考口吻，改造前后是否有肉眼可见的提升。',
  'level-03':
    '第 3 关《给 AI 写岗位说明书》：重点看是否具备角色、步骤、格式与负面禁区（如禁止黑话/编造）等结构化 SOP 要素。',
  'level-04':
    '第 4 关《外挂大脑：记忆与知识库（RAG）》：重点看是否合理选用知识库工具、文档结构是否清晰，以及是否加上了“仅据原文 + 标明出处”的防幻觉规则。',
  'level-05':
    '第 5 关《什么是 Skill？》：重点看这份 SKILL.md 是否写清了触发时机（description）、具体执行步骤、专属风格和禁区，能否反复复用。',
  'level-06':
    '第 6 关《工具调用与 MCP》：重点看工具拆分是否合理，以及是否区分了“只读自动”与“修改/外发需人工确认”的安全边界。',
  'level-07':
    '第 7 关《深入理解 Agent》：重点看是否清晰拆解了「大脑目标（LLM）+ 上下文记忆（Context）+ 工具手脚（Tools）」三要素，逻辑是否自洽。',
  'level-08':
    '第 8 关《搭出你的第 1 个 Agent》：重点看是否聚焦单一具体痛点、是否包含人设指令 + 范本/Skill + 查漏追问或人工确认点（若结合 Vibe Coding / Game-Anything 可额外加分鼓励）。',
  'level-09':
    '第 9 关《固定流程 vs 自主 Agent》：重点看两个场景的架构选型判断是否准确（确定流程选 Workflow，开放探索选 Agent），理由是否清楚。',
  'level-10':
    '第 10 关《防翻车与毕业实战》：重点看毕业案例是否真实省时、是否综合运用了前面所学，以及是否加上了事实核查/隐私脱敏/人工拍板防翻车护栏。',
};

function detectLevelRubric() {
  const combined = `${ISSUE_LABELS} ${ISSUE_TITLE} ${ISSUE_BODY}`.toLowerCase();
  for (const [key, rubric] of Object.entries(LEVEL_RUBRICS)) {
    const num = String(Number(key.replace('level-', '')));
    if (
      combined.includes(key) ||
      combined.includes(`第 ${num} 关`) ||
      combined.includes(`第${num}关`)
    ) {
      return rubric;
    }
  }
  return '通用 AI 实战交付物：重点评估场景真实度、指令/方案清晰度、可复用性与防翻车意识。';
}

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
  await githubFetch(
    `/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}/comments`,
    {
      method: 'POST',
      body: JSON.stringify({ body: `${REVIEW_MARKER}\n${body}` }),
    },
  );
}

async function hasAlreadyReviewed() {
  const comments = await githubFetch(
    `/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}/comments?per_page=50`,
  );
  return comments.some(
    (c) => typeof c.body === 'string' && c.body.includes(REVIEW_MARKER),
  );
}

/**
 * 动态查询当前 GEMINI_API_KEY 下实际可用的最新文本 Flash 模型列表，避免写死旧代号导致 404
 */
async function discoverAvailableGeminiFlashModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=${encodeURIComponent(apiKey)}`,
    );
    if (!res.ok) return [];
    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models : [];

    const excluded = [
      'tts',
      'image',
      'audio',
      'live',
      'embedding',
      'robotics',
      'computer-use',
      'vision',
      '1.0',
      '1.5',
      '2.0',
    ];

    const names = models
      .filter((m) => {
        const methods = m?.supportedGenerationMethods || [];
        const rawName = String(m?.name || '').replace(/^models\//, '').toLowerCase();
        if (!methods.includes('generateContent')) return false;
        if (!rawName.startsWith('gemini-') || !rawName.includes('flash')) return false;
        return !excluded.some((kw) => rawName.includes(kw));
      })
      .map((m) => String(m.name).replace(/^models\//, ''));

    // 按主版本号降序排列，同时优先普通 flash、次选 flash-lite、再选 latest 别名
    const scoreModel = (name) => {
      if (name === 'gemini-flash-latest') return 900;
      const match = name.match(/gemini-(\d+)(?:\.(\d+))?/);
      const major = match ? Number(match[1]) : 0;
      const minor = match && match[2] ? Number(match[2]) : 0;
      const versionScore = major * 100 + minor * 10;
      const litePenalty = name.includes('lite') ? -3 : 0;
      const previewPenalty = name.includes('preview') || name.includes('exp') ? -1 : 0;
      return versionScore + litePenalty + previewPenalty;
    };

    const sorted = [...new Set(names)].sort((a, b) => scoreModel(b) - scoreModel(a));
    console.log('动态发现的可用 Gemini Flash 模型（按优先级排序）：', sorted.slice(0, 6));
    return sorted.slice(0, 6);
  } catch (err) {
    console.warn('动态拉取 Gemini 模型列表失败，将使用兜底列表：', err.message);
    return [];
  }
}

async function callModel(baseUrl, apiKey, model, systemPrompt, userPrompt) {
  const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 900,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`模型 ${model} 请求失败 (${res.status}): ${errText.slice(0, 260)}`);
  }

  const data = await res.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error(`模型 ${model} 返回内容为空`);
  return reply;
}

async function run() {
  if (!GITHUB_TOKEN || !GITHUB_REPOSITORY || !ISSUE_NUMBER) {
    console.log('缺少 GitHub 运行上下文，跳过评审。');
    return;
  }

  if (await hasAlreadyReviewed()) {
    console.log(`Issue #${ISSUE_NUMBER} 已有 AI 初评，跳过重复触发。`);
    return;
  }

  const trimmedBody = ISSUE_BODY.trim();

  if (trimmedBody.length < 40) {
    await postComment(
      [
        `👋 你好 @${ISSUE_AUTHOR}，已收到你的作业提交！`,
        '',
        '系统检测到正文还比较简短（少于 40 字），建议补充完整的 **「实战场景 + 改造前痛点 + 改造后交付方案」**（也可以直接拖入效果截图、录屏或在线作品链接），方便 AI 助教和导师给出有针对性的点评。',
      ].join('\n'),
    );
    return;
  }

  const activeApiKey = (GEMINI_API_KEY || AI_API_KEY).trim();

  if (!activeApiKey) {
    await postComment(
      [
        `🎉 你好 @${ISSUE_AUTHOR}，你的作业已成功收录！`,
        '',
        '- ✅ 基础格式校验：通过',
        '- ⏳ 评审状态：当前仓库尚未配置 `GEMINI_API_KEY`，已自动进入 **导师人工点评队列**。',
      ].join('\n'),
    );
    return;
  }

  const baseUrl = AI_BASE_URL.trim() || DEFAULT_GEMINI_BASE_URL;
  const isDefaultGoogle = baseUrl.includes('generativelanguage.googleapis.com');

  let candidateModels = [];
  if (AI_MODEL.trim()) {
    candidateModels = [AI_MODEL.trim()];
  } else if (isDefaultGoogle) {
    const discovered = await discoverAvailableGeminiFlashModels(activeApiKey);
    candidateModels = [...new Set([...discovered, ...FALLBACK_GEMINI_MODELS])];
  } else {
    candidateModels = FALLBACK_GEMINI_MODELS;
  }

  const rubric = detectLevelRubric();
  const safeContent = trimmedBody.slice(0, 3800);

  const systemPrompt = [
    '你是「AI 实战通识馆」的温柔、专业、接地气的 AI 助教（面向零基础普通学习者）。',
    `本份作业对应评审侧重点：${rubric}`,
    '请你给出满分 100 分的结构化初评，严格使用简体中文 Markdown，总字数控制在 450 字以内，不要拽生硬英文：',
    '1. 第一行写：**【AI 助教初评：XX / 100 分】** + 一句真诚且具体的肯定；',
    '2. **做得好的亮点**（2 条，结合学员原文、截图或链接说清楚）；',
    '3. **可以直接升级的建议**（1~2 条具体改法，并给 1 段可直接复制拿去用的「进阶参考版」）；',
    '4. 末尾温和提示：本评语由 Google Gemini AI 助教自动初评，导师人工复核后将更新最终标签（已通过 / 优秀作业）。',
  ].join('\n');

  const userPrompt = `作业标题：${ISSUE_TITLE}\n\n作业内容：\n${safeContent}`;

  let finalReply = '';
  let usedModel = '';
  let lastErr = null;

  for (const model of candidateModels) {
    try {
      finalReply = await callModel(
        baseUrl,
        activeApiKey,
        model,
        systemPrompt,
        userPrompt,
      );
      usedModel = model;
      break;
    } catch (err) {
      console.warn(err.message);
      lastErr = err;
    }
  }

  if (!finalReply) {
    throw lastErr || new Error('所有候选模型调用均失败');
  }

  await postComment(
    [
      `🤖 **AI 助教自动初评**（致 @${ISSUE_AUTHOR}）`,
      '',
      finalReply,
      '',
      '---',
      `*由 GitHub Actions 自动调用 \`${usedModel}\` 生成 · 导师人工复核后会更新最终评级标签*`,
    ].join('\n'),
  );
}

run().catch(async (err) => {
  console.error('AI 助教初评执行异常：', err);
  try {
    await postComment(
      `👋 你好 @${ISSUE_AUTHOR}，你的作业已成功提交！AI 助教刚刚遇到一点接口限流或网络波动（管理员可在 Actions 日志查看详情），已自动转交导师人工点评。`,
    );
  } catch (commentErr) {
    console.error('回执评论发送失败：', commentErr);
  }
});
