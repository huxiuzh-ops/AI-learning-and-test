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
import type { ActiveRoute } from './TopNav';

interface GuideViewProps {
  theme: AppTheme;
  onNavigate: (route: ActiveRoute) => void;
}

export function GuideView({ theme, onNavigate }: GuideViewProps) {
  const isDark = theme === 'dark';

  return (
    <main className="soft-reveal mx-auto w-full max-w-4xl space-y-6 px-4 pb-28 pt-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LiquidButton
          size="sm"
          iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => onNavigate('home')}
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
              desc: '在每关第 4 步写完对比内容，点击提交按钮。',
            },
            {
              step: '第 2 步',
              icon: <CheckCircle2 className="h-5 w-5 text-blue-500" />,
              title: '拖入截图点提交',
              desc: '系统自动预填表单，可粘贴截图，点绿色按钮即完成。',
            },
            {
              step: '第 3 步',
              icon: <Bot className="h-5 w-5 text-emerald-500" />,
              title: '自动初评与点评',
              desc: 'AI 助教先给改进建议，导师复核后打上评级标签。',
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
            提交后自动标记为「待批改」，点评完成后更新为「已通过」「优秀作业」或「建议优化」。
          </LiquidAlert>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <LiquidButton tint="#0284C7" onClick={() => onNavigate('level1')}>
            去完成第 1 关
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
            打开 github.com 点击右上角注册即可（QQ 邮箱 / 163 / Gmail 都支持）。注册后你提交的每份作品都会永久留档，后面学 Skill 也能接着用。
          </p>
        </LiquidAccordionItem>
        <LiquidAccordionItem
          value="faq-2"
          title="AI 助教自动初评怎么开启？"
          subtitle="给仓库管理员的配置说明"
        >
          <p className="text-xs leading-relaxed opacity-85">
            在仓库设置中填入一个大模型 API 密钥（如 DeepSeek、Gemini 等），学员交作业后 15 秒内就会自动收到 100 分制诊断与改写建议；未配置时也会正常发送收件回执，由人工点评。
          </p>
        </LiquidAccordionItem>
        <LiquidAccordionItem
          value="faq-3"
          title="暂时打不开 GitHub 提交页怎么办？"
          subtitle="本地自动存草稿 + 一键复制"
        >
          <p className="text-xs leading-relaxed opacity-85">
            草稿会自动存在你的浏览器里，也可以点「复制作业全文」保存下来，随时发到群里或稍后粘贴提交。
          </p>
        </LiquidAccordionItem>
      </LiquidAccordion>
    </main>
  );
}
