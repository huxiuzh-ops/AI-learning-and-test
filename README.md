# AI 实战通识馆 · 零基础交互闯关学习站

面向 0 基础普通人的现代 AI 科普与生产力实战平台：采用 **Liquefy UI** 液态玻璃交互界面，以 **「通俗图解 → 互动沙盒 → 随堂测验 → GitHub 真实交付与点评」** 的四步闭环，带大家从「别把 AI 当百度」一路进阶到「手搓 Skill 与搭建自己的 Agent」。

- 🌐 **在线学习站**：[https://huxiuzh-ops.github.io/AI-learning-and-test/](https://huxiuzh-ops.github.io/AI-learning-and-test/)
- 📝 **学员作业与点评区**：[GitHub Issues](https://github.com/huxiuzh-ops/AI-learning-and-test/issues)

---

## 当前 MVP 进度

- [x] 液态玻璃全站框架（支持暗色极光 / 亮色清透双主题、本地学习进度自动存档）
- [x] 8 关完整 AI 生产力路线图（涵盖 Context、SOP、Skill、MCP、Agent、Workflow）
- [x] **第 1 关《别把 AI 当百度》完整上线**（心智对比图解 + 2 套高频场景 Context 液态开关沙盒 + 3 题随堂找茬测验 + 一键预填 GitHub Issue 交付）
- [x] GitHub Pages 自动构建部署 + 图形化作业提交表单 + AI 助教自动初评工作流
- [ ] 第 2~8 关持续解锁中（下一站：第 2 关结构化 SOP / 第 3 关什么是 Skill）

---

## 本地开发与预览

```bash
npm install
npm run dev
```

生产构建检查：

```bash
npm run build
```

---

## 上线与开启「AI 助教自动初评」配置指南

### 1. 开启 GitHub Pages 在线访问（免费）
1. 将代码推送到 `main` 分支；
2. 打开仓库 **Settings → Pages**；
3. 在 **Build and deployment → Source** 中选择 **GitHub Actions**；
4. 等待 `Deploy to GitHub Pages` 工作流跑绿后，即可访问：
   `https://huxiuzh-ops.github.io/AI-learning-and-test/`

### 2. 开启 GitHub Actions「AI 助教自动初评」（可选，支持免费/超低价模型）
仓库已内置 `.github/workflows/ai-review.yml` 与 `.github/scripts/ai-review.mjs`：
- **未配置密钥时**：学员交作业仍会自动收到“基础格式校验 + 已入队人工批改”的友好回执，不会报错；
- **配置密钥开启 AI 初评**：
  1. 进入仓库 **Settings → Secrets and variables → Actions**；
  2. 在 **Secrets** 新建 `AI_API_KEY`，填入任意 OpenAI 兼容接口密钥（如 DeepSeek、Google Gemini OpenAI 兼容端点、硅基流动等）；
  3. （可选）在 **Variables** 新建：
     - `AI_BASE_URL`（默认 `https://api.deepseek.com/v1`）
     - `AI_MODEL`（默认 `deepseek-chat`）
  4. 之后每当学员通过作业表单提交新 Issue，AI 助教将在 15 秒内给出 100 分制初评、亮点拆解与进阶改写建议。
