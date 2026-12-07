// GitHub Actions AI 助教自动初评脚本
// 特性：自动动态发现最新可用 Google Gemini Flash 模型 + 多模态看图点评 + SKILL.md 结构硬体检

const {
  GITHUB_TOKEN,
  GITHUB_REPOSITORY,
  ISSUE_NUMBER,
  GEMINI_API_KEY = '',
  AI_API_KEY = '',
  AI_BASE_URL = '',
  AI_MODEL = '',
  FORCE_REWRITE = '',
} = process.env;

const SHOULD_REWRITE = FORCE_REWRITE === 'true';

let ISSUE_TITLE = process.env.ISSUE_TITLE || '';
let ISSUE_BODY = process.env.ISSUE_BODY || '';
let ISSUE_AUTHOR = process.env.ISSUE_AUTHOR || '同学';
let ISSUE_LABELS = process.env.ISSUE_LABELS || '';

const REVIEW_MARKER = '<!-- ai-learning-assistant-review -->';

const DEFAULT_GEMINI_BASE_URL =
  'https://generativelanguage.googleapis.com/v1beta/openai';

const FALLBACK_GEMINI_MODELS = [
  'gemini-flash-latest',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3-flash',
  'gemini-2.5-flash-lite',
];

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
    '第 5 关《什么是 Skill？》：重点看这份 SKILL.md 是否写清了触发时机（description）、具体执行步骤、专属风格和禁区，能否直接装进 Antigravity / Claude Code / 扣子反复复用。',
  'level-06':
    '第 6 关《工具调用与 MCP》：重点看工具拆分是否合理，以及是否区分了“只读自动”与“修改/外发需人工确认”的安全边界。',
  'level-07':
    '第 7 关《深入理解 Agent》：重点看是否清晰拆解了「大脑目标（LLM）+ 上下文记忆（Context）+ 工具手脚（Tools）」三要素，逻辑是否自洽。',
  'level-08':
    '第 8 关《搭出你的第 1 个 Agent》：重点看是否聚焦单一具体痛点、是否包含人设指令 + 范本/Skill + 查漏追问或人工确认点（若结合 Vibe Coding / Game-Anything 小游戏可额外表扬）。',
  'level-09':
    '第 9 关《固定流程 vs 自主 Agent》：重点看两个场景的架构选型判断是否准确（确定流程选 Workflow，开放探索选 Agent），理由是否清楚。',
  'level-10':
    '第 10 关《防翻车与毕业实战》：重点看毕业案例是否真实省时、是否综合运用了前面所学，以及是否加上了事实核查/隐私脱敏/人工拍板防翻车护栏。',
};

function detectLevelInfo() {
  const combined = `${ISSUE_LABELS} ${ISSUE_TITLE} ${ISSUE_BODY}`.toLowerCase();
  const isSkillSubmission =
    combined.includes('skill-submission') ||
    combined.includes('level-05') ||
    combined.includes('skill.md') ||
    combined.includes('技能包');
  const isShowcase =
    combined.includes('project-showcase') || combined.includes('作品秀');

  for (const [key, rubric] of Object.entries(LEVEL_RUBRICS)) {
    const num = String(Number(key.replace('level-', '')));
    if (
      combined.includes(key) ||
      combined.includes(`第 ${num} 关`) ||
      combined.includes(`第${num}关`)
    ) {
      return { levelKey: key, rubric, isSkillSubmission, isShowcase };
    }
  }

  return {
    levelKey: isSkillSubmission ? 'level-05' : null,
    rubric: isShowcase
      ? '学员作品秀：重点评估作品解决的真实痛点、演示完整度、架构思路清晰度与可分享性。'
      : '通用 AI 实战交付物：重点评估场景真实度、指令/方案清晰度、可复用性与防翻车意识。',
    isSkillSubmission,
    isShowcase,
  };
}

/**
 * 确定性 SKILL.md 结构体检（零成本）
 */
