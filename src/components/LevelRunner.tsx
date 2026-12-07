import { useEffect, useRef, useState } from 'react';
import {
  GlassCard,
  LiquidAlert,
  LiquidButton,
  LiquidChip,
  LiquidProgress,
  LiquidRadio,
  LiquidRadioGroup,
  LiquidSegmented,
  LiquidSurface,
  LiquidSwitch,
  LiquidTextArea,
  LiquidTextField,
  useLiquidToast,
} from '@liquefy-ui/react';
import {
  ChangeEffect,
  LiquidLevel,
  ParticleField,
  type ParticleFieldHandle,
} from '@liquefy-ui/lab';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCopy,
  Compass,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Send,
  Sparkles,
  TrendingUp,
  Trophy,
  Wand2,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  buildLevelIssueUrl,
  formatLevelMarkdown,
  type LevelHomeworkDraft,
} from '../config/site';
import { ALL_LEVELS, type LevelContent } from '../data/curriculum';
import type { AppTheme, SingleLevelProgress } from '../hooks/useProgress';
import { AgentCommanderGame } from './games/AgentCommanderGame';
import { ApiWiringGame } from './games/ApiWiringGame';
import { ToolPickerSandbox } from './games/ToolPickerSandbox';

type LessonStep = 'mindset' | 'sandbox' | 'quiz' | 'deliver';

interface LevelRunnerProps {
  level: LevelContent;
  theme: AppTheme;
  levelProgress: SingleLevelProgress;
  onGoHome: () => void;
  onGoAdvanced: () => void;
  onSelectLevel: (levelId: number) => void;
  onMarkSandboxTried: (levelId: number) => void;
  onRecordQuizResult: (levelId: number, score: number, passed: boolean) => void;
  onMarkHomeworkSubmitted: (levelId: number) => void;
  onUpdateHomeworkDraft: (
    levelId: number,
    patch: Partial<LevelHomeworkDraft>,
  ) => void;
}

