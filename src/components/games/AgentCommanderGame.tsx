import { useState } from 'react';
import {
  GlassCard,
  LiquidAlert,
  LiquidButton,
  LiquidChip,
} from '@liquefy-ui/react';
import { ChangeEffect, LiquidLevel } from '@liquefy-ui/lab';
import {
  Brain,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { AppTheme } from '../../hooks/useProgress';

interface AgentCommanderGameProps {
  theme: AppTheme;
  onComplete: () => void;
}

interface TraceItem {
  step: number;
  action: string;
  detail: string;
  tag: 'good' | 'warn';
}

const MAX_STEPS = 4;

export function AgentCommanderGame({
  theme,
  onComplete,
}: AgentCommanderGameProps) {
  const [stepsUsed, setStepsUsed] = useState<number>(0);
  const [hasBudgetConstraint, setHasBudgetConstraint] = useState<boolean>(false);
  const [hasPriceData, setHasPriceData] = useState<boolean>(false);
  const [hasReviewCheck, setHasReviewCheck] = useState<boolean>(false);
  const [hasNoise, setHasNoise] = useState<boolean>(true);
  const [traces, setTraces] = useState<TraceItem[]>([
    {
      step: 0,
      action: '收到用户任务',
      detail: '“挑 1 款 ≤2000 元、适合养猫防缠毛的洗地机，别踩虚标坑。”（当前上下文里混进了 20 条历史闲聊噪音）',
      tag: 'warn',
    },
  ]);
  const [finished, setFinished] = useState<{
    score: number;
    title: string;
    result: string;
    lesson: string;
  } | null>(null);
  const [pulseTick, setPulseTick] = useState<number>(0);

  const isDark = theme === 'dark';
  const paneClass = isDark ? 'readable-pane-dark' : 'readable-pane-light';
  const remainingSteps = MAX_STEPS - stepsUsed;

  const pushAction = (
    action: string,
    detail: string,
    tag: 'good' | 'warn',
    apply: () => void,
  ) => {
    if (finished || remainingSteps <= 0) return;
    const nextStep = stepsUsed + 1;
    apply();
    setStepsUsed(nextStep);
    setPulseTick((n) => n + 1);
    setTraces((prev) => [...prev, { step: nextStep, action, detail, tag }]);
  };

  const handleDeliver = () => {
    if (finished) return;
    setPulseTick((n) => n + 1);

    let score = 25;
    let title = '翻车交卷 · 靠旧记忆瞎猜';
    let result =
      '推荐 XX 旗舰洗地机（3299 元），吸力很大！——既严重超预算，又没核查猫毛缠绕。';
    let lesson =
      '没有先钉住上下文约束，也没调搜索工具查实时价，大脑只能胡乱拍脑袋！';

    if (hasBudgetConstraint && hasPriceData && hasReviewCheck && !hasNoise) {
      score = 99;
      title = '🏆 满分 Harness 指挥官！';
      result =
        '完美完成 4 步闭环：清除了干扰噪音、锁死 ≤2000 元与养猫红线、查到 4 款实时券后价、剔除评论区虚标“0 缠毛”机型，最终精准交付 2 款真防缠毛高性价比款（1799 元 / 1949 元）！';
      lesson =
        '这就是李博杰《深入理解 AI Agent》第一章的核心精髓：大脑规划 + 干净的 Context + 工具核查 = 靠谱的数字员工！';
      onComplete();
    } else if (hasBudgetConstraint && hasPriceData && hasReviewCheck) {
      score = 88;
      title = '高分通关 · 上下文里还残留一点闲聊噪音';
      result =
        '查到了准价格也剔除了虚标款，成功给出 1799 元推荐款！但因为没压缩历史闲聊，末尾莫名其妙提了一句昨天聊过的咖啡豆。';
      lesson = '非常棒！已经解锁本关进度；下次顺手清理一次无关上下文就能拿 99 分满分！';
      onComplete();
    } else if (hasPriceData && !hasBudgetConstraint) {
      score = 48;
      title = '经典消融翻车 · 查了工具却忘了预算！';
      result =
        '搜回全网热销榜并推荐了第 1 名（3699 元高端款），完全无视了用户只要 2000 元以内的红线！';
      lesson =
        '亲眼见识「Context 消融」了吧：工具明明跑通了，但预算红线没放进上下文，大脑就会做出跑偏决策！';
    } else if (hasBudgetConstraint && !hasPriceData) {
      score = 54;
      title = '空想家翻车 · 记住了要求却没伸手查证';
      result =
        '牢记您要 2000 元以内养猫洗地机，但没调用搜索工具，只能凭两年前记忆瞎报一个停产型号。';
      lesson = '大脑和上下文都到位了，但缺少 Tools（工具）获取真实世界数据，依然交不出合格答卷。';
    } else if (hasBudgetConstraint && hasPriceData && !hasReviewCheck) {
      score = 72;
      title = '差临门一脚 · 轻信了商品宣传页';
      result =
        '找到了 1899 元标着“0 缠毛”的热门款，但没继续调差评工具核实，结果用户买回家被猫砂卡死滚刷！';
      lesson =
        '只搜一轮就交卷像普通搜索；真正厉害的 Agent 会多跑一步「核查差评自检」再交卷！';
    }

    setFinished({ score, title, result, lesson });
  };

  const handleReset = () => {
    setStepsUsed(0);
    setHasBudgetConstraint(false);
    setHasPriceData(false);
    setHasReviewCheck(false);
    setHasNoise(true);
    setFinished(null);
    setTraces([
      {
        step: 0,
        action: '收到用户任务',
        detail:
          '“挑 1 款 ≤2000 元、适合养猫防缠毛的洗地机，别踩虚标坑。”（当前上下文里混进了 20 条历史闲聊噪音）',
        tag: 'warn',
      },
    ]);
  };

  const liveScore = finished
    ? finished.score
    : 20 +
      (hasBudgetConstraint ? 25 : 0) +
      (hasPriceData ? 25 : 0) +
      (hasReviewCheck ? 20 : 0) +
      (!hasNoise ? 9 : 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左栏：调度指令台 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        title="你是 Agent 调度官（预算：最多 4 步）"
        description="按合理顺序指挥大脑、上下文与工具，在步数用完前点「向用户交卷」"
        className="glass-static lg:col-span-5 space-y-5 p-5 sm:p-6 self-start"
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>剩余行动步数</span>
            <LiquidChip
              size="sm"
              variant="tinted"
              tint={remainingSteps === 0 ? '#E11D48' : '#0284C7'}
            >
              剩 {remainingSteps} / {MAX_STEPS} 步
            </LiquidChip>
          </div>

          <button
            type="button"
            disabled={Boolean(finished) || remainingSteps <= 0 || hasBudgetConstraint}
            onClick={() =>
              pushAction(
                '🧠 钉牢目标与预算红线',
                '把「预算 ≤2000 元 + 养猫防缠毛」写入核心 Context，后续每步都会盯着它。',
                'good',
                () => setHasBudgetConstraint(true),
              )
            }
            className={`w-full cursor-pointer rounded-2xl p-3.5 text-left text-xs transition ${paneClass} ${
              !hasBudgetConstraint && !finished ? 'guide-next-ring' : 'opacity-65'
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span className="flex items-center gap-1.5">
                <Brain className="h-4 w-4 text-sky-500" />
                ① 锁定预算与养猫红线进上下文
              </span>
              {hasBudgetConstraint && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            </div>
            <p className="mt-1 opacity-75">防止搜完热销榜忘了 2000 元预算（消耗 1 步）</p>
          </button>

          <button
            type="button"
            disabled={Boolean(finished) || remainingSteps <= 0 || hasPriceData}
            onClick={() =>
              pushAction(
                '🔍 调工具：搜最新券后实价',
                '联网抓取 4 款热门洗地机当下实价与参数，回传进决策视野。',
                'good',
                () => setHasPriceData(true),
              )
            }
            className={`w-full cursor-pointer rounded-2xl p-3.5 text-left text-xs transition ${paneClass} ${
              hasBudgetConstraint && !hasPriceData && !finished
                ? 'guide-next-ring'
                : hasPriceData
                  ? 'opacity-65'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span className="flex items-center gap-1.5">
                <Search className="h-4 w-4 text-blue-500" />
                ② 调搜索工具：查当下真实券后价
              </span>
              {hasPriceData && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            </div>
            <p className="mt-1 opacity-75">避免凭旧记忆推荐已停产老机型（消耗 1 步）</p>
          </button>

          <button
            type="button"
            disabled={Boolean(finished) || remainingSteps <= 0 || hasReviewCheck}
            onClick={() =>
              pushAction(
                '🕵️ 调工具：核查真实差评避雷',
                '抓出 1 款虚标“0 缠毛”但实测卡猫砂的坑货机型并主动剔除！',
                'good',
                () => setHasReviewCheck(true),
              )
            }
            className={`w-full cursor-pointer rounded-2xl p-3.5 text-left text-xs transition ${paneClass} ${
              hasBudgetConstraint && hasPriceData && !hasReviewCheck && !finished
                ? 'guide-next-ring'
                : hasReviewCheck
                  ? 'opacity-65'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-indigo-500" />
                ③ 自检纠偏：深挖真实用户差评
              </span>
              {hasReviewCheck && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            </div>
            <p className="mt-1 opacity-75">不轻信广告宣传页，剔除虚标机型（消耗 1 步）</p>
          </button>

          <button
            type="button"
            disabled={Boolean(finished) || remainingSteps <= 0 || !hasNoise}
            onClick={() =>
              pushAction(
                '🧹 上下文压缩：清理 20 条闲聊噪音',
                '扔掉无关历史对话，让大模型 100% 聚焦在本次选购证据上！',
                'good',
                () => setHasNoise(false),
              )
            }
            className={`w-full cursor-pointer rounded-2xl p-3.5 text-left text-xs transition ${paneClass} ${
              hasBudgetConstraint &&
              hasPriceData &&
              hasReviewCheck &&
              hasNoise &&
              !finished
                ? 'guide-next-ring'
                : !hasNoise
                  ? 'opacity-65'
                  : ''
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                ④ 压缩上下文：清理无关历史闲聊
              </span>
              {!hasNoise && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            </div>
            <p className="mt-1 opacity-75">保持决策桌面干净不串台（消耗 1 步）</p>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <LiquidButton
            size="sm"
            iconBefore={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={handleReset}
          >
            重置实验
          </LiquidButton>

          <LiquidButton
            size="md"
            tint={liveScore >= 85 ? '#10B981' : '#0284C7'}
            iconBefore={<Send className="h-3.5 w-3.5" />}
            disabled={Boolean(finished)}
            onClick={handleDeliver}
          >
            向用户交卷验收
          </LiquidButton>
        </div>
      </GlassCard>

      {/* 右栏：实时执行轨迹与验收结果 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        className="glass-static lg:col-span-7 flex flex-col justify-between p-5 sm:p-6"
      >
        <div>
          <div className="flex items-center gap-5">
            <ChangeEffect
              effect="spray"
              trigger={pulseTick}
              tint={liveScore >= 85 ? '#10B981' : '#0284C7'}
            >
              <LiquidLevel
                label="方案质量"
                value={liveScore}
                max={100}
                shape="circle"
                size={98}
                tilt
                tint={
                  liveScore >= 85
                    ? '#10B981'
                    : liveScore >= 55
                      ? '#0284C7'
                      : '#F59E0B'
                }
              >
                <span className="text-base font-extrabold tabular-nums">
                  {liveScore} 分
                </span>
              </LiquidLevel>
            </ChangeEffect>

            <div className="space-y-1.5">
              <div className="text-base font-bold">
                {finished ? finished.title : 'Agent 实时执行轨迹（Harness 视角）'}
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    hasBudgetConstraint
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-500/15 opacity-60'
                  }`}
                >
                  {hasBudgetConstraint ? '✓ 预算红线已锁' : '○ 缺预算红线'}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    hasPriceData
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-500/15 opacity-60'
                  }`}
                >
                  {hasPriceData ? '✓ 实时价已查' : '○ 未查实时价'}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    hasReviewCheck
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-500/15 opacity-60'
                  }`}
                >
                  {hasReviewCheck ? '✓ 差评已核' : '○ 未挖差评'}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    !hasNoise
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {!hasNoise ? '✓ 桌面已清空' : '⚠ 含闲聊噪音'}
                </span>
              </div>
            </div>
          </div>

          {/* 轨迹日志 */}
          <div
            key={pulseTick}
            className={`mt-5 rounded-2xl p-4 space-y-2.5 ${paneClass} ${
              pulseTick > 0 ? 'result-focus-flash' : ''
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold opacity-75">
              <ClipboardList className="h-3.5 w-3.5 text-sky-500" />
              执行轨迹记录
            </div>
            <div className="space-y-2">
              {traces.map((t, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-500/8 px-3 py-2 text-xs leading-relaxed"
                >
                  <span className="font-bold">
                    {t.step === 0 ? '初始' : `第 ${t.step} 步`} · {t.action}：
                  </span>
                  <span className="opacity-85">{t.detail}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 交卷点评 */}
          {finished && (
            <div className="mt-6 space-y-4">
              <div className={`rounded-2xl p-4 text-xs leading-relaxed ${paneClass}`}>
                <div className="mb-1 font-bold">最终交付给用户的回答</div>
                <p className="opacity-90">{finished.result}</p>
              </div>

              <LiquidAlert
                severity={finished.score >= 85 ? 'success' : 'warning'}
                title="消融实验复盘"
              >
                {finished.lesson}
              </LiquidAlert>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