function runSkillSelfCheck(body) {
  const text = body.toLowerCase();
  const checks = [
    {
      name: '技能名称标识（name / 技能名）',
      ok: /\bname\s*:/.test(text) || /技能名|名称/.test(body),
    },
    {
      name: '清晰触发时机（description / 触发条件）',
      ok: /\bdescription\s*:/.test(text) || /触发|当用户|当我/.test(body),
    },
    {
      name: '明确执行步骤（步骤 1 / 2 / 3）',
      ok: /步骤|流程|1\.\s|①/.test(body),
    },
    {
      name: '风格规范与禁区红线（严禁 / 禁止 / 禁区）',
      ok: /禁区|严禁|禁止|不要出现|风格|口吻/.test(body),
    },
  ];
  const passed = checks.filter((c) => c.ok).length;
  const lines = [
    `> 🧩 **Skill 结构体检（通过 ${passed} / ${checks.length} 项）**`,
    ...checks.map((c) => `> - ${c.ok ? '✅' : '⚠️'} ${c.name}`),
  ];
  return lines.join('\n');
}

/**
 * 提取学员作业中粘贴的截图 URL（支持 Markdown 图片与 GitHub 拖图生成的 <img>）
 */
function extractImageUrls(markdown) {
  const urls = new Set();
  const mdRegex = /!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/gi;
  const htmlRegex = /<img[^>]+src=["'](https?:\/\/[^"']+)["']/gi;

  let match;
  while ((match = mdRegex.exec(markdown)) !== null) {
    urls.add(match[1]);
  }
  while ((match = htmlRegex.exec(markdown)) !== null) {
    urls.add(match[1]);
  }

  return [...urls].slice(0, 2);
}

/**
 * 将公开可访问的截图拉取为 Base64 Data URL，供多模态大模型看图点评（失败则静默跳过）
 */
async function fetchImagesAsDataUrls(urls) {
  const results = [];
  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'ai-learning-assistant/1.0' },
      });
      clearTimeout(timer);

      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) continue;

      const buf = Buffer.from(await res.arrayBuffer());
      // 单张限制 3.5MB 以内，防止超出请求体上限
      if (buf.length === 0 || buf.length > 3.5 * 1024 * 1024) continue;

      const mime = contentType.split(';')[0].trim();
      results.push(`data:${mime};base64,${buf.toString('base64')}`);
    } catch (err) {
      console.warn(`跳过无法直接拉取的截图 (${url}):`, err.message);
    }
  }
  return results;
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

async function upsertComment(body, existingCommentId = null) {
  const fullBody = `${REVIEW_MARKER}\n${body}`;
  if (existingCommentId) {
    await githubFetch(
      `/repos/${GITHUB_REPOSITORY}/issues/comments/${existingCommentId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ body: fullBody }),
      },
    );
    console.log(`已覆写更新已有 AI 助教评论 (#${existingCommentId})`);
    return;
  }

  await githubFetch(
    `/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}/comments`,
    {
      method: 'POST',
      body: JSON.stringify({ body: fullBody }),
    },
  );
}

async function findExistingReviewCommentId() {
  const comments = await githubFetch(
    `/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}/comments?per_page=50`,
  );
  const existing = comments.find(
    (c) => typeof c.body === 'string' && c.body.includes(REVIEW_MARKER),
  );
  return existing ? existing.id : null;
}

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
    console.log('动态发现的可用 Gemini Flash 模型：', sorted.slice(0, 6));
    return sorted.slice(0, 6);
  } catch (err) {
    console.warn('动态拉取 Gemini 模型列表失败，将使用兜底列表：', err.message);
    return [];
  }
}

async function callModel(
  baseUrl,
  apiKey,
  model,
  systemPrompt,
  userText,
  imageDataUrls,
  isDefaultGoogle = false,
) {
  const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;

  const userContent =
    imageDataUrls.length > 0
      ? [
          { type: 'text', text: userText },
          ...imageDataUrls.map((dataUrl) => ({
            type: 'image_url',
            image_url: { url: dataUrl },
          })),
        ]
      : userText;

  // 注意：Gemini 2.5 / 3.x 思考模型在 OpenAI 兼容端点中，max_tokens 同时计入
  // 「内部思考 tokens + 最终可见正文 tokens」，因此必须留足余量（8192）避免被中途截断。
  const basePayload = {
    model,
    temperature: 0.4,
    max_tokens: 8192,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
  };

  const requestOnce = async (payload) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    return res;
  };

  // 对 Google Gemini 默认端点使用低思考强度（加快响应并减少思考 tokens 占用）；
  // 若该模型版本不支持 reasoning_effort 返回 400，则自动去掉该参数重试。
  let res = await requestOnce(
    isDefaultGoogle
      ? { ...basePayload, reasoning_effort: 'low' }
      : basePayload,
  );

  if (!res.ok && res.status === 400 && isDefaultGoogle) {
    const firstErr = await res.text();
    if (/reasoning_effort|unknown|invalid/i.test(firstErr)) {
      console.log(`模型 ${model} 不支持 reasoning_effort，自动以标准参数重试...`);
      res = await requestOnce(basePayload);
    } else {
      throw new Error(`模型 ${model} 请求失败 (400): ${firstErr.slice(0, 260)}`);
    }
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`模型 ${model} 请求失败 (${res.status}): ${errText.slice(0, 260)}`);
  }

  const data = await res.json();
  const choice = data?.choices?.[0];
  const reply = choice?.message?.content?.trim();
  const finishReason = choice?.finish_reason || 'unknown';
  console.log(
    `模型 ${model} 响应完成：finish_reason=${finishReason}，正文长度=${reply ? reply.length : 0} 字，usage=${JSON.stringify(data?.usage || {})}`,
  );

  if (!reply) throw new Error(`模型 ${model} 返回内容为空`);
  if (finishReason === 'length' && reply.length < 180) {
    throw new Error(`模型 ${model} 输出在 ${reply.length} 字处被截断 (finish_reason=length)`);
  }
  return reply;
}

