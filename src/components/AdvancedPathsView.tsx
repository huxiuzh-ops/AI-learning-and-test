import { useState } from 'react';
import {
  GlassCard,
  LiquidAlert,
  LiquidButton,
  LiquidChip,
  LiquidSegmented,
} from '@liquefy-ui/react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  ExternalLink,
  Gamepad2,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { ADVANCED_TRACKS } from '../data/advancedPaths';
import type { AppTheme } from '../hooks/useProgress';

interface AdvancedPathsViewProps {
  theme: AppTheme;
  onGoHome: () => void;
  onSelectLevel: (levelId: number) => void;
}

export function AdvancedPathsView({
  theme,
  onGoHome,
  onSelectLevel,
}: AdvancedPathsViewProps) {
  const [activeTrackId, setActiveTrackId] = useState<string>(
    ADVANCED_TRACKS[0].id,
  );
  const isDark = theme === 'dark';
  const paneClass = isDark ? 'readable-pane-dark' : 'readable-pane-light';

  const currentTrack =
    ADVANCED_TRACKS.find((t) => t.id === activeTrackId) ?? ADVANCED_TRACKS[0];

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
          tint="#7C3AED"
          icon={<GraduationCap className="h-3.5 w-3.5" />}
        >
          4 大权威进阶路线 · 拒绝学完迷茫
        </LiquidChip>
      </div>

      {/* 顶部总览卡 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        title="进阶藏经阁：通关之后，下一站去哪深造？"
        description="按你的兴趣挑选一条路线，精选全球口碑最高的开源书籍、免费课程与实战框架，省去 90% 找资料和踩坑时间。"
        className="glass-static p-6 sm:p-7 space-y-5"
      >
        <div className="overflow-x-auto pb-1">
          <LiquidSegmented
            size="sm"
            label="切换进阶方向"
            value={activeTrackId}
            onValueChange={setActiveTrackId}
            options={ADVANCED_TRACKS.map((t) => ({
              value: t.id,
              label: t.shortLabel,
            }))}
          />
        </div>

        {/* 当前路线定位概览 */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className={`rounded-2xl p-4 text-xs space-y-1.5 ${paneClass}`}>
            <div className="flex items-center gap-1.5 font-bold text-sky-600 dark:text-sky-400">
              <Compass className="h-3.5 w-3.5" />
              适合谁
            </div>
            <p className="leading-relaxed opacity-85">{currentTrack.forWhom}</p>
          </div>

          <div className={`rounded-2xl p-4 text-xs space-y-1.5 ${paneClass}`}>
            <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              学完能收获什么
            </div>
            <p className="leading-relaxed opacity-85">{currentTrack.outcome}</p>
          </div>

          <div className={`rounded-2xl p-4 text-xs space-y-1.5 ${paneClass}`}>
            <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
              <BookOpen className="h-3.5 w-3.5" />
              核心避坑提醒
            </div>
            <p className="leading-relaxed opacity-85">{currentTrack.pitfall}</p>
          </div>
        </div>
      </GlassCard>

      {/* 资源路线清单 */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold sm:text-xl">{currentTrack.name}</h2>
          <LiquidChip size="sm" variant="tinted" tint={currentTrack.color}>
            {currentTrack.badge}
          </LiquidChip>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {currentTrack.resources.map((res, idx) => (
            <GlassCard
              key={res.title}
              interactive={false}
              radius={26}
              veil={isDark ? 0.8 : 0.72}
              className="glass-static flex flex-col justify-between p-5 sm:p-6"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold opacity-65">
                    推荐顺序 0{idx + 1} · {res.level}
                  </span>
                  {res.highlight && (
                    <LiquidChip
                      size="sm"
                      variant="tinted"
                      tint={currentTrack.color}
                    >
                      {res.highlight}
                    </LiquidChip>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold leading-snug">
                    {res.title}
                  </h3>
                  <div className="mt-1 text-xs font-medium opacity-70">
                    作者 / 来源：{res.author}
                  </div>
                </div>

                <p className="text-xs leading-relaxed opacity-85 sm:text-sm">
                  {res.desc}
                </p>
              </div>

              <div className="mt-5 flex justify-end">
                <a
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex"
                >
                  <LiquidButton
                    size="sm"
                    tint={currentTrack.color}
                    iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
                  >
                    直达开源主页
                  </LiquidButton>
                </a>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 特别联动：Game-Anything 创意共建卡片 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        className="glass-static p-6"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400">
              <Gamepad2 className="h-4 w-4" />
              特色共建玩法：用 HKUDS/Game-Anything 造一个属于你的科普小游戏！
            </div>
            <p className="max-w-3xl text-xs leading-relaxed opacity-80 sm:text-sm">
              本站的「API 接线排障官」与「Agent 步数指挥官」均受“在游戏中吃透规则”理念启发。通关第 8 关后，欢迎你用 Antigravity / Claude Code 搭配开源框架 Game-Anything，把你擅长领域的难懂知识做成纯网页小游戏，提交到本仓库 Issues 大家一起玩！
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <LiquidButton
              size="sm"
              tint="#0284C7"
              onClick={() => onSelectLevel(1)}
            >
              先玩 API 排障小游戏
            </LiquidButton>
            <a
              href="https://github.com/HKUDS/Game-Anything"
              target="_blank"
              rel="noreferrer"
              className="inline-flex"
            >
              <LiquidButton
                size="sm"
                iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
              >
                打开 Game-Anything
              </LiquidButton>
            </a>
          </div>
        </div>
      </GlassCard>

      <LiquidAlert severity="info" title="学习节奏建议">
        如果刚开始接触 AI，请先把本站的 <strong>第 0 关 ~ 第 10 关</strong> 通关拿到真实手感，再按兴趣挑「进阶藏经阁」里的 1 条主线深挖，切忌贪多嚼不烂。
      </LiquidAlert>
    </main>
  );
}
