<div align="center">

# ✨ AI 实战通识馆（AI Learning & Test）

**面向零基础普通人的现代 AI 互动闯关学习站 · v2 全景升级版**  
*从「选对 2026 主流 Agent 工具、配通 Base URL 与 API Key」，一路玩通「Context、RAG、Skill、MCP、Agent 调度」，再直通「4 大权威进阶路线」*

[![在线学习站](https://img.shields.io/badge/在线体验-GitHub%20Pages-0284C7?style=for-the-badge&logo=githubpages&logoColor=white)](https://huxiuzh-ops.github.io/AI-learning-and-test/)
[![官方宣传片](https://img.shields.io/badge/1080p%20宣传片-66s%20有声版-EC4899?style=for-the-badge&logo=youtube&logoColor=white)](docs/demo/AI_Learning_Promo_LiquidGlass_1080p.mp4)
[![学员作业墙](https://img.shields.io/badge/实战交付-GitHub%20Issues-10B981?style=for-the-badge&logo=github&logoColor=white)](https://github.com/huxiuzh-ops/AI-learning-and-test/issues)
[![AI 助教](https://img.shields.io/badge/AI%20自动初评-Google%20Gemini%20免费层-F59E0B?style=for-the-badge&logo=google&logoColor=white)](#-开启-google-gemini-免费-ai-助教自动初评)

<br />

<a href="docs/demo/AI_Learning_Promo_LiquidGlass_1080p.mp4" title="点击查看 66 秒 1080p 完整有声宣传片">
  <img src="docs/demo/promo-preview.gif" alt="AI 实战通识馆 · 66 秒 1080p 液态玻璃宣传片高光动态预览" width="92%" />
</a>

<sub>🎬 上方为 6 幕宣传片高光动态预览 · 点击预览图或 <a href="docs/demo/AI_Learning_Promo_LiquidGlass_1080p.mp4"><b>观看 66 秒 1080p 完整有声版（温润女声解说 + BGM + 中英双语字幕）</b></a></sub>

</div>

---

## 🎬 官方项目宣传片（1080p Full HD · 清透液态玻璃风）

由仓库内置的纯代码化 Shotcraft 动效渲染引擎（[`promo_studio/`](promo_studio/)）逐帧合成，全程 66 秒 1080p 高清画面，包含 **真实界面实拍、圆形光波换肤、实时运转的《Token 窗口守卫战》游戏实录、GitHub 真实 `gemini-3.6-flash` AI 助教初评** 以及广播级中文女声解说与动态闪避配乐：

- ▶️ **1080p 完整有声成片**：[`docs/demo/AI_Learning_Promo_LiquidGlass_1080p.mp4`](docs/demo/AI_Learning_Promo_LiquidGlass_1080p.mp4)
- 🛠️ **宣传片代码化制作流水线**：[`promo_studio/capture_real_ui.py`](promo_studio/capture_real_ui.py) · [`promo_studio/stage_liquid_glass.html`](promo_studio/stage_liquid_glass.html) · [`promo_studio/render_promo.py`](promo_studio/render_promo.py)

> 💡 **升级为 GitHub 首页原生内嵌有声播放器（10 秒）**：在 GitHub 网页版点击 `README.md` 右上角铅笔编辑，将本地 `docs/demo/AI_Learning_Promo_LiquidGlass_1080p.mp4` 直接拖入编辑框，GitHub 会自动托管并替换为可直接点击播放的原生 1080p 有声视频播放器。

---

## 💡 为什么做这个项目？

很多零基础朋友学 AI 时最容易被三件事劝退：
1. **不知道打开电脑先装啥**：豆包/扣子工作流、Google Antigravity（反重力）、Claude Code、OpenAI Codex、Trae 一大堆工具分不清；
2. **卡在“水电煤”配置与概念黑话**：看到 `Base URL`、`API Key`、`401/404/429`、`Skill`、`MCP`、`RAG`、`Agent` 就发怵；
3. **学完入门不知道往哪深造**：想学底层算法或 Agent 工程时缺乏清晰权威的书单与开源路线。

**AI 实战通识馆** 用一套 **「5 阶段 11 关递进骨架 + Game-Anything 互动小游戏 + 独立《进阶藏经阁》 + Google Gemini 免费 AI 助教点评」**，帮你真正从“知道概念”跨越到“装好武器、配通 API、做出作品、找到进阶方向”。

---

## 🖼️ 实机界面预览

- **Apple 液态玻璃（Liquid Glass）高颜值体验**：基于 `Liquefy UI` 构建，默认清透日光浅色风格（支持切换深空黑曜石暗色），阅读大卡片稳如印刷、按钮/开关/液态水球自带灵动弹性。
- **玩中学（受 `HKUDS/Game-Anything` 启发）**：告别单调文字教程，内置《30 秒工具选型器》《API 接线排障官》《Agent 步数指挥官》与作品展厅《Token 窗口守卫战》等互动实验台。

<p align="center">
  <img src="docs/screenshots/home-light.png" alt="AI 实战通识馆 · 清透日光液态玻璃首页" width="92%" />
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/level1-api-game.png" alt="第 1 关：API 接线排障官小游戏" />
      <br />
      <sub><b>第 1 关 · 互动排障小游戏《API 接线排障官》</b><br />亲手排查 401 / 404 / 400 / 429，彻底吃透 Base URL、API Key 与 Model</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/level3-skill.png" alt="第 5 关：什么是 Skill 实操沙盒" />
      <br />
      <sub><b>第 5 关 · 手搓你的第 1 份 SKILL.md 技能包</b><br />实时拼装触发时机、风格步骤与去 AI 味禁区，附真实软件存放路径</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/level5-agent.png" alt="第 7 关：Agent 三要素与步数指挥官" />
      <br />
      <sub><b>第 7 关 · Agent 三要素消融与《步数指挥官》策略游戏</b><br />4 步预算内调度大脑、上下文与工具，体验 Harness 调度闭环</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/advanced-paths.png" alt="独立模块：进阶藏经阁 4 大方向路线" />
      <br />
      <sub><b>独立模块 · 《进阶藏经阁》4 大权威进阶路线</b><br />收录李沐《动手学深度学习》、李博杰《深入理解 AI Agent》、Game-Anything 与 WaytoAGI</sub>
    </td>
  </tr>
</table>

---

## 🗺️ 5 阶段 · 11 关完整知识骨架（均已开放体验）

全站共 **11 个实战关卡 · 3 个特色互动游戏/选型器 · 33 道随堂找茬测验 · 11 项真实交付任务**（总计 1100 分，本地自动存档）：

| 关卡 | 阶段 | 主题与核心收获 | 互动实验 / 小游戏 | 学员真实交付物 |
| :--- | :--- | :--- | :--- | :--- |
| **第 0 关** ⭐ | 起手与基建 | **主流 AI 与 Agent 工具全景**（豆包/扣子、Antigravity、Claude Code、Codex、Trae） | **《30 秒工具选型器》** + 5 大阵营速查卡 | 定下未来 30 天的 2 款主力工具与起步任务 |
| **第 1 关** 🎮 | 起手与基建 | **玩转 API：Base URL、API Key 与 Model**（含免费额度与防泄露红线） | **小游戏《API 接线排障官》**（修通 401/404/400/429） | 领 1 个免费 Key 跑通首个客户端/工作流配置 |
| **第 2 关** | 上下文与记忆 | **别把 AI 当百度**：大模型上下文与 Token 桌面机制 | Context 开关对比沙盒（请假 / 会议纪要） | 1 组「改造前 vs 改造后」真实提问对比 |
| **第 3 关** | 上下文与记忆 | **给 AI 写岗位说明书**：结构化 SOP 与负面禁区 | SOP 积木组装沙盒（客户售后 / 部门周报） | 1 份个人高频场景专属 SOP 模板 |
| **第 4 关** ⭐ | 上下文与记忆 | **外挂大脑：记忆与知识库（RAG）**（NotebookLM / ima / 扣子知识库） | 闭卷瞎猜 → 开卷溯源对比沙盒 | 搭建 1 个迷你个人资料库并测试溯源问答 |
| **第 5 关** ⭐ | Skill 与工具 | **什么是 Skill？**（附 Antigravity / Claude Code / 扣子真实存放位置） | 实时拼装 `SKILL.md` 沙盒（小红书 / 黑话翻译） | 亲手写出 1 份可复用 `SKILL.md` 技能包 |
| **第 6 关** | Skill 与工具 | **工具调用与 MCP**：给 AI 插上 Type-C 手脚（含真实配置说明） | MCP 接口连接实验（搜索 + 文档 + 日历） | 1 条跨软件任务的工具连接与安全权限清单 |
| **第 7 关** 🎮 | 驾驭 Agent | **深入理解 Agent**：`LLM + Context + Tools` 与 Harness 循环 | **策略小游戏《Agent 步数指挥官》**（4 步预算与消融实验） | 1 份「我想拥有的数字员工」三要素拆解卡 |
| **第 8 关** | 驾驭 Agent | **搭出你的第 1 个 Agent**：无代码（豆包/扣子）& Vibe Coding / Game-Anything 双轨 | 零代码配置清单装配台 + 双轨落地指南 | 搭出 1 个微型助手或用 Game-Anything 造小游戏 |
| **第 9 关** | 避坑与毕业 | **固定流程（Workflow）vs 自主 Agent**：主干流水线 + 局部智能 | 80 张报销发票架构选型沙盒 | 2 个身边场景的架构选型判断与理由 |
| **第 10 关** 🎓 | 避坑与毕业 | **防翻车红线与毕业实战**：反幻觉、隐私脱敏与人工拍板 | AI 排雷与安全体检沙盒 | 毕业大作品：个人真实 AI 提效改造案例 |

---

## 🎓 独立模块：《进阶藏经阁》4 大权威方向

通关后可直接在站内「进阶藏经阁」按目标开启专业深造：
- **方向 A · AI 底层原理与深度学习**：`Transformer Explainer` → **李沐《动手学深度学习》（[zh.d2l.ai](https://zh.d2l.ai/)）** → Karpathy《Zero to Hero》 → Datawhale `happy-llm`
- **方向 B · AI Agent 架构与工程进阶**：**李博杰《深入理解 AI Agent》（[bojieli/ai-agent-book](https://github.com/bojieli/ai-agent-book) 全 10 章）** → Datawhale `hello-agents` → Hugging Face `agents-course` → Microsoft `ai-agents-for-beginners`
- **方向 C · AI 编程与 Vibe Coding 造产品**：**[HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything)**（用 AI 把知识点做成网页小游戏）→ Antigravity / Claude Code / Codex + MCP Server → Datawhale `llm-universe`
- **方向 D · 业务自动化与效率提效**：[WaytoAGI](https://waytoagi.com) 知识库 → 扣子空间 / 豆包工作流 → Dify & n8n

---

## 🔄 零代码 GitHub 共学与点评闭环

```mermaid
flowchart LR
  A["1. 玩互动沙盒与小游戏<br/>理解底层原理与配置"] --> B["2. 完成 3 题快测<br/>检验真实掌握"]
  B --> C["3. 一键预填跳转<br/>GitHub Issue 交作业"]
  C --> D["4. Google Gemini 助教<br/>15 秒自动初评"]
  D --> E["5. 导师人工复核<br/>打标签：已通过 / 优秀作业"]
```

- **3 套专用图形化交付入口**：
  - `.github/ISSUE_TEMPLATE/01-practice-report.yml`（📝 实战图文 & MP4 录屏作业）
  - `.github/ISSUE_TEMPLATE/02-skill-package.yml`（🧩 `SKILL.md` 技能包交付）
  - `.github/ISSUE_TEMPLATE/03-project-showcase.yml`（🚀 作品秀：在线 Agent / 网页工具 / `Game-Anything` 小游戏）
- **多模态 AI 助教初评**：`.github/workflows/ai-review.yml` + `.github/scripts/ai-review.mjs`（支持自动发现最新 Gemini Flash 模型、**多模态看图点评**、`SKILL.md` 4 项结构体检与防刷降级）
- **社区作品展厅共创目录**：`public/showcase/games/`（单文件 HTML 小游戏，含 001 号示范游戏《Token 窗口守卫战》）与 `showcase/skills/`（精选可一键复制的 `SKILL.md` 技能超市）

---

## 🤖 开启 Google Gemini 免费 AI 助教自动初评（3 分钟搞定）

仓库已原生默认适配 **Google Gemini 免费层 API**（脚本会先自动查询当前 Key 下最新可用的活跃 Flash 模型，永不因老版本下架而失效），只需配置 **1 个密钥** 即可免费跑通：

### 第 1 步：免费申请 Google Gemini API Key
1. 打开 Google AI Studio 密钥页：**https://aistudio.google.com/apikey**
2. 登录 Google 账号，点击 **Create API key** 并复制生成的 `AIza...` 密钥。

### 第 2 步：把密钥填进你的 GitHub 仓库
> ⚠️ **注意**：请先确保浏览器已**登录你的 GitHub 账号**（未登录访问 `settings` 链接会显示 404）。

1. 登录 GitHub 打开本仓库主页 → 点击顶部最右侧 **Settings（设置）**；
2. 左侧菜单依次点击 **Security → Secrets and variables → Actions**；
3. 在 **Secrets** 页签点击 **New repository secret**：
   - **Name**：`GEMINI_API_KEY`
   - **Secret**：粘贴刚才复制的 `AIza...` 密钥
4. 点击 **Add secret** 保存即可！无需填写其他变量，后续学员提交作业 Issue 后约 15 秒即可收到 AI 助教初评。

---

## 🚀 开启 GitHub Pages 在线部署 & 本地运行

1. 登录 GitHub 打开仓库 **Settings → Pages**，在 **Source** 选择 **GitHub Actions**；
2. 确认 **Actions** 中 `Deploy to GitHub Pages` 变绿，即可访问：  
   **https://huxiuzh-ops.github.io/AI-learning-and-test/**

```bash
npm install
npm run dev    # 本地预览 http://localhost:5173/
npm run build  # 类型检查与生产构建
```

---

## 🛠️ 技术栈与灵感致谢

- **前端与视觉**：React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + [Liquefy UI](https://liquefy-ui.com)
- **内容与架构参考**：[李博杰《深入理解 AI Agent》](https://github.com/bojieli/ai-agent-book)、[李沐《动手学深度学习》](https://zh.d2l.ai/)、[HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything)、[Datawhale](https://github.com/datawhalechina)、[WaytoAGI](https://waytoagi.com)、[Microsoft AI Agents for Beginners](https://github.com/microsoft/ai-agents-for-beginners) 以及 AI 科普博主 **秋芝2046**。