async function ensureIssueMetadataLoaded() {
  if (ISSUE_TITLE && ISSUE_BODY) return;
  const issue = await githubFetch(
    `/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}`,
  );
  ISSUE_TITLE = issue.title || '';
  ISSUE_BODY = issue.body || '';
  ISSUE_AUTHOR = issue.user?.login || '同学';
  ISSUE_LABELS = Array.isArray(issue.labels)
    ? issue.labels.map((l) => (typeof l === 'string' ? l : l.name)).join(',')
    : '';
}

async function autoApplyLabels(levelKey, isSkillSubmission, isShowcase) {
  const toAdd = ['homework', '待批改'];
  if (levelKey) toAdd.push(levelKey);
  if (isSkillSubmission) toAdd.push('skill-submission');
  if (isShowcase) toAdd.push('project-showcase');

  const existing = new Set(
    ISSUE_LABELS.split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );
  const missing = toAdd.filter((lbl) => !existing.has(lbl));
  if (missing.length === 0) return;

  try {
    await githubFetch(
      `/repos/${GITHUB_REPOSITORY}/issues/${ISSUE_NUMBER}/labels`,
      {
        method: 'POST',
        body: JSON.stringify({ labels: missing }),
      },
    );
    console.log('已自动补打标签：', missing);
  } catch (err) {
    console.warn('自动补打标签失败（不影响评审）：', err.message);
  }
}

