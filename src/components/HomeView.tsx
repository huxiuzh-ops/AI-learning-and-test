import { useState } from 'react';
import {
  GlassCard,
  LiquidButton,
  LiquidChip,
  LiquidProgress,
  LiquidSegmented,
  LiquidSurface,
  useLiquidToast,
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
  Lock,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { CURRICULUM, type LevelSummary } from '../data/curriculum';
import { SITE_CONFIG } from '../config/site';
import type { LearningProgress } from '../hooks/useProgress';
import type { ActiveRoute } from './TopNav';

interface HomeViewProps {
  progress: LearningProgress;
  onNavigate: (route: ActiveRoute) => void;
}

export function HomeView({ progress, onNavigate }: HomeViewProps) {
  const [stageFilter, setStageFilter] = useState<string>('all');
  const { toast } = useLiquidToast();
  const isDark = progress.theme === 'dark';

  const filteredLevels =
    stageFilter === 'all'
      ? CURRICULUM
      : CURRICULUM.filter((item) => item.stage === stageFilter);

  const completedCount =
    Number(progress.level1SandboxTried) +
    Number(progress.level1QuizPassed) +
    Number(progress.level1Submitted);

  const displayVesselValue = Math.max(18, progress.xp);

  const handleCardClick = (level: LevelSummary) => {
    if (level.status === 'available') {
      onNavigate('level1');
      return;
    }
    toast({
      severity: 'info',
      title: `${level.label}《${level.title}》即将开放`,
      description: '建议先通关第 1 关并提交你的第一份实战对比作业！',
    });
  };

  return (
    <main className="soft-reveal mx-auto w-full max-w-6xl space-y-8 px-4 pb-28 pt-8 sm:px-6 sm:pt-10">
      {/* 顶部主视觉 + 个人进度舱 */}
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
              零基础互动实战 · GitHub 作业点评
            </LiquidChip>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              从「把 AI 当百度」
              <br />
              到「驾驭 Skill 与 Agent」
            </h1>

            <p className="max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">
              不背枯燥概念。每关 8 分钟：玩懂沙盒、答完快测、交出真实作品。
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <LiquidButton
              size="lg"
              tint="#0284C7"
              iconAfter={<ArrowRight className="h-4 w-4" />}
              onClick={() => onNavigate('level1')}
            >
              {progress.xp > 0 ? '继续第 1 关' : '开始第 1 关：别把 AI 当百度'}
            </LiquidButton>

            <LiquidButton size="lg" onClick={() => onNavigate('guide')}>
              怎么交作业与点评？
            </LiquidButton>
          </div>
        </GlassCard>

        <GlassCard
          interactive={false}
          radius={30}
          veil={isDark ? 0.8 : 0.7}
          title="第 1 关进度"
          className="glass-static lg:col-span-4 flex flex-col justify-between p-6"
        >
          <div className="my-5 flex items-center gap-5">
            <LiquidLevel
              label="第 1 关进度"
              value={displayVesselValue}
              max={100}
              shape="circle"
              size={104}
              tilt
              tint={progress.xp >= 100 ? '#10B981' : '#0284C7'}
            >
              <span className="text-base font-extrabold tabular-nums">
                {progress.xp}%
              </span>
            </LiquidLevel>

            <div className="min-w-0 flex-1 space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    progress.level1SandboxTried ? 'text-emerald-500' : 'opacity-30'
                  }`}
                />
                <span className={progress.level1SandboxTried ? 'font-semibold' : 'opacity-75'}>
                  动手体验开关沙盒
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    progress.level1QuizPassed ? 'text-emerald-500' : 'opacity-30'
                  }`}
                />
                <span className={progress.level1QuizPassed ? 'font-semibold' : 'opacity-75'}>
                  通过 3 题随堂快测
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    progress.level1Submitted ? 'text-emerald-500' : 'opacity-30'
                  }`}
                />
                <span className={progress.level1Submitted ? 'font-semibold' : 'opacity-75'}>
                  提交 1 份真实作业
                </span>
              </div>
            </div>
          </div>

          <LiquidProgress
            label={`已完成 ${completedCount} / 3 项`}
            value={completedCount}
            max={3}
            tint={completedCount === 3 ? '#10B981' : '#0284C7'}
          />
        </GlassCard>
      </section>

      {/* 8 关极简路线图 */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            全部 8 关学习地图
          </h2>

          <div className="overflow-x-auto">
            <LiquidSegmented
              size="sm"
              label="按学习阶段筛选"
              value={stageFilter}
              onValueChange={setStageFilter}
              options={[
                { value: 'all', label: '全部' },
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
            const isAvailable = level.status === 'available';
            const isCleared = level.id === 1 && progress.xp >= 100;

            return (
              <div
                key={level.id}
                onClick={() => handleCardClick(level)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(level);
                  }
                }}
                className="group cursor-pointer text-left focus:outline-none"
              >
                <GlassCard
                  interactive={false}
                  radius={26}
                  veil={isAvailable ? (isDark ? 0.78 : 0.7) : isDark ? 0.6 : 0.56}
                  tint={isAvailable ? (isCleared ? '#10B981' : '#0284C7') : undefined}
                  className={`glass-static h-full p-5 sm:p-6 transition-opacity duration-200 ${
                    isAvailable ? '' : 'opacity-80 hover:opacity-95'
                  }`}
                >
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold opacity-70">
                          {level.label} · {level.stageLabel}
                        </span>

                        {isAvailable ? (
                          <LiquidChip
                            size="sm"
                            variant="tinted"
                            tint={isCleared ? '#10B981' : '#0284C7'}
                            icon={
                              isCleared ? (
                                <Trophy className="h-3 w-3" />
                              ) : (
                                <FlaskConical className="h-3 w-3" />
                              )
                            }
                          >
                            {isCleared ? '已通关' : level.highlightTag ?? '已开放'}
                          </LiquidChip>
                        ) : (
                          <LiquidChip
                            size="sm"
                            variant="clear"
                            icon={<Lock className="h-3 w-3" />}
                          >
                            {level.highlightTag ?? '待开放'}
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

                      <span className="inline-flex items-center gap-1 font-semibold">
                        {isAvailable ? (
                          <>
                            进入闯关
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </>
                        ) : (
                          <span className="opacity-60">即将解锁</span>
                        )}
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
                  <div className="opacity-70">沉淀你的专属作品集</div>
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
