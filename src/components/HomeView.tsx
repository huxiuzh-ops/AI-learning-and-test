import { useState } from 'react';
import {
  GlassCard,
  LiquidButton,
  LiquidChip,
  LiquidProgress,
  LiquidSegmented,
  LiquidSurface,
} from '@liquefy-ui/react';
import { LiquidLevel } from '@liquefy-ui/lab';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  Gamepad2,
  GitPullRequestDraft,
  GraduationCap,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ALL_LEVELS } from '../data/curriculum';
import { SITE_CONFIG } from '../config/site';
import type { AppTheme, SingleLevelProgress } from '../hooks/useProgress';

interface HomeViewProps {
  theme: AppTheme;
  totalXp: number;
  maxTotalXp: number;
  clearedLevelsCount: number;
  nextRecommendedLevelId: number;
  getLevelProgress: (levelId: number) => SingleLevelProgress;
  onSelectLevel: (levelId: number) => void;
  onGoShowcase: () => void;
  onGoAdvanced: () => void;
  onGoGuide: () => void;
}

export function HomeView({
  theme,
  totalXp,
  maxTotalXp,
  clearedLevelsCount,
  nextRecommendedLevelId,
  getLevelProgress,
  onSelectLevel,
  onGoShowcase,
  onGoAdvanced,
  onGoGuide,
}: HomeViewProps) {
  const [stageFilter, setStageFilter] = useState<string>('all');
  const isDark = theme === 'dark';

  const filteredLevels =
    stageFilter === 'all'
      ? ALL_LEVELS
      : ALL_LEVELS.filter((item) => item.stage === stageFilter);

  const percent = Math.round((totalXp / maxTotalXp) * 100);
  const displayVesselValue = Math.max(18, percent);
  const recommendedLevel =
    ALL_LEVELS.find((l) => l.id === nextRecommendedLevelId) ?? ALL_LEVELS[0];

  return (
    <main className="soft-reveal mx-auto w-full max-w-6xl space-y-8 px-4 pb-28 pt-8 sm:px-6 sm:pt-10">
      {/* 顶部主视觉 + 全 11 关总进度舱 */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard
          interactive={false}
          radius={30}
          veil={isDark ? 0.78 : 0.68}
          className="glass-static lg:col-span-8 flex flex-col justify-between p-6 sm:p-8"
        >
          <div className="space-y-4">
            <LiquidChip
              size="sm"
              variant="tinted"
              tint="#0284C7"
              icon={<Sparkles className="h-3.5 w-3.5" />}
            >
              5 阶段 11 关 · 含互动排障小游戏 + 4 大进阶路线
            </LiquidChip>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              从「选工具与配 API」
              <br />
              到「驾驭 Skill 与 Agent」
            </h1>

            <p className="max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">
              不只讲观念：覆盖豆包/扣子、Antigravity、Claude Code、Codex、Base URL 与 API Key 实操，并附李沐与李博杰等权威进阶路线。
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <LiquidButton
              size="lg"
              tint="#0284C7"
              iconAfter={<ArrowRight className="h-4 w-4" />}
              onClick={() => onSelectLevel(recommendedLevel.id)}
            >
              {totalXp > 0
                ? `继续闯关：${recommendedLevel.label} ${recommendedLevel.title}`
                : '从第 0 关起手：主流工具全景'}
            </LiquidButton>

            <LiquidButton
              size="lg"
              tint="#10B981"
              iconBefore={<Gamepad2 className="h-4 w-4" />}
              onClick={onGoShowcase}
            >
              作品展厅 & 小游戏
            </LiquidButton>

            <LiquidButton
              size="lg"
              tint="#7C3AED"
              iconBefore={<GraduationCap className="h-4 w-4" />}
              onClick={onGoAdvanced}
            >
              进阶藏经阁
            </LiquidButton>

            <LiquidButton size="lg" onClick={onGoGuide}>
              交作业指南
            </LiquidButton>
          </div>
        </GlassCard>

        <GlassCard
          interactive={false}
          radius={30}
          veil={isDark ? 0.8 : 0.7}
          title="总学习进度"
          className="glass-static lg:col-span-4 flex flex-col justify-between p-6"
        >
          <div className="my-5 flex items-center gap-5">
            <LiquidLevel
              label="总学习进度"
              value={displayVesselValue}
              max={100}
              shape="circle"
              size={104}
              tilt
              tint={percent >= 100 ? '#10B981' : '#0284C7'}
            >
              <span className="text-base font-extrabold tabular-nums">
                {percent}%
              </span>
            </LiquidLevel>

            <div className="min-w-0 flex-1 space-y-2 text-xs">
              <div className="text-sm font-bold">
                已掌握 {clearedLevelsCount} / {ALL_LEVELS.length} 关
              </div>
              <p className="opacity-75 leading-relaxed">
                每关配专属实验或小游戏 + 3 道快测 + 真实交付作业，本地自动存档。
              </p>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                总积分：{totalXp} / {maxTotalXp}
              </div>
            </div>
          </div>

          <LiquidProgress
            label={`通关 ${clearedLevelsCount} / ${ALL_LEVELS.length} 关`}
            value={clearedLevelsCount}
            max={ALL_LEVELS.length}
            tint={clearedLevelsCount === ALL_LEVELS.length ? '#10B981' : '#0284C7'}
          />
        </GlassCard>
      </section>

      {/* 5 阶段 11 关学习地图 */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            全部 {ALL_LEVELS.length} 关实战地图（任意关卡均可体验）
          </h2>

          <div className="overflow-x-auto">
            <LiquidSegmented
              size="sm"
              label="按学习阶段筛选"
              value={stageFilter}
              onValueChange={setStageFilter}
              options={[
                { value: 'all', label: `全部 ${ALL_LEVELS.length} 关` },
                { value: 'setup', label: '起手与基建' },
                { value: 'context', label: '上下文与记忆' },
                { value: 'assets', label: 'Skill 与工具' },
                { value: 'agent', label: '驾驭 Agent' },
                { value: 'mastery', label: '避坑与毕业' },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredLevels.map((level) => {
            const lp = getLevelProgress(level.id);
            const isFull = lp.xp >= 100;
            const isStarted = lp.xp > 0;
            const isGame =
              level.customSandbox === 'api-game' ||
              level.customSandbox === 'agent-game';

            return (
              <div
                key={level.id}
                onClick={() => onSelectLevel(level.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectLevel(level.id);
                  }
                }}
                className="group cursor-pointer text-left focus:outline-none"
              >
                <GlassCard
                  interactive={false}
                  radius={26}
                  veil={isDark ? 0.78 : 0.7}
                  tint={isFull ? '#10B981' : isStarted ? '#0284C7' : undefined}
                  className="glass-static h-full p-5 sm:p-6"
                >
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold opacity-70">
                          {level.label} · {level.stageLabel}
                        </span>

                        {isFull ? (
                          <LiquidChip
                            size="sm"
                            variant="tinted"
                            tint="#10B981"
                            icon={<Trophy className="h-3 w-3" />}
                          >
                            已满分通关
                          </LiquidChip>
                        ) : isStarted ? (
                          <LiquidChip
                            size="sm"
                            variant="tinted"
                            tint="#0284C7"
                            icon={<CheckCircle2 className="h-3 w-3" />}
                          >
                            进行中 {lp.xp}%
                          </LiquidChip>
                        ) : (
                          <LiquidChip
                            size="sm"
                            variant="tinted"
                            tint={
                              isGame
                                ? '#7C3AED'
                                : level.highlightTag
                                  ? '#0284C7'
                                  : undefined
                            }
                            icon={
                              isGame ? (
                                <Gamepad2 className="h-3 w-3" />
                              ) : (
                                <FlaskConical className="h-3 w-3" />
                              )
                            }
                          >
                            {level.highlightTag ?? '可体验'}
                          </LiquidChip>
                        )}
                      </div>

                      <h3 className="text-lg font-bold tracking-tight">
                        {level.title}
                      </h3>

                      <p className="text-xs leading-relaxed opacity-80 sm:text-sm">
                        {level.oneLiner}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="inline-flex items-center gap-1 opacity-70">
                        <Clock className="h-3.5 w-3.5" />
                        {level.duration}
                      </span>

                      <span className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400">
                        {isStarted ? '继续学习' : '进入闯关'}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </GlassCard>
              </div>
            );
          })}
        </div>
      </section>

      {/* 底部：共学闭环 + 进阶藏经阁直通入口 */}
      <section>
        <LiquidSurface
          interactive={false}
          radius={26}
          veil={isDark ? 0.78 : 0.7}
          className="glass-static p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
              <div
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-xs ${
                  isDark ? 'readable-pane-dark' : 'readable-pane-light'
                }`}
              >
                <Gamepad2 className="h-4 w-4 shrink-0 text-indigo-500" />
                <div>
                  <div className="font-bold">1. 玩互动沙盒与游戏</div>
                  <div className="opacity-70">在游戏中吃透底层规则</div>
                </div>
              </div>
              <div
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-xs ${
                  isDark ? 'readable-pane-dark' : 'readable-pane-light'
                }`}
              >
                <GitPullRequestDraft className="h-4 w-4 shrink-0 text-sky-500" />
                <div>
                  <div className="font-bold">2. 一键交真实作品</div>
                  <div className="opacity-70">表单自动预填，免懂 Git</div>
                </div>
              </div>
              <div
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-xs ${
                  isDark ? 'readable-pane-dark' : 'readable-pane-light'
                }`}
              >
                <Bot className="h-4 w-4 shrink-0 text-emerald-500" />
                <div>
                  <div className="font-bold">3. 免费 Gemini 初评</div>
                  <div className="opacity-70">全 11 关专属维度点评</div>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <LiquidButton
                size="sm"
                tint="#7C3AED"
                iconBefore={<GraduationCap className="h-3.5 w-3.5" />}
                onClick={onGoAdvanced}
              >
                看 4 大进阶路线
              </LiquidButton>
              <a
                href={SITE_CONFIG.issuesUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex"
              >
                <LiquidButton
                  size="sm"
                  iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  学员作业区
                </LiquidButton>
              </a>
            </div>
          </div>
        </LiquidSurface>
      </section>
    </main>
  );
}