async function run() {
  if (!GITHUB_TOKEN || !GITHUB_REPOSITORY || !ISSUE_NUMBER) {
    console.log('缺少 GitHub 运行上下文，跳过评审。');
    return;
  }

  // 支持 workflow_dispatch 手动补评：自动拉取该 Issue 完整标题与正文
  await ensureIssueMetadataLoaded();

  const existingCommentId = await findExistingReviewCommentId();
  if (existingCommentId && !SHOULD_REWRITE) {
    console.log(`Issue #${ISSUE_NUMBER} 已有 AI 初评，跳过重复触发。`);
    return;
  }
  if (existingCommentId && SHOULD_REWRITE) {
    console.log(
      `检测到手动重评/补评模式，将在完成后直接覆写旧评论 (#${existingCommentId})。`,
    );
  }

  const trimmedBody = ISSUE_BODY.trim();

  if (trimmedBody.length < 40) {
    await upsertComment(
      [
        `👋 你好 @${ISSUE_AUTHOR}，已收到你的作业提交！`,
        '',
        '系统检测到正文还比较简短（少于 40 字），建议补充完整的场景与核心方案，也可以直接粘贴对比截图、MP4 短录屏或在线作品链接，方便 AI 助教和导师为你精准点评。',
      ].join('\n'),
      existingCommentId,
    );
    return;
  }

  const { levelKey, rubric, isSkillSubmission, isShowcase } = detectLevelInfo();
  await autoApplyLabels(levelKey, isSkillSubmission, isShowcase);
  const skillCheckBlock = isSkillSubmission ? runSkillSelfCheck(trimmedBody) : '';

  const activeApiKey = (GEMINI_API_KEY || AI_API_KEY).trim();

  if (!activeApiKey) {
    await upsertComment(
      [
        `🎉 你好 @${ISSUE_AUTHOR}，你的作业已成功收录！`,
        skillCheckBlock ? `\n${skillCheckBlock}\n` : '',
        '- ✅ 基础格式校验：通过',
        '- ⏳ 评审状态：当前仓库尚未配置 `GEMINI_API_KEY`，已自动进入 **导师人工点评队列**。',
      ]
        .filter(Boolean)
        .join('\n'),
      existingCommentId,
    );
    return;
  }

  // 多模态看图：提取作业中的截图 URL 并拉取图片（拉不到自动回退纯文本）
  const rawImageUrls = extractImageUrls(trimmedBody);
  const imageDataUrls =
    rawImageUrls.length > 0 ? await fetchImagesAsDataUrls(rawImageUrls) : [];
  console.log(
    `检测到图片链接 ${rawImageUrls.length} 个，成功加载多模态图片 ${imageDataUrls.length} 张`,
  );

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

  const safeContent = trimmedBody.slice(0, 3800);
  const multimodalHint =
    imageDataUrls.length > 0
      ? `学员还附带了 ${imageDataUrls.length} 张真实截图，请务必结合截图画面里的真实效果一起点评！`
      : '';

  const systemPrompt = [
    '你是「AI 实战通识馆」的温柔、专业、接地气的 AI 助教（面向零基础普通学习者）。',
    `本份作业对应评审侧重点：${rubric}`,
    multimodalHint,
    '请你给出满分 100 分的结构化初评，严格使用简体中文 Markdown，总字数控制在 500~650 字，重点突出、不要拽生硬英文，务必完整输出以下全部 4 个部分：',
    '1. 第一行写：**【AI 助教初评：XX / 100 分】** + 一句真诚且具体的肯定；',
    '2. **做得好的亮点**（2 条，结合学员原文、截图细节或在线作品说清楚）；',
    '3. **可以直接升级的建议**（1~2 条具体改法，并给 1 段可直接复制拿去用的「进阶参考版」）；',
    '4. 末尾温和提示：本评语由 Google Gemini AI 助教自动初评，导师人工复核后将更新最终标签（已通过 / 优秀作业）。',
  ]
    .filter(Boolean)
    .join('\n');

  const userText = `作业标题：${ISSUE_TITLE}\n\n作业内容：\n${safeContent}`;

  let finalReply = '';
  let usedModel = '';
  let usedMultimodal = imageDataUrls.length > 0;
  let lastErr = null;

  for (const model of candidateModels) {
    try {
      finalReply = await callModel(
        baseUrl,
        activeApiKey,
        model,
        systemPrompt,
        userText,
        imageDataUrls,
        isDefaultGoogle,
      );
      usedModel = model;
      break;
    } catch (err) {
      console.warn(err.message);
      // 若带图调用失败，立刻降级为同模型纯文本再试一次
      if (imageDataUrls.length > 0) {
        try {
          finalReply = await callModel(
            baseUrl,
            activeApiKey,
            model,
            systemPrompt,
            userText,
            [],
            isDefaultGoogle,
          );
          usedModel = model;
          usedMultimodal = false;
          break;
        } catch (textErr) {
          console.warn(textErr.message);
          lastErr = textErr;
        }
      } else {
        lastErr = err;
      }
    }
  }

  if (!finalReply) {
    throw lastErr || new Error('所有候选模型调用均失败');
  }

  const footerNote = usedMultimodal
    ? `*由 GitHub Actions 自动调用 \`${usedModel}\`（👁️ 已结合 ${imageDataUrls.length} 张截图多模态点评）· 导师复核后更新最终标签*`
    : `*由 GitHub Actions 自动调用 \`${usedModel}\` 生成 · 导师人工复核后会更新最终评级标签*`;

  await upsertComment(
    [
      `🤖 **AI 助教自动初评**（致 @${ISSUE_AUTHOR}）`,
      skillCheckBlock ? `\n${skillCheckBlock}` : '',
      '',
      finalReply,
      '',
      '---',
      footerNote,
    ]
      .filter((line) => line !== undefined)
      .join('\n'),
    existingCommentId,
  );
}

run().catch(async (err) => {
  console.error('AI 助教初评执行异常：', err);
  try {
    await upsertComment(
      `👋 你好 @${ISSUE_AUTHOR}，你的作业已成功提交！AI 助教刚刚遇到一点接口限流或网络波动（管理员可在 Actions 日志查看详情），已自动转交导师人工点评。`,
    );
  } catch (commentErr) {
    console.error('回执评论发送失败：', commentErr);
  }
});
