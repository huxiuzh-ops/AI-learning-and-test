import { useState } from 'react';
import {
  GlassCard,
  LiquidAlert,
  LiquidChip,
  LiquidSegmented,
} from '@liquefy-ui/react';
import { CheckCircle2, Compass, Cpu, Sparkles, Terminal } from 'lucide-react';
import type { AppTheme } from '../../hooks/useProgress';

interface ToolPickerSandboxProps {
  theme: AppTheme;
  onComplete: () => void;
}

type GoalKey = 'office' | 'nocode' | 'vibecoding' | 'prodev';
type StyleKey = 'visual' | 'terminal';
type NetworkKey = 'cn' | 'global';

interface ToolRecommendation {
  primary: string;
  secondary: string;
  badge: string;
  reason: string;
  firstAction: string;
  ruleFile: string;
}

const TOOL_CARDS = [
  {
    name: '豆包 / 扣子空间',
    tag: '国内零门槛首选',
    fit: '日常办公总结 + 零代码拖拉拽搭小助手',
    rule: '可视化人设与工作流，免写代码、国内直连极顺手',
    color: '#0284C7',
  },
  {
    name: 'Google Antigravity（反重力）',
    tag: '可视化多 Agent IDE',
    fit: '图形界面指挥多代理做网站、自动化与操控浏览器',
    rule: '支持 GEMINI.md / Skills / MCP，不爱黑框命令行的首选',
    color: '#2563EB',
  },
  {
    name: 'Claude Code',
    tag: '终端架构师',
    fit: '命令行里深度理解大型项目、严谨改代码与安全把关',
    rule: '配合 CLAUDE.md 与自定义 Skills，复杂重构天花板',
    color: '#7C3AED',
  },
  {
    name: 'OpenAI Codex',
    tag: '云端 + 终端全能执行',
    fit: '与 ChatGPT 生态打通，云端沙盒异步跑任务与写脚本',
    rule: '支持只读 / 写入 / 全权限三级模式，终端执行稳健',
    color: '#059669',
  },
  {
    name: 'Trae / Cursor',
    tag: 'AI 编辑器代表',
    fit: '边看代码边用大白话改页面，零基础尝鲜 Vibe Coding',
    rule: 'Trae 国内直连顺手，Cursor 生态成熟、补全丝滑',
    color: '#D97706',
  },
];

function computeRecommendation(
  goal: GoalKey,
  style: StyleKey,
  network: NetworkKey,
): ToolRecommendation {
  if (goal === 'office') {
    return {
      primary: network === 'cn' ? '豆包（桌面/网页）+ DeepSeek' : 'Claude / ChatGPT + NotebookLM',
      secondary: '飞书 / ima 知识库',
      badge: '日常提效 · 零门槛',
      reason: '你的核心是把读写、会议、表格效率翻倍，不需要碰复杂代码编辑器，选 1 个顺手主力聊天 + 1 个文档知识库就够用。',
      firstAction: '今天就把手头最乱的一份会议记录或长 PDF 丢进去，按第 2 关方法整理出带责任人的清单。',
      ruleFile: '把常用提问模板存成个人笔记或豆包专属智能体',
    };
  }
  if (goal === 'nocode') {
    return {
      primary: network === 'cn' ? '扣子空间（Coze） / 豆包工作流' : 'Dify / n8n + Google Gemini 免费 API',
      secondary: '飞书多维表格 AI 字段',
      badge: '零代码自动化',
      reason: '你想让 AI 按固定规则持续替你干活，又不想写代码——拖拉拽工作流平台最省心，10 分钟就能搭出可分享给同事的助手。',
      firstAction: '注册扣子空间或 Dify，创建一个只干 1 件小事的“周五周报小助理”并挂载 2 篇旧周报范本。',
      ruleFile: '在平台“系统指令 + 知识库”中固化你的风格与禁区',
    };
  }
  if (goal === 'vibecoding') {
    if (network === 'cn') {
      return {
        primary: 'Trae（AI IDE Agent 模式）',
        secondary: 'Google Gemini / DeepSeek API + GitHub Pages',
        badge: '国内顺手 · 动嘴做软件',
        reason: '想零基础用大白话做出个人网站、效率小工具并免费上线，Trae 国内直连无网络折腾，可视化边聊边看页面效果。',
        firstAction: '打开 Trae 新建空文件夹，直接说“帮我做一个番茄钟网页并能导出今日总结”，体验全自动生成！',
        ruleFile: '在项目根目录放 1 份中文规则说明，规定语言与审美风格',
      };
    }
    return {
      primary:
        style === 'visual'
          ? 'Google Antigravity（反重力）'
          : 'Claude Code / OpenAI Codex CLI',
      secondary: 'GitHub Pages 免费自动部署',
      badge: '旗舰级 Vibe Coding',
      reason:
        style === 'visual'
          ? 'Antigravity（反重力）拥有可视化工作台、内置浏览器实时验收与多 Agent 协作，不懂命令行也能直接造出完整产品！'
          : '你喜欢命令行的高效掌控感，Claude Code / Codex 在终端里规划全局文件、跑构建测试一气呵成。',
      firstAction: '创建一个空文件夹，写一句需求让 Agent 替你生成第 1 个交互小工具并推上 GitHub Pages！',
      ruleFile:
        style === 'visual'
          ? '项目根目录配置 GEMINI.md + 自定义 Skills'
          : '项目根目录配置 CLAUDE.md + 安全权限确认',
    };
  }
  // prodev
  return {
    primary:
      style === 'terminal'
        ? 'Claude Code + OpenAI Codex'
        : 'Google Antigravity（反重力）+ Cursor',
    secondary: '自定义 MCP Server + Skills 工程体系',
    badge: '专业工程深度协作',
    reason: '面对真实多文件工程，建议以终端深度推理 + 可视化并行 Agent 互补，用规则文件和 Skills 锁死团队代码规范。',
    firstAction: '先给当前代码库补齐 `CLAUDE.md` / `GEMINI.md`（写清构建命令、测试脚本与禁忌），AI 产出质量立刻翻倍。',
    ruleFile: 'CLAUDE.md / GEMINI.md + .github/workflows 自动化评审',
  };
}