export function LevelRunner({
  level,
  theme,
  levelProgress,
  onGoHome,
  onGoAdvanced,
  onSelectLevel,
  onMarkSandboxTried,
  onRecordQuizResult,
  onMarkHomeworkSubmitted,
  onUpdateHomeworkDraft,
}: LevelRunnerProps) {
  const [step, setStep] = useState<LessonStep>('mindset');
  const [scenarioId, setScenarioId] = useState<string>(
    level.sandboxScenarios[0].id,
  );
  const [hasRole, setHasRole] = useState<boolean>(false);
  const [hasConstraint, setHasConstraint] = useState<boolean>(false);
  const [hasSample, setHasSample] = useState<boolean>(false);
  const [prevScore, setPrevScore] = useState<number | null>(null);
  const [flashTick, setFlashTick] = useState<number>(0);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizBurstTick, setQuizBurstTick] = useState<number>(0);

  const confettiRef = useRef<ParticleFieldHandle>(null);
  const { toast } = useLiquidToast();
  const isDark = theme === 'dark';

  // 切换关卡时重置本关交互状态并滚回顶部
  useEffect(() => {
    setStep('mindset');
    setScenarioId(level.sandboxScenarios[0].id);
    setHasRole(false);
    setHasConstraint(false);
    setHasSample(false);
    setPrevScore(null);
    setFlashTick(0);
    setAnswers({});
    setQuizSubmitted(false);
  }, [level.id, level.sandboxScenarios]);

  const currentScenario =
    level.sandboxScenarios.find((s) => s.id === scenarioId) ??
    level.sandboxScenarios[0];

  const outputKey = `${hasRole ? '1' : '0'}${hasConstraint ? '1' : '0'}${hasSample ? '1' : '0'}`;
  const sandboxResult =
    currentScenario.outputs[outputKey] ?? currentScenario.outputs['000'];
  const baseScore = currentScenario.outputs['000'].score;

  const activeSwitchCount =
    Number(hasRole) + Number(hasConstraint) + Number(hasSample);

  const recommendedSwitch: 'role' | 'constraint' | 'sample' | null = !hasRole
    ? 'role'
    : !hasConstraint
      ? 'constraint'
      : !hasSample
        ? 'sample'
        : null;

  const nextLevel = ALL_LEVELS.find((l) => l.id === level.id + 1);

  const handleToggleSwitch = (
    which: 'role' | 'constraint' | 'sample',
    next: boolean,
  ) => {
    setPrevScore(sandboxResult.score);

    const nextRole = which === 'role' ? next : hasRole;
    const nextConstraint = which === 'constraint' ? next : hasConstraint;
    const nextSample = which === 'sample' ? next : hasSample;

    setHasRole(nextRole);
    setHasConstraint(nextConstraint);
    setHasSample(nextSample);
    setFlashTick((n) => n + 1);

    const nextCount =
      Number(nextRole) + Number(nextConstraint) + Number(nextSample);
    if (nextCount >= 2 && !levelProgress.sandboxTried) {
      onMarkSandboxTried(level.id);
      toast({
        severity: 'success',
        title: `${level.label} 沙盒实验已完成！进度 +20`,
        description: '可以开齐第 3 个开关看满分效果，或进入下一步随堂快测。',
      });
    }
  };

  const handleSwitchScenario = (nextId: string) => {
    setScenarioId(nextId);
    setHasRole(false);
    setHasConstraint(false);
    setHasSample(false);
    setPrevScore(null);
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(answers).length < level.quiz.length) {
      toast({
        severity: 'warning',
        title: '还有题目未选完',
        description: `请先选完全部 ${level.quiz.length} 题，再点击交卷批改。`,
      });
      return;
    }

    const correctCount = level.quiz.filter(
      (q) => answers[q.id] === q.correctValue,
    ).length;
    const passed = correctCount >= 2;
    setQuizSubmitted(true);
    onRecordQuizResult(level.id, correctCount, passed);

    if (passed) {
      setQuizBurstTick((n) => n + 1);
      confettiRef.current?.burst(45);
      toast({
        severity: 'success',
        title: `测验通关！答对 ${correctCount} / ${level.quiz.length} 题（+40）`,
        description: '可以去第 4 步提交你的实战作业，获取 Google AI 助教点评！',
      });
    } else {
      toast({
        severity: 'danger',
        title: `答对 ${correctCount} / ${level.quiz.length} 题`,
        description: '看下下方解析重新选一次，答对 2 题即可通关！',
      });
    }
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  const handleFillSampleDraft = () => {
    const sample = level.homework.sample;
    onUpdateHomeworkDraft(level.id, {
      nickname: levelProgress.draft.nickname || sample.nickname,
      scene: sample.scene,
      before: sample.before,
      after: sample.after,
      reflection: sample.reflection,
    });
    toast({
      severity: 'info',
      title: '已填入本关范例',
      description: '参照格式改成你自己的真实案例再提交，AI 助教点评会更有针对性。',
    });
  };

  const handleOpenGitHubSubmit = () => {
    const { scene, before, after } = levelProgress.draft;
    if (!scene.trim() || !before.trim() || !after.trim()) {
      toast({
        severity: 'warning',
        title: '请先填完前 3 项必填内容',
        description: '也可以先点右上角「填入范例参考」看看怎么写。',
      });
      return;
    }

    const url = buildLevelIssueUrl(level, levelProgress.draft);
    window.open(url, '_blank', 'noopener,noreferrer');
    onMarkHomeworkSubmitted(level.id);
    confettiRef.current?.burst(55);
    toast({
      severity: 'success',
      title: `已打开 ${level.label} 预填提交页！（+40）`,
      description: '在打开页面可直接粘贴截图，点绿色 Submit new issue 即完成交付。',
    });
  };

  const handleCopyMarkdown = async () => {
    const md = formatLevelMarkdown(level, levelProgress.draft);
    try {
      await navigator.clipboard.writeText(md);
      toast({
        severity: 'success',
        title: '已复制作业全文',
        description: '可直接粘贴到 GitHub Issue 或个人笔记中。',
      });
    } catch {
      toast({
        severity: 'warning',
        title: '请直接点击右侧绿色提交按钮',
        description: '系统会自动把内容预填进 GitHub 表单。',
      });
    }
  };

  const handleCustomSandboxComplete = () => {
    if (!levelProgress.sandboxTried) {
      onMarkSandboxTried(level.id);
      toast({
        severity: 'success',
        title: `${level.label} 互动实战已完成！进度 +20`,
        description: '继续体验完所有关卡细节，或点击下方按钮进入 3 题随堂快测。',
      });
    }
  };

  const getGuideBanner = (): { title: string; detail: string; accent: string } => {
    if (step === 'mindset') {
      return {
        title: '本步指引：花 1 分钟扫完下面 3 张对比卡与实操速查',
        detail: '看懂核心差异后，点击最下方蓝色按钮进入第 2 步动手实战。',
        accent: '#0284C7',
      };
    }
    if (step === 'sandbox') {
      if (level.customSandbox === 'tool-picker') {
        return {
          title: '互动指引：在左侧点选你的目标与习惯，30 秒生成 2026 主力工具组合',
          detail: '下方还附有豆包/扣子、Antigravity、Claude Code、Codex、Trae 横向速查卡。',
          accent: levelProgress.sandboxTried ? '#10B981' : '#0284C7',
        };
      }
      if (level.customSandbox === 'api-game') {
        return {
          title: '排障小游戏指引：看懂报错日志 → 选中正确修复方案 → 点击「发射测试请求」',
          detail: '依次修通 401 / 404 / 400 / 429 四大真实报错，彻底搞懂 Base URL、API Key 与 Model！',
          accent: levelProgress.sandboxTried ? '#10B981' : '#7C3AED',
        };
      }
      if (level.customSandbox === 'agent-game') {
        return {
          title: '策略小游戏指引：你只有 4 步预算，合理顺序指挥大脑、上下文与工具，最后点「向用户交卷」',
          detail: '也可以故意跳过某一步直接交卷，亲眼见识李博杰第一章的“消融翻车”现场！',
          accent: levelProgress.sandboxTried ? '#10B981' : '#7C3AED',
        };
      }
      if (activeSwitchCount === 0) {
        return {
          title: `第 1 步操作：点击左侧带蓝框的「${currentScenario.rolePiece.title}」开关`,
          detail: '拨开开关后，盯紧右侧的液球分数和「AI 输出结果」发生了什么变化。',
          accent: '#0284C7',
        };
      }
      if (recommendedSwitch === 'constraint') {
        return {
          title: `效果立竿见影！接着打开左侧「${currentScenario.constraintPiece.title}」开关`,
          detail: '继续观察补齐第 2 块拼图后，输出结果和分数如何继续跃升。',
          accent: '#0284C7',
        };
      }
      if (recommendedSwitch === 'sample') {
        return {
          title: `最后一步：打开左侧「${currentScenario.samplePiece.title}」开关`,
          detail: '看看 3 项全开后如何把方案直接拉到接近满分！',
          accent: '#0284C7',
        };
      }
      return {
        title: `满分体验！你把结果从 ${baseScore} 分拉到了 ${sandboxResult.score} 分`,
        detail:
          level.sandboxScenarios.length > 1
            ? '可以切换另一个场景再试一次，或点击右下角进入 3 题随堂快测。'
            : '你已经亲手验证了本关核心原理，点击右下角进入 3 题随堂快测！',
        accent: '#10B981',
      };
    }
    if (step === 'quiz') {
      return levelProgress.quizPassed
        ? {
            title: `${level.label} 随堂快测已通关！`,
            detail: '点击右下角绿色按钮，去第 4 步提交你的实战交付物。',
            accent: '#10B981',
          }
        : {
            title: '本步指引：选完下面 3 道题后，点击底部「交卷批改」',
            detail: '答对 2 题即通关，答错可看解析随时重选。',
            accent: '#0284C7',
          };
    }
    return {
      title: '本步指引：填完下面 3 个必填框，点底部绿色按钮提交到 GitHub',
      detail: '提交后可获得 Google Gemini AI 助教初评 + 人工点评；拿不准可先点右上角「填入范例参考」。',
      accent: '#10B981',
    };
  };

  const guide = getGuideBanner();
  const paneClass = isDark ? 'readable-pane-dark' : 'readable-pane-light';
  const scoreDiff =
    prevScore !== null ? sandboxResult.score - prevScore : null;

  return (
    <main className="soft-reveal relative mx-auto w-full max-w-6xl space-y-6 px-4 pb-28 pt-7 sm:px-6">
      <div className="pointer-events-none fixed inset-0 z-50">
        <ParticleField
          ref={confettiRef}
          preset="confetti"
          paused
          config={{ rate: 0 }}
        />
      </div>

      {/* 顶部关卡导航与步骤切换 */}
      <LiquidSurface
        interactive={false}
        radius={26}
        veil={isDark ? 0.82 : 0.72}
        className="glass-static p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <LiquidButton
              size="sm"
              iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={onGoHome}
            >
              返回地图
            </LiquidButton>
            <div>
              <span className="text-xs font-semibold opacity-65">
                {level.label} · {level.stageLabel}
              </span>
              <h1 className="text-base font-bold sm:text-lg">
                {level.pageTitle}
              </h1>
            </div>
          </div>

          <div className="w-full sm:w-52">
            <LiquidProgress
              label={`本关进度 ${levelProgress.xp}%`}
              value={levelProgress.xp}
              max={100}
              tint={levelProgress.xp >= 100 ? '#10B981' : '#0284C7'}
            />
          </div>
        </div>

        <div className="overflow-x-auto pb-0.5">
          <LiquidSegmented
            size="sm"
            label="切换学习步骤"
            value={step}
            onValueChange={(v) => setStep(v as LessonStep)}
            options={[
              { value: 'mindset', label: '1. 核心对比' },
              {
                value: 'sandbox',
                label: levelProgress.sandboxTried ? '2. 动手沙盒 ✓' : '2. 动手沙盒',
              },
              {
                value: 'quiz',
                label: levelProgress.quizPassed ? '3. 随堂快测 ✓' : '3. 随堂快测',
              },
              {
                value: 'deliver',
                label: levelProgress.submitted ? '4. 交作业 ✓' : '4. 交作业',
              },
            ]}
          />
        </div>
      </LiquidSurface>

      {/* 动态行动指引条 */}
      <LiquidSurface
        interactive={false}
        radius={22}
        veil={isDark ? 0.82 : 0.76}
        tint={guide.accent}
        className="glass-static flex items-start gap-3 px-4 py-3.5 sm:items-center sm:px-5"
      >
        <span
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white sm:mt-0"
          style={{ background: guide.accent }}
        >
          <Compass className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-bold">{guide.title}</div>
          <p className="mt-0.5 text-xs opacity-80">{guide.detail}</p>
        </div>
      </LiquidSurface>

      {/* ==================== 第 1 步：核心对比图解 ==================== */}
      {step === 'mindset' && (
        <section className="soft-reveal space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {level.mindsetCards.map((card) => (
              <GlassCard
                key={card.id}
                interactive={false}
                radius={26}
                veil={isDark ? 0.8 : 0.72}
                eyebrow={card.stepTag}
                title={card.title}
                className="glass-static flex flex-col justify-between p-5 sm:p-6"
              >
                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/8 p-3.5 text-xs leading-relaxed">
                    <div className="mb-1 flex items-center gap-1.5 font-semibold text-rose-500">
                      <XCircle className="h-3.5 w-3.5" />
                      {card.wrongLabel}
                    </div>
                    <p className="opacity-85">{card.wrongText}</p>
                  </div>

                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-3.5 text-xs leading-relaxed">
                    <div className="mb-1 flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {card.rightLabel}
                    </div>
                    <p className="opacity-90">{card.rightText}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          <GlassCard
            interactive={false}
            radius={28}
            veil={isDark ? 0.8 : 0.72}
            title={level.formulaTitle}
            className="glass-static p-6"
          >
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {level.formulaPieces.map((piece) => (
                <div key={piece.num} className={`rounded-2xl p-4 ${paneClass}`}>
                  <span
                    className="inline-flex min-w-6 items-center justify-center rounded-lg px-1.5 py-0.5 text-xs font-bold text-white"
                    style={{ background: piece.color }}
                  >
                    {piece.num}
                  </span>
                  <div className="mt-2.5 text-sm font-bold">{piece.title}</div>
                  <p className="mt-0.5 text-xs opacity-75">{piece.desc}</p>
                </div>
              ))}
            </div>

            {level.realWorldNote && (
              <div className={`mt-6 rounded-2xl p-4 sm:p-5 space-y-3 ${paneClass}`}>
                <div className="flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400">
                  <Wrench className="h-4 w-4" />
                  {level.realWorldNote.title}
                </div>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {level.realWorldNote.items.map((item) => (
                    <div
                      key={item.tool}
                      className="rounded-xl bg-slate-500/8 px-3.5 py-2.5 text-xs leading-relaxed"
                    >
                      <div className="font-bold">{item.tool}</div>
                      <p className="mt-0.5 opacity-85">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <LiquidButton
                size="lg"
                tint="#0284C7"
                iconAfter={<ArrowRight className="h-4 w-4" />}
                onClick={() => setStep('sandbox')}
              >
                {level.customSandbox === 'api-game'
                  ? '看懂了，去第 2 步玩 API 排障小游戏'
                  : level.customSandbox === 'agent-game'
                    ? '看懂了，去第 2 步当 Agent 指挥官'
                    : level.customSandbox === 'tool-picker'
                      ? '看懂了，去第 2 步测测我的工具组合'
                      : '看懂了，去第 2 步动手做实验'}
              </LiquidButton>
            </div>
          </GlassCard>
        </section>
      )}

      {/* ==================== 第 2 步：互动实验台 / 专属小游戏 ==================== */}
      {step === 'sandbox' && (
        <section className="soft-reveal space-y-5">
          {level.customSandbox === 'tool-picker' ? (
            <>
              <ToolPickerSandbox
                theme={theme}
                onComplete={handleCustomSandboxComplete}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <LiquidButton
                  size="sm"
                  onClick={() => setStep('mindset')}
                  iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
                >
                  回看工具阵营
                </LiquidButton>
                <LiquidButton
                  size="lg"
                  tint={levelProgress.sandboxTried ? '#10B981' : '#0284C7'}
                  iconAfter={<ArrowRight className="h-4 w-4" />}
                  onClick={() => setStep('quiz')}
                >
                  下一步：挑战 3 题随堂快测
                </LiquidButton>
              </div>
            </>
          ) : level.customSandbox === 'api-game' ? (
            <>
              <ApiWiringGame
                theme={theme}
                onComplete={handleCustomSandboxComplete}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <LiquidButton
                  size="sm"
                  onClick={() => setStep('mindset')}
                  iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
                >
                  回看 API 三件套
                </LiquidButton>
                <LiquidButton
                  size="lg"
                  tint={levelProgress.sandboxTried ? '#10B981' : '#0284C7'}
                  iconAfter={<ArrowRight className="h-4 w-4" />}
                  onClick={() => setStep('quiz')}
                >
                  下一步：挑战 3 题随堂快测
                </LiquidButton>
              </div>
            </>
          ) : level.customSandbox === 'agent-game' ? (
            <>
              <AgentCommanderGame
                theme={theme}
                onComplete={handleCustomSandboxComplete}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <LiquidButton
                  size="sm"
                  onClick={() => setStep('mindset')}
                  iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
                >
                  回看 Agent 原理
                </LiquidButton>
                <LiquidButton
                  size="lg"
                  tint={levelProgress.sandboxTried ? '#10B981' : '#0284C7'}
                  iconAfter={<ArrowRight className="h-4 w-4" />}
                  onClick={() => setStep('quiz')}
                >
                  下一步：挑战 3 题随堂快测
                </LiquidButton>
              </div>
            </>
          ) : (
            <>
              {level.sandboxScenarios.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold sm:text-lg">切换演练场景：</h2>
              <LiquidSegmented
                size="sm"
                label="切换演练场景"
                value={scenarioId}
                onValueChange={handleSwitchScenario}
                options={level.sandboxScenarios.map((s) => ({
                  value: s.id,
                  label: s.label,
                }))}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 左栏：操作区 */}
            <GlassCard
              interactive={false}
              radius={28}
              veil={isDark ? 0.8 : 0.72}
              title={level.sandboxPanelTitle}
              className="glass-static lg:col-span-5 flex flex-col justify-between space-y-5 p-5 sm:p-6"
            >
              <div className="space-y-3.5">
                {[
                  {
                    key: 'role' as const,
                    piece: currentScenario.rolePiece,
                    checked: hasRole,
                  },
                  {
                    key: 'constraint' as const,
                    piece: currentScenario.constraintPiece,
                    checked: hasConstraint,
                  },
                  {
                    key: 'sample' as const,
                    piece: currentScenario.samplePiece,
                    checked: hasSample,
                  },
                ].map(({ key, piece, checked }) => {
                  const isNext = recommendedSwitch === key;
                  return (
                    <div
                      key={key}
                      className={`rounded-2xl p-4 transition-all ${paneClass} ${
                        isNext ? 'guide-next-ring' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">
                              {piece.title}
                            </span>
                            {isNext && (
                              <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                                点这里试试
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs opacity-75">{piece.hint}</p>
                        </div>
                        <LiquidSwitch
                          label={piece.title}
                          checked={checked}
                          onCheckedChange={(v) => handleToggleSwitch(key, v)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`rounded-2xl p-4 space-y-2.5 ${paneClass}`}>
                <div className="flex items-center justify-between text-xs font-bold opacity-75">
                  <span>{level.sandboxInputTitle}</span>
                  <span>已开启 {activeSwitchCount} / 3 项</span>
                </div>

                <div className="space-y-2 text-xs leading-relaxed">
                  <p className="whitespace-pre-line opacity-90">
                    {currentScenario.basePrompt}
                  </p>

                  {hasRole && (
                    <p className="whitespace-pre-line rounded-xl bg-sky-500/12 px-2.5 py-1.5 text-sky-700 dark:text-sky-300">
                      {currentScenario.rolePiece.snippet}
                    </p>
                  )}
                  {hasConstraint && (
                    <p className="whitespace-pre-line rounded-xl bg-indigo-500/12 px-2.5 py-1.5 text-indigo-700 dark:text-indigo-300">
                      {currentScenario.constraintPiece.snippet}
                    </p>
                  )}
                  {hasSample && (
                    <p className="whitespace-pre-line rounded-xl bg-emerald-500/12 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300">
                      {currentScenario.samplePiece.snippet}
                    </p>
                  )}
                </div>
              </div>
            </GlassCard>

            {/* 右栏：结果聚焦区 */}
            <GlassCard
              interactive={false}
              radius={28}
              veil={isDark ? 0.8 : 0.72}
              className="glass-static lg:col-span-7 flex flex-col justify-between p-5 sm:p-7"
            >
              <div>
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <ChangeEffect
                    effect="spray"
                    trigger={flashTick}
                    tint={sandboxResult.score >= 85 ? '#10B981' : '#0284C7'}
                  >
                    <LiquidLevel
                      label="当前得分"
                      value={sandboxResult.score}
                      max={100}
                      shape="circle"
                      size={104}
                      tilt
                      tint={
                        sandboxResult.score >= 85
                          ? '#10B981'
                          : sandboxResult.score >= 60
                            ? '#0284C7'
                            : '#F59E0B'
                      }
                    >
                      <span className="text-lg font-extrabold tabular-nums">
                        {sandboxResult.score} 分
                      </span>
                    </LiquidLevel>
                  </ChangeEffect>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <LiquidChip
                        size="sm"
                        variant="tinted"
                        tint={
                          sandboxResult.score >= 85
                            ? '#10B981'
                            : sandboxResult.score >= 60
                              ? '#0284C7'
                              : '#F59E0B'
                        }
                      >
                        {sandboxResult.verdict}
                      </LiquidChip>

                      {scoreDiff !== null && scoreDiff !== 0 && (
                        <LiquidChip
                          size="sm"
                          variant="tinted"
                          tint={scoreDiff > 0 ? '#10B981' : '#F59E0B'}
                          icon={<TrendingUp className="h-3 w-3" />}
                        >
                          {scoreDiff > 0
                            ? `提升 +${scoreDiff} 分`
                            : `变化 ${scoreDiff} 分`}
                        </LiquidChip>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed opacity-80">
                      {sandboxResult.changeSummary}
                    </p>
                  </div>
                </div>

                <div
                  key={`${level.id}-${scenarioId}-${outputKey}-${flashTick}`}
                  className={`mt-6 rounded-2xl p-5 ${paneClass} ${
                    flashTick > 0 ? 'result-focus-flash' : ''
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2 text-xs font-bold opacity-75">
                    <span>{level.sandboxOutputTitle}</span>
                    <span className="shrink-0">已开 {activeSwitchCount} / 3</span>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed">
                    {sandboxResult.reply}
                  </p>
                </div>

                <div className="mt-7">
                  <LiquidAlert
                    severity={sandboxResult.score >= 85 ? 'success' : 'info'}
                    title="导师观察结论"
                    icon={<Lightbulb className="h-4 w-4" />}
                  >
                    {sandboxResult.insight}
                  </LiquidAlert>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 pt-2">
                <LiquidButton
                  size="sm"
                  onClick={() => setStep('mindset')}
                  iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
                >
                  回看核心对比
                </LiquidButton>

                <LiquidButton
                  size="lg"
                  tint={activeSwitchCount >= 2 ? '#10B981' : '#0284C7'}
                  iconAfter={<ArrowRight className="h-4 w-4" />}
                  onClick={() => setStep('quiz')}
                >
                  下一步：挑战 3 题随堂快测
                </LiquidButton>
              </div>
            </GlassCard>
          </div>
            </>
          )}
        </section>
      )}

      {/* ==================== 第 3 步：3 题随堂快测 ==================== */}
      {step === 'quiz' && (
        <section className="soft-reveal space-y-5">
          {levelProgress.quizPassed && (
            <div className="flex justify-end">
              <ChangeEffect effect="jump" trigger={quizBurstTick}>
                <LiquidChip
                  variant="tinted"
                  tint="#10B981"
                  icon={<Trophy className="h-3.5 w-3.5" />}
                >
                  已通关 · 最高答对 {levelProgress.quizScore} / {level.quiz.length} 题
                </LiquidChip>
              </ChangeEffect>
            </div>
          )}

          <div className="space-y-4">
            {level.quiz.map((q) => {
              const userVal = answers[q.id];
              const isCorrect = userVal === q.correctValue;

              return (
                <GlassCard
                  key={q.id}
                  interactive={false}
                  radius={26}
                  veil={isDark ? 0.8 : 0.72}
                  eyebrow={q.tag}
                  title={q.question}
                  className="glass-static p-5 sm:p-6 space-y-4"
                >
                  <LiquidRadioGroup
                    label={q.question}
                    value={userVal ?? ''}
                    onValueChange={(val) => {
                      setAnswers((prev) => ({ ...prev, [q.id]: val }));
                      if (quizSubmitted) setQuizSubmitted(false);
                    }}
                  >
                    {q.options.map((opt) => (
                      <LiquidRadio
                        key={opt.value}
                        value={opt.value}
                        label={opt.label}
                        hint={quizSubmitted ? opt.hint : undefined}
                      />
                    ))}
                  </LiquidRadioGroup>

                  {quizSubmitted && (
                    <div className="pt-1">
                      <LiquidAlert
                        severity={isCorrect ? 'success' : 'danger'}
                        title={isCorrect ? '答对了' : '再看看解析'}
                      >
                        {q.explanation}
                      </LiquidAlert>
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>

          <LiquidSurface
            interactive={false}
            radius={24}
            veil={isDark ? 0.8 : 0.72}
            className="glass-static flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <LiquidButton
                size="sm"
                iconBefore={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={handleResetQuiz}
              >
                重选
              </LiquidButton>
              <span className="text-xs opacity-75">
                已选 {Object.keys(answers).length} / {level.quiz.length} 题
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <LiquidButton size="lg" tint="#0284C7" onClick={handleSubmitQuiz}>
                交卷批改
              </LiquidButton>

              {levelProgress.quizPassed && (
                <LiquidButton
                  size="lg"
                  tint="#10B981"
                  iconAfter={<ArrowRight className="h-4 w-4" />}
                  onClick={() => setStep('deliver')}
                >
                  去第 4 步交作业
                </LiquidButton>
              )}
            </div>
          </LiquidSurface>
        </section>
      )}

      {/* ==================== 第 4 步：真实交付物 ==================== */}
      {step === 'deliver' && (
        <section className="soft-reveal space-y-5">
          {!levelProgress.quizPassed && (
            <LiquidAlert
              severity="warning"
              title="还没完成第 3 步随堂快测"
              action={
                <LiquidButton size="sm" onClick={() => setStep('quiz')}>
                  先去答 3 题
                </LiquidButton>
              }
            >
              可以先在下面写草稿（自动保存），建议先通关测验拿满进度。
            </LiquidAlert>
          )}

          <GlassCard
            interactive={false}
            radius={28}
            veil={isDark ? 0.82 : 0.74}
            title={level.homework.title}
            description={level.homework.description}
            className="glass-static p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <LiquidChip
                size="sm"
                variant="tinted"
                tint="#0284C7"
                icon={<Sparkles className="h-3.5 w-3.5" />}
              >
                草稿自动保存 · 无需懂代码
              </LiquidChip>

              <LiquidButton
                size="sm"
                iconBefore={<Wand2 className="h-3.5 w-3.5" />}
                onClick={handleFillSampleDraft}
              >
                填入范例参考
              </LiquidButton>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <LiquidTextField
                label="你的昵称"
                placeholder="例如：小陈"
                value={levelProgress.draft.nickname}
                onChange={(e) =>
                  onUpdateHomeworkDraft(level.id, { nickname: e.target.value })
                }
              />
              <LiquidTextField
                label={level.homework.sceneLabel}
                placeholder={level.homework.scenePlaceholder}
                value={levelProgress.draft.scene}
                onChange={(e) =>
                  onUpdateHomeworkDraft(level.id, { scene: e.target.value })
                }
              />
            </div>

            <LiquidTextArea
              label={level.homework.beforeLabel}
              rows={2}
              placeholder={level.homework.beforePlaceholder}
              value={levelProgress.draft.before}
              onChange={(e) =>
                onUpdateHomeworkDraft(level.id, { before: e.target.value })
              }
            />

            <LiquidTextArea
              label={level.homework.afterLabel}
              rows={4}
              placeholder={level.homework.afterPlaceholder}
              value={levelProgress.draft.after}
              onChange={(e) =>
                onUpdateHomeworkDraft(level.id, { after: e.target.value })
              }
            />

            <LiquidTextArea
              label={level.homework.reflectionLabel}
              rows={2}
              placeholder={level.homework.reflectionPlaceholder}
              value={levelProgress.draft.reflection}
              onChange={(e) =>
                onUpdateHomeworkDraft(level.id, { reflection: e.target.value })
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <LiquidButton
                iconBefore={<ClipboardCopy className="h-4 w-4" />}
                onClick={handleCopyMarkdown}
              >
                复制作业全文
              </LiquidButton>

              <div className="flex flex-wrap items-center gap-3">
                <LiquidButton
                  size="lg"
                  tint="#10B981"
                  iconBefore={<Send className="h-4 w-4" />}
                  iconAfter={<ExternalLink className="h-4 w-4" />}
                  onClick={handleOpenGitHubSubmit}
                >
                  一键打开 GitHub 提交作业
                </LiquidButton>

                {nextLevel ? (
                  <LiquidButton
                    size="lg"
                    tint="#0284C7"
                    iconAfter={<ArrowRight className="h-4 w-4" />}
                    onClick={() => onSelectLevel(nextLevel.id)}
                  >
                    下一关：{nextLevel.title}
                  </LiquidButton>
                ) : (
                  <LiquidButton
                    size="lg"
                    tint="#7C3AED"
                    iconBefore={<GraduationCap className="h-4 w-4" />}
                    iconAfter={<ArrowRight className="h-4 w-4" />}
                    onClick={onGoAdvanced}
                  >
                    全部通关！前往进阶藏经阁
                  </LiquidButton>
                )}
              </div>
            </div>
          </GlassCard>
        </section>
      )}
    </main>
  );
}
