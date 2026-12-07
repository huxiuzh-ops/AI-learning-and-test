export interface ResourceItem {
  title: string;
  author: string;
  level: '入门桥接' | '核心必学' | '硬核深造';
  desc: string;
  url: string;
  highlight?: string;
}

export interface AdvancedTrack {
  id: string;
  name: string;
  shortLabel: string;
  badge: string;
  color: string;
  forWhom: string;
  outcome: string;
  pitfall: string;
  resources: ResourceItem[];
}

export const ADVANCED_TRACKS: AdvancedTrack[] = [
  {
    id: 'deep-learning',
    name: '方向 A · AI 底层原理与深度学习',
    shortLabel: '底层原理 / 深度学习',
    badge: '算法与原理深造',
    color: '#2563EB',
    forWhom: '不满足于“只会调用工具”，想弄懂神经网络、Transformer、反向传播、微调与后训练的人。',
    outcome: '读懂大模型底层论文与训练流程，具备用 PyTorch 亲手复现模型和微调开源模型的能力。',
    pitfall: '切忌一上来硬啃纯数学公式书！先看 3Blue1Brown 建立直觉，再跟着李沐边跑代码边学原理。',
    resources: [
      {
        title: 'Transformer Explainer（交互式大模型可视化）',
        author: 'Georgia Tech Polo Club',
        level: '入门桥接',
        desc: '在浏览器里直接运行微型 GPT-2，可视化看清 Token 分词、注意力权重与概率采样怎么工作。',
        url: 'https://github.com/poloclub/transformer-explainer',
      },
      {
        title: '《动手学深度学习》（Dive into Deep Learning）',
        author: '李沐（Aston Zhang 等）',
        level: '核心必学',
        highlight: '中文世界首选圣经',
        desc: '免费开源互动教材 + B 站配套视频课，基于 PyTorch 手把手从线性回归讲到注意力机制与现代大模型。',
        url: 'https://zh.d2l.ai/',
      },
      {
        title: 'Neural Networks: Zero to Hero',
        author: 'Andrej Karpathy',
        level: '硬核深造',
        desc: '前 OpenAI 联合创始人带你用纯 Python/PyTorch 从零手写一个可训练的 GPT（micrograd → makemore → nanoGPT）。',
        url: 'https://karpathy.ai/zero-to-hero.html',
      },
      {
        title: 'Happy-LLM：从零开始的大语言模型原理与实践',
        author: 'Datawhale 开源社区',
        level: '硬核深造',
        desc: '面向中文学习者的开源大语言模型实战教程，覆盖 Transformer 手写、预训练、SFT 与 LoRA 微调。',
        url: 'https://github.com/datawhalechina/happy-llm',
      },
    ],
  },
  {
    id: 'agent-engineering',
    name: '方向 B · AI Agent 工程与架构进阶',
    shortLabel: 'Agent 架构工程',
    badge: '智能体系统深造',
    color: '#0284C7',
    forWhom: '想系统掌握上下文工程、记忆与 RAG、工具协议 MCP、Coding Agent、评测体系与多 Agent 协作的工程师与产品人。',
    outcome: '能独立设计高稳定、可评估的生产级 AI Agent，彻底摆脱“调 Prompt 碰运气”。',
    pitfall: '不要沉迷套壳框架 API！先吃透李博杰全书的 Harness 与上下文工程第一性原理，再选框架。',
    resources: [
      {
        title: '《深入理解 AI Agent：设计原理与工程实践》',
        author: '李博杰（Bojie Li）',
        level: '核心必学',
        highlight: '2026 必读开源圣经',
        desc: '全书 10 章深度覆盖 Harness、上下文工程（Skill/压缩）、记忆与知识库、工具与 MCP、Coding Agent、评测与多 Agent 协作，附带可运行实验。',
        url: 'https://github.com/bojieli/ai-agent-book',
      },
      {
        title: 'Hello-Agents：《从零开始构建智能体》',
        author: 'Datawhale 开源社区',
        level: '入门桥接',
        desc: '剥离复杂框架黑盒，用清晰中文手把手带你写出 ReAct、Plan-and-Solve、反思与多智能体原型。',
        url: 'https://github.com/datawhalechina/hello-agents',
      },
      {
        title: 'Hugging Face AI Agents Course',
        author: 'Hugging Face 官方',
        level: '核心必学',
        desc: '国际口碑极高的免费互动课程，含单元测验、实战项目与社区排行榜认证。',
        url: 'https://github.com/huggingface/agents-course',
      },
      {
        title: 'AI Agents for Beginners',
        author: 'Microsoft 微软官方',
        level: '入门桥接',
        desc: '微软开源的系统化初学者智能体课程，覆盖设计模式、工具调用、Agentic RAG 与上线生产。',
        url: 'https://github.com/microsoft/ai-agents-for-beginners',
      },
    ],
  },
  {
    id: 'vibe-coding',
    name: '方向 C · AI 编程、Vibe Coding 与游戏化创造',
    shortLabel: 'Vibe Coding 造产品',
    badge: '人人皆可做软件',
    color: '#7C3AED',
    forWhom: '不懂写代码但有好点子的创造者，或想用 Antigravity / Claude Code / Codex 十倍提效的开发者。',
    outcome: '能用自然语言驱动 AI 编程助手独立做出个人网站、效率工具、科普互动小游戏，并免费部署给全网使用。',
    pitfall: '不要一句“帮我做个微信”甩给 AI！学会拆小步、写好规则文件（GEMINI.md / CLAUDE.md）并每步实机验收。',
    resources: [
      {
        title: 'HKUDS/Game-Anything（把任何知识点变成浏览器小游戏）',
        author: '香港大学数据智能实验室',
        level: '核心必学',
        highlight: '强烈推荐联动实战',
        desc: '装在 Antigravity / Claude Code / Codex 里的开源 Skill 与框架，把枯燥学习主题自动做成可玩的 HTML5 互动小游戏，支持 `ga verify` 自动验证！',
        url: 'https://github.com/HKUDS/Game-Anything',
      },
      {
        title: 'Google Antigravity / Claude Code / OpenAI Codex 官方生态',
        author: '主流 Coding Agent 阵营',
        level: '入门桥接',
        desc: '深入掌握规则文件（GEMINI.md / CLAUDE.md）、自定义 Skills 与 MCP Server 开发，打造自己的专属数字研发团队。',
        url: 'https://github.com/modelcontextprotocol/servers',
      },
      {
        title: 'LLM Universe（大模型应用开发实战）',
        author: 'Datawhale 开源社区',
        level: '核心必学',
        desc: '面向初学者的端到端实战项目，从申请 API Key 到搭建并部署完整的个人知识库应用。',
        url: 'https://github.com/datawhalechina/llm-universe',
      },
    ],
  },
  {
    id: 'automation',
    name: '方向 D · 职场业务自动化与低代码提效',
    shortLabel: '业务自动化提效',
    badge: '非技术职场人首选',
    color: '#059669',
    forWhom: '运营、市场、行政、财务、自媒体、教师等非技术岗位，想把每周重复工作压减 50% 以上。',
    outcome: '打通“表单收集 → AI 自动整理/审核 → 飞书/表格入库通知”的零代码自动化流水线。',
    pitfall: '优先挑“每周重复 ≥ 3 次、规则明确”的小流程做自动化，千万别为一年只干一次的活折腾一周工作流。',
    resources: [
      {
        title: 'WaytoAGI 通往 AGI 之路开源知识库',
        author: 'WaytoAGI 社区',
        level: '入门桥接',
        highlight: '国内最大中文场景库',
        desc: '覆盖电商、教育、设计、自媒体与日常办公的持续更新知识库与共学案例，帮你按行业直接抄作业。',
        url: 'https://waytoagi.com',
      },
      {
        title: '扣子空间（Coze）& 豆包工作流',
        author: '字节跳动豆包体系',
        level: '入门桥接',
        desc: '国内零代码搭建专属智能体与工作流的代表平台，内置丰富联网、飞书、表格插件，免折腾网络即可上线。',
        url: 'https://www.coze.cn',
      },
      {
        title: 'Dify & n8n（开源可视化 AI 工作流引擎）',
        author: 'Dify / n8n 开源社区',
        level: '核心必学',
        desc: '全球最火的开源可视化工作流编排工具，支持自定义 Base URL / API Key 接入任意模型并连接数百个软件。',
        url: 'https://github.com/langgenius/dify',
      },
    ],
  },
];