export function ToolPickerSandbox({
  theme,
  onComplete,
}: ToolPickerSandboxProps) {
  const [goal, setGoal] = useState<GoalKey>('vibecoding');
  const [style, setStyle] = useState<StyleKey>('visual');
  const [network, setNetwork] = useState<NetworkKey>('global');
  const [touched, setTouched] = useState<boolean>(false);

  const isDark = theme === 'dark';
  const paneClass = isDark ? 'readable-pane-dark' : 'readable-pane-light';
  const rec = computeRecommendation(goal, style, network);

  const handleInteract = (fn: () => void) => {
    fn();
    if (!touched) {
      setTouched(true);
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      {/* 上半部分：30 秒互动选型器 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard
          interactive={false}
          radius={28}
          veil={isDark ? 0.8 : 0.72}
          title="30 秒选出你的起手工具组合"
          description="点选下面 3 项，右侧实时生成最适合你的 2026 主力方案"
          className="glass-static lg:col-span-5 space-y-5 p-5 sm:p-6"
        >
          <div className="space-y-2">
            <div className="text-xs font-bold opacity-75">1. 你现在最想用 AI 做什么？</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'office' as const, label: '日常写文档/总结' },
                { key: 'nocode' as const, label: '零代码搭自动助手' },
                { key: 'vibecoding' as const, label: '大白话做网页/工具' },
                { key: 'prodev' as const, label: '严肃研发写项目' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleInteract(() => setGoal(item.key))}
                  className={`cursor-pointer rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                    goal === item.key
                      ? 'bg-sky-500 text-white shadow-sm'
                      : `${paneClass} hover:opacity-90`
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold opacity-75">2. 你更习惯哪种操作界面？</div>
            <LiquidSegmented
              size="sm"
              label="选择操作界面偏好"
              value={style}
              onValueChange={(v) => handleInteract(() => setStyle(v as StyleKey))}
              options={[
                { value: 'visual', label: '可视化点鼠标（推荐新手）' },
                { value: 'terminal', label: '命令行终端（极速高效）' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold opacity-75">3. 网络访问条件？</div>
            <LiquidSegmented
              size="sm"
              label="选择网络条件"
              value={network}
              onValueChange={(v) =>
                handleInteract(() => setNetwork(v as NetworkKey))
              }
              options={[
                { value: 'cn', label: '国内直连优先' },
                { value: 'global', label: '全球旗舰工具均可' },
              ]}
            />
          </div>
        </GlassCard>

        {/* 右侧：专属匹配结果 */}
        <GlassCard
          interactive={false}
          radius={28}
          veil={isDark ? 0.8 : 0.72}
          className="glass-static lg:col-span-7 flex flex-col justify-between p-5 sm:p-7"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <LiquidChip
                size="sm"
                variant="tinted"
                tint="#0284C7"
                icon={<Sparkles className="h-3.5 w-3.5" />}
              >
                {rec.badge}
              </LiquidChip>
              {touched && (
                <LiquidChip
                  size="sm"
                  variant="tinted"
                  tint="#10B981"
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                >
                  已完成本关选型实验 (+20)
                </LiquidChip>
              )}
            </div>

            <div className={`rounded-2xl p-5 space-y-3 ${paneClass}`}>
              <div className="flex items-center gap-2 text-xs font-bold opacity-70">
                <Cpu className="h-4 w-4 text-sky-500" />
                为你推荐的主力组合
              </div>
              <div className="text-xl font-extrabold tracking-tight text-sky-600 dark:text-sky-400">
                {rec.primary}
              </div>
              <div className="text-xs opacity-80">
                <strong>最佳搭档：</strong>
                {rec.secondary}
              </div>
              <p className="text-sm leading-relaxed opacity-90">{rec.reason}</p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className={`rounded-2xl p-4 space-y-1.5 text-xs ${paneClass}`}>
                <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                  <Compass className="h-3.5 w-3.5" />
                  今天就能做的第 1 步
                </div>
                <p className="leading-relaxed opacity-85">{rec.firstAction}</p>
              </div>

              <div className={`rounded-2xl p-4 space-y-1.5 text-xs ${paneClass}`}>
                <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400">
                  <Terminal className="h-3.5 w-3.5" />
                  记住它的“规矩入口”
                </div>
                <p className="leading-relaxed opacity-85">{rec.ruleFile}</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <LiquidAlert severity="info" title="选型避坑提醒">
              不要一口气买 5 个会员！先锁定上面 1 套主力组合用满 7 天，遇到瓶颈再按需扩充。
            </LiquidAlert>
          </div>
        </GlassCard>
      </div>

      {/* 下半部分：5 大主流 Agent 横向对比速查卡 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        title="2026 主流 Agent 工具速查对比（收藏防迷路）"
        className="glass-static p-5 sm:p-6"
      >
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          {TOOL_CARDS.map((card) => (
            <div key={card.name} className={`rounded-2xl p-4 space-y-2 ${paneClass}`}>
              <span
                className="inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold text-white"
                style={{ background: card.color }}
              >
                {card.tag}
              </span>
              <div className="text-sm font-bold">{card.name}</div>
              <p className="text-xs leading-relaxed opacity-85">{card.fit}</p>
              <p className="border-t border-slate-500/15 pt-2 text-[11px] leading-relaxed opacity-70">
                {card.rule}
              </p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
