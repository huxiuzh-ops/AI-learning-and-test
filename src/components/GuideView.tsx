import {
  GlassCard,
  LiquidAccordion,
  LiquidAccordionItem,
  LiquidAlert,
  LiquidButton,
  LiquidChip,
} from '@liquefy-ui/react';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Sparkles,
  Tag,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { AppTheme } from '../hooks/useProgress';

interface GuideViewProps {
  theme: AppTheme;
  onGoHome: () => void;
  onSelectLevel: (levelId: number) => void;
}

export function GuideView({ theme, onGoHome, onSelectLevel }: GuideViewProps) {
  const isDark = theme === 'dark';

  return (
    <main className="soft-reveal mx-auto w-full max-w-4xl space-y-6 px-4 pb-28 pt-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LiquidButton
          size="sm"
          iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={onGoHome}
        >
          返回地图
        </LiquidButton>
        <LiquidChip
          size="sm"
          variant="tinted"
          tint="#0284C7"
          icon={<Sparkles className="h-3.5 w-3.5" />}
        >
          零代码门槛 · 3 步提交
        </LiquidChip>
      </div>

      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        title="如何交作业并获得点评？"
        description="完全不用懂代码或 Git 命令，像发帖子一样填表提交即可。"
        className="glass-static p-6 sm:p-8"
      >
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              step: '第 1 步',
              icon: <FileCheck2 className="h-5 w-5 text-sky-500" />,
              title: '网页里填好草稿',
              desc: '在任意关卡第 4 步写完内容，点击绿色提交按钮。',
            },
            {
              step: '第 2 步',
              icon: <CheckCircle2 className="h-5 w-5 text-blue-500" />,
              title: '贴图/录屏/文件点提交',
              desc: '系统自动匹配 3 套专用表单（图文录屏 / Skill 技能包 / 作品秀），支持直接贴图或拖入 MP4 录屏。',
            },
            {
              step: '第 3 步',
              icon: <Bot className="h-5 w-5 text-emerald-500" />,
              title: '多模态 AI 看图初评 + 点评',
              desc: 'Google Gemini 助教自动做 Skill 体检并结合截图点评，优秀作品可入选「学员作品展厅」。',
            },
          ].map((item) => (
            <div
              key={item.step}
              className={`rounded-2xl p-4 space-y-2 ${
                isDark ? 'readable-pane-dark' : 'readable-pane-light'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold opacity-65">{item.step}</span>
                {item.icon}
              </div>
              <div className="text-sm font-bold">{item.title}</div>
              <p className="text-xs leading-relaxed opacity-80">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <LiquidAlert
            severity="info"
            title="作业标签说明"
            icon={<Tag className="h-4 w-4" />}
          >
            提交后自动标记对应关卡（如 <code>level-03</code>）与「待批改」，点评后会更新为「已通过」「优秀作业」或「建议优化」。
          </LiquidAlert>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <LiquidButton tint="#0284C7" onClick={() => onSelectLevel(0)}>
            从第 0 关起手出发
          </LiquidButton>
          <a
            href={SITE_CONFIG.issuesUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex"
          >
            <LiquidButton iconAfter={<ExternalLink className="h-3.5 w-3.5" />}>
              打开作业区
            </LiquidButton>
          </a>
        </div>
      </GlassCard>

      <LiquidAccordion
        radius={26}
        veil={isDark ? 0.78 : 0.7}
        defaultValue={['faq-1']}
        className="glass-static p-2"
      >
        <LiquidAccordionItem
          value="faq-1"
          title="没有 GitHub 账号怎么办？"
          subtitle="用常用邮箱 2 分钟免费注册"
        >
          <p className="text-xs leading-relaxed opacity-85">
            打开 github.com 点击右上角注册即可（QQ 邮箱 / 163 / Gmail 都支持）。注册后你提交的每份作品都会永久留档，后面写 Skill 也能接着用。
          </p>
        </LiquidAccordionItem>
        <LiquidAccordionItem
          value="faq-2"
          title="Google 免费 Gemini AI 助教怎么开启？"
          subtitle="给仓库管理员：只需填入 1 个免费密钥"
        >
          <p className="text-xs leading-relaxed opacity-85">
            前往 Google AI Studio 免费申请 API Key，登录 GitHub 仓库后在 Settings → Secrets and variables → Actions 中新建名为 <code>GEMINI_API_KEY</code> 的密钥即可自动生效，脚本会自动探测并选用当前账号最新可用的免费 Flash 模型。
          </p>
        </LiquidAccordionItem>
        <LiquidAccordionItem
          value="faq-3"
          title="暂时打不开 GitHub 提交页怎么办？"
          subtitle="本地自动存草稿 + 一键复制"
        >
          <p className="text-xs leading-relaxed opacity-85">
            每关的草稿都会自动保存在浏览器里，也可以点「复制作业全文」随时粘贴到交流群或稍后提交。
          </p>
        </LiquidAccordionItem>
      </LiquidAccordion>
    </main>
  );
}
