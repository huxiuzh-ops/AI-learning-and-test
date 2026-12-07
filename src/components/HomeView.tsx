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
  GitPullRequestDraft,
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
      {/* 顶部主视觉 + 全 8 关总进度舱 */}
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
              全部 8 关已开放 · 边玩沙盒边拿点评
            </LiquidChip>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              从「把 AI 当百度」
              <br />
              到「驾驭 Skill 与 Agent」
            </h1>

            <p className="max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">
              不背枯燥概念。8 个互动实战关卡：动手做实验、答完快测、在 GitHub 交出作品拿免费 AI 助教初评。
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
                : '从第 1 关开始：别把 AI 当百度'}
            </LiquidButton>

            <LiquidButton size="lg" onClick={onGoGuide}>
              怎么交作业与点评？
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

            <div className="min-w-0 flex-1 space-y-2.5 text-xs">
              <div className="text-sm font-bold">
                已掌握 {clearedLevelsCount} / {ALL_LEVELS.length} 关
              </div>
              <p className="opacity-75 leading-relaxed">
                每关含互动沙盒、3 道快测和 1 份真实作业，进度自动保存在本地。
              </p>
              <div className="font-semibold text-sky-600 dark:text-sky-400">
                当前积分：{totalXp} / {maxTotalXp}
              </div>
            </div>
          </div>

          <LiquidProgress
            label={`通关进度 ${clearedLevelsCount} / ${ALL_LEVELS.length} 关`}
            value={clearedLevelsCount}
            max={ALL_LEVELS.length}
            tint={clearedLevelsCount === ALL_LEVELS.length ? '#10B981' : '#0284C7'}
          />
        </GlassCard>
      </section>

      {/* 8 关全开放学习地图 */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            全部 8 关学习地图（任意关卡均可体验）
          </h2>

          <div className="overflow-x-auto">
            <LiquidSegmented
              size="sm"
              label="按学习阶段筛选"
              value={stageFilter}
              onValueChange={setStageFilter}
              options={[
                { value: 'all', label: '全部 8 关' },
                { value: 'mindset', label: '心智破冰' },
                { value: 'assets', label: 'Skill 与工具' },
                { value: 'agent', label: '驾驭 Agent' },
                { value: 'mastery', label: '避坑实战' },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredLevels.map((level) => {
            const lp = getLevelProgress(level.id);
            const isFull = lp.xp >= 100;
            const isStarted = lp.xp > 0;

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
                            tint={level.highlightTag ? '#0284C7' : undefined}
                            icon={<FlaskConical className="h-3 w-3" />}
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

      {/* 底部极简共学闭环条 */}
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
                <FlaskConical className="h-4 w-4 shrink-0 text-sky-500" />
                <div>
                  <div className="font-bold">1. 网页做实验</div>
                  <div className="opacity-70">边玩边懂核心原理</div>
                </div>
              </div>
              <div
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-xs ${
                  isDark ? 'readable-pane-dark' : 'readable-pane-light'
                }`}
              >
                <GitPullRequestDraft className="h-4 w-4 shrink-0 text-blue-500" />
                <div>
                  <div className="font-bold">2. 表单交作业</div>
                  <div className="opacity-70">不用懂代码，一键预填</div>
                </div>
              </div>
              <div
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-xs ${
                  isDark ? 'readable-pane-dark' : 'readable-pane-light'
                }`}
              >
                <Bot className="h-4 w-4 shrink-0 text-emerald-500" />
                <div>
                  <div className="font-bold">3. AI 初评 + 点评</div>
                  <div className="opacity-70">免费 Gemini 助教自动评</div>
                </div>
              </div>
            </div>

            <a
              href={SITE_CONFIG.issuesUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0"
            >
              <LiquidButton
                size="sm"
                iconAfter={<ExternalLink className="h-3.5 w-3.5" />}
              >
                查看学员作业区
              </LiquidButton>
            </a>
          </div>
        </LiquidSurface>
      </section>
    </main>
  );
}
