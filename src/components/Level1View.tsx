import { useRef, useState } from 'react';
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
  Lightbulb,
  RotateCcw,
  Send,
  Sparkles,
  TrendingUp,
  Trophy,
  Wand2,
  XCircle,
} from 'lucide-react';
import {
  buildLevel1IssueUrl,
  formatLevel1Markdown,
  type Level1HomeworkDraft,
} from '../config/site';
import {
  LEVEL1_QUIZ,
  MINDSET_CARDS,
  SANDBOX_SCENARIOS,
} from '../data/level1';
import type { LearningProgress } from '../hooks/useProgress';
import type { ActiveRoute } from './TopNav';

type LessonStep = 'mindset' | 'sandbox' | 'quiz' | 'deliver';

interface Level1ViewProps {
  progress: LearningProgress;
  onNavigate: (route: ActiveRoute) => void;
  onMarkSandboxTried: () => void;
  onRecordQuizResult: (score: number, passed: boolean) => void;
  onMarkHomeworkSubmitted: () => void;
  onUpdateHomeworkDraft: (patch: Partial<Level1HomeworkDraft>) => void;
}

export function Level1View({
  progress,
  onNavigate,
  onMarkSandboxTried,
  onRecordQuizResult,
  onMarkHomeworkSubmitted,
  onUpdateHomeworkDraft,
}: Level1ViewProps) {
  const [step, setStep] = useState<LessonStep>('mindset');
  const [scenarioId, setScenarioId] = useState<string>(SANDBOX_SCENARIOS[0].id);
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
  const isDark = progress.theme === 'dark';

  const currentScenario =
    SANDBOX_SCENARIOS.find((s) => s.id === scenarioId) ?? SANDBOX_SCENARIOS[0];

  const outputKey = `${hasRole ? '1' : '0'}${hasConstraint ? '1' : '0'}${hasSample ? '1' : '0'}`;
  const sandboxResult =
    currentScenario.outputs[outputKey] ?? currentScenario.outputs['000'];

  const activeSwitchCount =
    Number(hasRole) + Number(hasConstraint) + Number(hasSample);

  // 明确指示用户下一步应该点击哪个开关
  const recommendedSwitch: 'role' | 'constraint' | 'sample' | null = !hasRole
    ? 'role'
    : !hasConstraint
      ? 'constraint'
      : !hasSample
        ? 'sample'
        : null;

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
    if (nextCount >= 2 && !progress.level1SandboxTried) {
      onMarkSandboxTried();
      toast({
        severity: 'success',
        title: '完成开关实验！进度 +20',
        description: '继续打开第 3 个开关看满分效果，或直接进入随堂快测。',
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
    if (Object.keys(answers).length < LEVEL1_QUIZ.length) {
      toast({
        severity: 'warning',
        title: '还有题目未选完',
        description: '请先选完全部 3 题，再点击交卷批改。',
      });
      return;
    }

    const correctCount = LEVEL1_QUIZ.filter(
      (q) => answers[q.id] === q.correctValue,
    ).length;
    const passed = correctCount >= 2;
    setQuizSubmitted(true);
    onRecordQuizResult(correctCount, passed);

    if (passed) {
      setQuizBurstTick((n) => n + 1);
      confettiRef.current?.burst(45);
      toast({
        severity: 'success',
        title: `测验通关！答对 ${correctCount} / ${LEVEL1_QUIZ.length} 题（+40）`,
        description: '可以进入第 4 步提交你的真实实战作品了。',
      });
    } else {
      toast({
        severity: 'danger',
        title: `答对 ${correctCount} / ${LEVEL1_QUIZ.length} 题`,
        description: '看下解析重新选一次，答对 2 题即可通关！',
      });
    }
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  const handleFillSampleDraft = () => {
    onUpdateHomeworkDraft({
      nickname: progress.homeworkDraft.nickname || '小李',
      scene: '把凌乱工作笔记整理成部门周报',
      badPrompt: '帮我把这几件事写成周报。',
      goodPrompt:
        '【背景】我是运营专员，发给部门总监看。【格式】分“本周成果、下周计划、卡点”三部分，250 字内。【约束】严禁编造数据，不要用“赋能、抓手”等空话。原始记录：……',
      reflection: '改造后不再假大空，也不瞎编数字了，每周省下约 25 分钟。',
    });
    toast({
      severity: 'info',
      title: '已填入范例',
      description: '可以参照这个格式改成你自己的真实日常场景。',
    });
  };

  const handleOpenGitHubSubmit = () => {
    const { scene, badPrompt, goodPrompt } = progress.homeworkDraft;
    if (!scene.trim() || !badPrompt.trim() || !goodPrompt.trim()) {
      toast({
        severity: 'warning',
        title: '请先填完前 3 项',
        description: '填写场景、改造前和改造后提问，才能获得针对性点评。',
      });
      return;
    }

    const url = buildLevel1IssueUrl(progress.homeworkDraft);
    window.open(url, '_blank', 'noopener,noreferrer');
    onMarkHomeworkSubmitted();
    confettiRef.current?.burst(55);
    toast({
      severity: 'success',
      title: '已打开预填好的 GitHub 提交表单！（+40）',
      description: '在打开页面可直接贴截图，点绿色 Submit 即可提交。',
    });
  };

  const handleCopyMarkdown = async () => {
    const md = formatLevel1Markdown(progress.homeworkDraft);
    try {
      await navigator.clipboard.writeText(md);
      toast({
        severity: 'success',
        title: '已复制作业全文',
        description: '可直接粘贴到 GitHub 或笔记中保存。',
      });
    } catch {
      toast({
        severity: 'warning',
        title: '请直接点击右侧绿色提交按钮',
        description: '系统会自动把内容预填进表单。',
      });
    }
  };

  // 动态行动指引文案：永远明确告诉用户“现在该点哪、会发生什么”
  const getGuideBanner = (): { title: string; detail: string; accent: string } => {
    if (step === 'mindset') {
      return {
        title: '本步指引：花 1 分钟扫完下面 3 张对比卡',
        detail: '看懂核心差异后，点击最下方蓝色按钮进入第 2 步动手做实验。',
        accent: '#0284C7',
      };
    }
    if (step === 'sandbox') {
      if (activeSwitchCount === 0) {
        return {
          title: '第 1 步操作：点击左侧带蓝框的「① 补充身份与交接背景」开关',
          detail: '拨开开关后，盯紧右侧的绿色液球分数和「AI 输出结果」发生了什么变化。',
          accent: '#0284C7',
        };
      }
      if (recommendedSwitch === 'constraint') {
        return {
          title: '变化很明显吧！继续打开左侧「② 加上语气与禁区约束」开关',
          detail: '看看加上禁区规则后，AI 会如何自动去掉生硬的客套和漏洞。',
          accent: '#0284C7',
        };
      }
      if (recommendedSwitch === 'sample') {
        return {
          title: '最后一步：打开左侧「③」号开关，解锁接近满分的回答',
          detail: '给 AI 一个参考锚点，观察输出怎么变得像你自己亲手写的。',
          accent: '#0284C7',
        };
      }
      return {
        title: `太棒了！你把 AI 输出从 32 分拉到了 ${sandboxResult.score} 分`,
        detail: '你可以切换「场景二」再玩一次，或点击右下角蓝色按钮去闯 3 题快测。',
        accent: '#10B981',
      };
    }
    if (step === 'quiz') {
      return progress.level1QuizPassed
        ? {
            title: '随堂快测已通关！',
            detail: '点击右下角绿色按钮，去第 4 步提交你自己的真实对比作业。',
            accent: '#10B981',
          }
        : {
            title: '本步指引：选完下面 3 道题后，点击底部「交卷批改」',
            detail: '答对 2 题即通关，答错可看解析随时重选。',
            accent: '#0284C7',
          };
    }
    return {
      title: '本步指引：填完下面 3 个必填框，点底部绿色按钮提交作业',
      detail: '拿不准怎么写？先点右上角「填入范例」看一眼再改成自己的场景。',
      accent: '#10B981',
    };
  };

  const guide = getGuideBanner();
  const paneClass = isDark ? 'readable-pane-dark' : 'readable-pane-light';
  const scoreDiff =
    prevScore !== null ? sandboxResult.score - prevScore : null;

  return (
    <main className="soft-reveal relative mx-auto w-full max-w-6xl space-y-6 px-4 pb-28 pt-7 sm:px-6">
      {/* 庆祝粒子层 */}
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
              onClick={() => onNavigate('home')}
            >
              返回地图
            </LiquidButton>
            <div>
              <span className="text-xs font-semibold opacity-65">第 1 关 · 心智破冰</span>
              <h1 className="text-base font-bold sm:text-lg">
                别把 AI 当百度：学会给足上下文
              </h1>
            </div>
          </div>

          <div className="w-full sm:w-52">
            <LiquidProgress
              label={`本关进度 ${progress.xp}%`}
              value={progress.xp}
              max={100}
              tint={progress.xp >= 100 ? '#10B981' : '#0284C7'}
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
              { value: 'mindset', label: '1. 心智对比' },
              {
                value: 'sandbox',
                label: progress.level1SandboxTried ? '2. 动手沙盒 ✓' : '2. 动手沙盒',
              },
              {
                value: 'quiz',
                label: progress.level1QuizPassed ? '3. 随堂快测 ✓' : '3. 随堂快测',
              },
              {
                value: 'deliver',
                label: progress.level1Submitted ? '4. 交作业 ✓' : '4. 交作业',
              },
            ]}
          />
        </div>
      </LiquidSurface>

      {/* 动态行动指引条：时刻明确当前焦点 */}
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

      {/* ==================== 第 1 步：极简心智对比 ==================== */}
      {step === 'mindset' && (
        <section className="soft-reveal space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {MINDSET_CARDS.map((card) => (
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
            title="记住这 4 个词，搞定 90% 的日常提问"
            className="glass-static p-6"
          >
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { num: '1', title: '背景身份', desc: '我是谁、给谁看', color: '#0284C7' },
                { num: '2', title: '具体格式', desc: '字数与分段要求', color: '#2563EB' },
                { num: '3', title: '禁区红线', desc: '别编造、别说官话', color: '#7C3AED' },
                { num: '4', title: '参考样例', desc: '贴 1 句你喜欢的口吻', color: '#059669' },
              ].map((piece) => (
                <div key={piece.num} className={`rounded-2xl p-4 ${paneClass}`}>
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{ background: piece.color }}
                  >
                    {piece.num}
                  </span>
                  <div className="mt-2.5 text-sm font-bold">{piece.title}</div>
                  <p className="mt-0.5 text-xs opacity-75">{piece.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <LiquidButton
                size="lg"
                tint="#0284C7"
                iconAfter={<ArrowRight className="h-4 w-4" />}
                onClick={() => setStep('sandbox')}
              >
                看懂了，去第 2 步动手做实验
              </LiquidButton>
            </div>
          </GlassCard>
        </section>
      )}

      {/* ==================== 第 2 步：带清晰焦点引导的开关沙盒 ==================== */}
      {step === 'sandbox' && (
        <section className="soft-reveal space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold sm:text-lg">
              切换演练场景：
            </h2>
            <LiquidSegmented
              size="sm"
              label="切换演练场景"
              value={scenarioId}
              onValueChange={handleSwitchScenario}
              options={SANDBOX_SCENARIOS.map((s) => ({
                value: s.id,
                label: s.label,
              }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 左栏：操作区（高亮指示下一步点哪里） */}
            <GlassCard
              interactive={false}
              radius={28}
              veil={isDark ? 0.8 : 0.72}
              title="左侧操作区：逐个打开开关"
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

              {/* 实时高亮展示：你发给 AI 的完整指令 */}
              <div className={`rounded-2xl p-4 space-y-2.5 ${paneClass}`}>
                <div className="flex items-center justify-between text-xs font-bold opacity-75">
                  <span>此刻发给 AI 的话</span>
                  <span>已加 {activeSwitchCount} / 3 条线索</span>
                </div>

                <div className="space-y-2 text-xs leading-relaxed">
                  <p className="opacity-90">{currentScenario.basePrompt}</p>

                  {hasRole && (
                    <p className="rounded-xl bg-sky-500/12 px-2.5 py-1.5 text-sky-700 dark:text-sky-300">
                      {currentScenario.rolePiece.snippet}
                    </p>
                  )}
                  {hasConstraint && (
                    <p className="rounded-xl bg-indigo-500/12 px-2.5 py-1.5 text-indigo-700 dark:text-indigo-300">
                      {currentScenario.constraintPiece.snippet}
                    </p>
                  )}
                  {hasSample && (
                    <p className="rounded-xl bg-emerald-500/12 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300">
                      {currentScenario.samplePiece.snippet}
                    </p>
                  )}
                </div>
              </div>
            </GlassCard>

            {/* 右栏：结果聚焦区（明显拉开各区块间距，全中文标签） */}
            <GlassCard
              interactive={false}
              radius={28}
              veil={isDark ? 0.8 : 0.72}
              className="glass-static lg:col-span-7 flex flex-col justify-between p-5 sm:p-7"
            >
              <div>
                {/* 头部：液态分数球 + 变化趋势 */}
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <ChangeEffect
                    effect="spray"
                    trigger={flashTick}
                    tint={sandboxResult.score >= 85 ? '#10B981' : '#0284C7'}
                  >
                    <LiquidLevel
                      label="回答可用度"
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
                          {scoreDiff > 0 ? `提升 +${scoreDiff} 分` : `变化 ${scoreDiff} 分`}
                        </LiquidChip>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed opacity-80">
                      {sandboxResult.changeSummary}
                    </p>
                  </div>
                </div>

                {/* 核心焦点框：AI 输出结果（脉冲高亮提示变化） */}
                <div
                  key={`${scenarioId}-${outputKey}-${flashTick}`}
                  className={`mt-6 rounded-2xl p-5 ${paneClass} ${
                    flashTick > 0 ? 'result-focus-flash' : ''
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between text-xs font-bold opacity-75">
                    <span>AI 输出结果</span>
                    <span>线索 {activeSwitchCount} / 3</span>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed">
                    {sandboxResult.reply}
                  </p>
                </div>

                {/* 明显拉开间距（mt-7）的导师观察结论 */}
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

              {/* 底部流转按钮 */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 pt-2">
                <LiquidButton
                  size="sm"
                  onClick={() => setStep('mindset')}
                  iconBefore={<ArrowLeft className="h-3.5 w-3.5" />}
                >
                  回看心智对比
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
        </section>
      )}

      {/* ==================== 第 3 步：3 题随堂快测 ==================== */}
      {step === 'quiz' && (
        <section className="soft-reveal space-y-5">
          {progress.level1QuizPassed && (
            <div className="flex justify-end">
              <ChangeEffect effect="jump" trigger={quizBurstTick}>
                <LiquidChip
                  variant="tinted"
                  tint="#10B981"
                  icon={<Trophy className="h-3.5 w-3.5" />}
                >
                  已通关 · 最高答对 {progress.level1QuizScore} / {LEVEL1_QUIZ.length} 题
                </LiquidChip>
              </ChangeEffect>
            </div>
          )}

          <div className="space-y-4">
            {LEVEL1_QUIZ.map((q) => {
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
                已选 {Object.keys(answers).length} / {LEVEL1_QUIZ.length} 题
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <LiquidButton size="lg" tint="#0284C7" onClick={handleSubmitQuiz}>
                交卷批改
              </LiquidButton>

              {progress.level1QuizPassed && (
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

      {/* ==================== 第 4 步：提交真实交付物 ==================== */}
      {step === 'deliver' && (
        <section className="soft-reveal space-y-5">
          {!progress.level1QuizPassed && (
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
            title="提交 1 组你的「改造前 vs 改造后」真实提问"
            description="挑一件你日常遇到的事，填完后一键跳转 GitHub 提交，获取 AI 初评与人工点评。"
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
                value={progress.homeworkDraft.nickname}
                onChange={(e) =>
                  onUpdateHomeworkDraft({ nickname: e.target.value })
                }
              />
              <LiquidTextField
                label="真实场景（必填）"
                placeholder="例如：写周五工作周报、整理家长群通知"
                value={progress.homeworkDraft.scene}
                onChange={(e) =>
                  onUpdateHomeworkDraft({ scene: e.target.value })
                }
              />
            </div>

            <LiquidTextArea
              label="改造前：以前会怎么一句话问 AI？（必填）"
              rows={2}
              placeholder="例如：帮我写份周报。"
              value={progress.homeworkDraft.badPrompt}
              onChange={(e) =>
                onUpdateHomeworkDraft({ badPrompt: e.target.value })
              }
            />

            <LiquidTextArea
              label="改造后：补齐背景、格式、禁区的新提问（必填）"
              rows={4}
              placeholder="例如：【背景】我是……【格式】分成三部分……【禁区】别编造数字……"
              value={progress.homeworkDraft.goodPrompt}
              onChange={(e) =>
                onUpdateHomeworkDraft({ goodPrompt: e.target.value })
              }
            />

            <LiquidTextArea
              label="实测效果与感受（选填，到 GitHub 页还可直接贴截图）"
              rows={2}
              placeholder="例如：改造后直接就能发，大概省了 20 分钟。"
              value={progress.homeworkDraft.reflection}
              onChange={(e) =>
                onUpdateHomeworkDraft({ reflection: e.target.value })
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <LiquidButton
                iconBefore={<ClipboardCopy className="h-4 w-4" />}
                onClick={handleCopyMarkdown}
              >
                复制作业全文
              </LiquidButton>

              <LiquidButton
                size="lg"
                tint="#10B981"
                iconBefore={<Send className="h-4 w-4" />}
                iconAfter={<ExternalLink className="h-4 w-4" />}
                onClick={handleOpenGitHubSubmit}
              >
                一键打开 GitHub 提交作业
              </LiquidButton>
            </div>
          </GlassCard>
        </section>
      )}
    </main>
  );
}
