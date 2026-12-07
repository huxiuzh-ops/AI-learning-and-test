import { useState } from 'react';
import {
  GlassCard,
  LiquidAlert,
  LiquidButton,
  LiquidChip,
  LiquidSegmented,
  useLiquidToast,
} from '@liquefy-ui/react';
import {
  ArrowLeft,
  ClipboardCopy,
  ExternalLink,
  Gamepad2,
  Package,
  Play,
  Rocket,
  Sparkles,
  Upload,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { SHOWCASE_GAMES, SHOWCASE_SKILLS } from '../data/showcase';
import type { AppTheme } from '../hooks/useProgress';

interface ShowcaseViewProps {
  theme: AppTheme;
  onGoHome: () => void;
}

type ShowcaseTab = 'games' | 'skills' | 'submit';

export function ShowcaseView({ theme, onGoHome }: ShowcaseViewProps) {
  const [tab, setTab] = useState<ShowcaseTab>('games');
  const [playingGameId, setPlayingGameId] = useState<string>(
    SHOWCASE_GAMES[0].id,
  );
  const { toast } = useLiquidToast();

  const isDark = theme === 'dark';
  const paneClass = isDark ? 'readable-pane-dark' : 'readable-pane-light';
  const activeGame =
    SHOWCASE_GAMES.find((g) => g.id === playingGameId) ?? SHOWCASE_GAMES[0];
  const gameUrl = `${import.meta.env.BASE_URL}${activeGame.htmlPath}`;

  const handleCopySkill = async (title: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast({
        severity: 'success',
        title: `已复制「${title}」`,
        description:
          '可直接保存为 SKILL.md 放进 Antigravity / Claude Code，或贴进豆包/扣子指令框！',
      });
    } catch {
      toast({
        severity: 'warning',
        title: '请手动选中下方文本框复制',
        description: '当前浏览器环境限制了一键剪贴板。',
      });
    }
  };

  return (
    <main className="soft-reveal mx-auto w-full max-w-6xl space-y-6 px-4 pb-28 pt-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LiquidButton
          size="sm"
          iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={onGoHome}
        >
          返回闯关地图
        </LiquidButton>

        <LiquidChip
          size="sm"
          variant="tinted"
          tint="#10B981"
          icon={<Sparkles className="h-3.5 w-3.5" />}
        >
          社区共创 · 小游戏试玩 & Skill 超市
        </LiquidChip>
      </div>

      {/* 顶栏总览与 Tab 切换 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        title="学员作品展厅：边玩同学造的游戏，边拿现成 Skill 抄作业"
        description="这里精选社区优秀的单文件互动小游戏（支持 Game-Anything 共创）与开箱即用的 SKILL.md 技能包，欢迎提交你的作品上墙！"
        className="glass-static p-6 sm:p-7 space-y-5"
      >
        <div className="overflow-x-auto pb-1">
          <LiquidSegmented
            size="sm"
            label="切换作品展厅板块"
            value={tab}
            onValueChange={(v) => setTab(v as ShowcaseTab)}
            options={[
              { value: 'games', label: '🎮 小游戏试玩馆' },
              { value: 'skills', label: '🧩 Skill 技能超市' },
              { value: 'submit', label: '🚀 怎么让我的作品上墙？' },
            ]}
          />
        </div>
      </GlassCard>

      {/* ==================== Tab 1: 小游戏试玩馆 ==================== */}
      {tab === 'games' && (
        <section className="soft-reveal space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* 左侧作品列表 */}
            <div className="lg:col-span-4 space-y-3">
              {SHOWCASE_GAMES.map((game) => {
                const selected = game.id === activeGame.id;
                return (
                  <div
                    key={game.id}
                    onClick={() => setPlayingGameId(game.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPlayingGameId(game.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <GlassCard
                      interactive={false}
                      radius={24}
                      veil={isDark ? 0.8 : 0.74}
                      tint={selected ? '#0284C7' : undefined}
                      className="glass-static p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <LiquidChip
                          size="sm"
                          variant="tinted"
                          tint="#7C3AED"
                          icon={<Gamepad2 className="h-3 w-3" />}
                        >
                          {game.badge}
                        </LiquidChip>
                        <span className="text-xs opacity-65">{game.levelTag}</span>
                      </div>
                      <h3 className="text-base font-bold">{game.title}</h3>
                      <p className="text-xs leading-relaxed opacity-80">
                        {game.summary}
                      </p>
                      <div className="pt-1 text-[11px] font-medium opacity-65">
                        作者：{game.author}
                      </div>
                    </GlassCard>
                  </div>
                );
              })}

              <GlassCard
                interactive={false}
                radius={24}
                veil={isDark ? 0.75 : 0.68}
                className="glass-static p-5 space-y-3"
              >
                <div className="text-sm font-bold">下一位上墙的就是你！</div>
                <p className="text-xs leading-relaxed opacity-80">
                  用 Antigravity / Claude Code + 开源项目{' '}
                  <code>HKUDS/Game-Anything</code> 把你行业里的知识点做成 1 个{' '}
                  <code>.html</code> 文件，就能直接嵌入这里给全网玩！
                </p>
                <LiquidButton
                  size="sm"
                  tint="#0284C7"
                  onClick={() => setTab('submit')}
                >
                  查看投稿与上传步骤 →
                </LiquidButton>
              </GlassCard>
            </div>

            {/* 右侧在线试玩台 */}
            <GlassCard
              interactive={false}
              radius={28}
              veil={isDark ? 0.8 : 0.74}
              className="glass-static lg:col-span-8 p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <Play className="h-4 w-4 text-sky-500" />
                  <span className="text-sm font-bold">
                    正在试玩：{activeGame.title}
                  </span>
                </div>
                <a
                  href={gameUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex"
                >
                  <LiquidButton
                    size="sm"
                    iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
                  >
                    新标签全屏畅玩
                  </LiquidButton>
                </a>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-500/15 bg-white">
                <iframe
                  title={activeGame.title}
                  src={gameUrl}
                  className="h-[560px] w-full border-0"
                  sandbox="allow-scripts"
                />
              </div>
            </GlassCard>
          </div>
        </section>
      )}

      {/* ==================== Tab 2: Skill 技能超市 ==================== */}
      {tab === 'skills' && (
        <section className="soft-reveal space-y-4">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {SHOWCASE_SKILLS.map((skill) => (
              <GlassCard
                key={skill.id}
                interactive={false}
                radius={26}
                veil={isDark ? 0.8 : 0.72}
                className="glass-static flex flex-col justify-between p-5 sm:p-6 space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <LiquidChip
                      size="sm"
                      variant="tinted"
                      tint="#0284C7"
                      icon={<Package className="h-3 w-3" />}
                    >
                      {skill.category}
                    </LiquidChip>
                    <span className="font-mono text-xs opacity-65">
                      {skill.name}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold">{skill.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed opacity-80">
                      {skill.summary}
                    </p>
                  </div>

                  <pre
                    className={`max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl p-4 font-mono text-xs leading-relaxed ${paneClass}`}
                  >
                    {skill.content}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs opacity-65">{skill.author}</span>
                  <div className="flex flex-wrap gap-2">
                    <LiquidButton
                      size="sm"
                      tint="#10B981"
                      iconBefore={<ClipboardCopy className="h-3.5 w-3.5" />}
                      onClick={() => handleCopySkill(skill.title, skill.content)}
                    >
                      一键复制 SKILL.md
                    </LiquidButton>
                    <a
                      href={`${SITE_CONFIG.repoUrl}/blob/main/${skill.repoPath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex"
                    >
                      <LiquidButton
                        size="sm"
                        iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
                      >
                        看源文件
                      </LiquidButton>
                    </a>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          <LiquidAlert severity="info" title="复制后放哪立刻生效？">
            在 Google Antigravity 放入 <code>.agent/skills/技能名/SKILL.md</code>，在 Claude Code 放入{' '}
            <code>~/.claude/skills/技能名/SKILL.md</code>，或直接贴入豆包/扣子智能体的“系统指令”框即可马上使用！
          </LiquidAlert>
        </section>
      )}

      {/* ==================== Tab 3: 投稿与上墙指南 ==================== */}
      {tab === 'submit' && (
        <section className="soft-reveal space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                badge: '方式 A · 零门槛推荐',
                title: '📝 提交图文 / 录屏对比作业',
                desc: '支持直接贴截图和 10MB 内 MP4 演示录屏，Gemini 多模态助教看图打分！',
                url: `${SITE_CONFIG.repoUrl}/issues/new?template=01-practice-report.yml`,
                tint: '#0284C7',
              },
              {
                badge: '方式 B · 技能超市入驻',
                title: '🧩 提交 SKILL.md 技能包',
                desc: '提交你的独家技能包，AI 助教自动做 4 项结构体检，优秀作品入选技能超市。',
                url: `${SITE_CONFIG.repoUrl}/issues/new?template=02-skill-package.yml`,
                tint: '#10B981',
              },
              {
                badge: '方式 C · 作品秀 & 小游戏',
                title: '🚀 晒 Agent / 网页 / 小游戏',
                desc: '贴出你的在线试玩网址、扣子助手或 Game-Anything 单文件 HTML 小游戏！',
                url: `${SITE_CONFIG.repoUrl}/issues/new?template=03-project-showcase.yml`,
                tint: '#7C3AED',
              },
            ].map((entry) => (
              <GlassCard
                key={entry.title}
                interactive={false}
                radius={26}
                veil={isDark ? 0.8 : 0.72}
                className="glass-static flex flex-col justify-between p-5 sm:p-6 space-y-4"
              >
                <div className="space-y-2.5">
                  <LiquidChip size="sm" variant="tinted" tint={entry.tint}>
                    {entry.badge}
                  </LiquidChip>
                  <h3 className="text-base font-bold">{entry.title}</h3>
                  <p className="text-xs leading-relaxed opacity-80">
                    {entry.desc}
                  </p>
                </div>
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex"
                >
                  <LiquidButton
                    size="sm"
                    tint={entry.tint}
                    iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
                  >
                    打开此交付入口
                  </LiquidButton>
                </a>
              </GlassCard>
            ))}
          </div>

          <GlassCard
            interactive={false}
            radius={28}
            veil={isDark ? 0.8 : 0.72}
            title="进阶共建：无需敲 Git 命令，把你的小游戏 / Skill 真正合进网站！"
            className="glass-static p-6 space-y-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className={`rounded-2xl p-4 space-y-1.5 ${paneClass}`}>
                <div className="flex items-center gap-1.5 font-bold text-sky-600 dark:text-sky-400">
                  <Upload className="h-4 w-4" />
                  1. 准备好单个文件
                </div>
                <p className="leading-relaxed opacity-80">
                  一份 <code>SKILL.md</code> 或 1 个纯前端可运行{' '}
                  <code>xxx.html</code> 互动小游戏。
                </p>
              </div>
              <div className={`rounded-2xl p-4 space-y-1.5 ${paneClass}`}>
                <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400">
                  <Rocket className="h-4 w-4" />
                  2. 网页上传或发 Issue
                </div>
                <p className="leading-relaxed opacity-80">
                  先通过上方 Issue 表单提交获得 <code>优秀作业</code> 标签；会用 PR 的同学可直接上传到{' '}
                  <code>public/showcase/games/</code> 或 <code>showcase/skills/</code>。
                </p>
              </div>
              <div className={`rounded-2xl p-4 space-y-1.5 ${paneClass}`}>
                <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                  <Sparkles className="h-4 w-4" />
                  3. 合并即上线展厅
                </div>
                <p className="leading-relaxed opacity-80">
                  导师审核合并后，GitHub Pages 自动重新发布，所有人都能在展厅里直接玩到你的作品！
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={SITE_CONFIG.featuredIssuesUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex"
              >
                <LiquidButton
                  size="sm"
                  tint="#10B981"
                  iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  围观 GitHub「优秀作业」精选墙
                </LiquidButton>
              </a>
              <a
                href={`${SITE_CONFIG.repoUrl}/issues?q=is%3Aissue+label%3Aproject-showcase`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex"
              >
                <LiquidButton
                  size="sm"
                  iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  围观全部「作品秀」投稿
                </LiquidButton>
              </a>
            </div>
          </GlassCard>
        </section>
      )}
    </main>
  );
}
