import { useState } from 'react';
import {
  GlassCard,
  LiquidAlert,
  LiquidButton,
  LiquidChip,
} from '@liquefy-ui/react';
import { ChangeEffect, LiquidLevel } from '@liquefy-ui/lab';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import type { AppTheme } from '../../hooks/useProgress';

interface ApiWiringGameProps {
  theme: AppTheme;
  onComplete: () => void;
}

interface ApiBugCase {
  id: number;
  code: string;
  title: string;
  symptom: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  errorLog: string;
  options: {
    id: string;
    label: string;
    fixedField: 'baseUrl' | 'apiKey' | 'model' | 'fallback';
    newValue: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  successReply: string;
  takeaway: string;
}

const API_CASES: ApiBugCase[] = [
  {
    id: 1,
    code: 'HTTP 401',
    title: '故障 1 / 4 · 门禁卡无效（Unauthorized）',
    symptom: '刚配好本地客户端准备发第一句话，接口直接甩出一串红字 401！',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    apiKey: 'YOUR_API_KEY_HERE',
    model: 'gemini-2.5-flash',
    errorLog: 'HTTP 401 Unauthorized: API key not valid. Please pass a valid API key.',
    options: [
      {
        id: 'a',
        label: '把 Base URL 改成百度首页地址',
        fixedField: 'baseUrl',
        newValue: 'https://www.baidu.com',
        isCorrect: false,
        feedback: '401 不是网址错了，是“门禁卡（API Key）”没填对！换网址反而会变 404。',
      },
      {
        id: 'b',
        label: '去 Google AI Studio 领真实密钥，替换占位符并加密保存',
        fixedField: 'apiKey',
        newValue: 'AIzaSyD9•••••••••7kQ（已安全加密）',
        isCorrect: true,
        feedback: '精准排雷！401 永远先查 API Key 是否填成了示例占位符、多复制了空格或已过期。',
      },
      {
        id: 'c',
        label: '把模型名改成中文“谷歌免费大模型”',
        fixedField: 'model',
        newValue: '谷歌免费大模型',
        isCorrect: false,
        feedback: '模型名原本就是对的，且接口只认官方英文代号，不认中文昵称哦！',
      },
    ],
    successReply: 'HTTP 200 OK · 门禁验证通过！Gemini 2.5 Flash 已返回：“你好！你的第一个免费 API 已成功连通。”',
    takeaway: '记住：看到 401 = 检查 API Key 有没有填错、多空格，且绝不写死在公开代码里。',
  },
  {
    id: 2,
    code: 'HTTP 404',
    title: '故障 2 / 4 · 快递送错门牌号（Not Found）',
    symptom: '密钥确认无误，但一点发送就提示 404 找不到路径！',
    baseUrl: 'https://aistudio.google.com/',
    apiKey: 'AIzaSyD9•••••••••7kQ',
    model: 'gemini-2.5-flash',
    errorLog: 'HTTP 404 Not Found: POST https://aistudio.google.com/chat/completions 不存在',
    options: [
      {
        id: 'a',
        label: '把 Base URL 改成官方 OpenAI 兼容端点 .../v1beta/openai',
        fixedField: 'baseUrl',
        newValue: 'https://generativelanguage.googleapis.com/v1beta/openai',
        isCorrect: true,
        feedback: '一针见血！aistudio.google.com 是给你点鼠标领 Key 的网页后台，真正收发消息的入口是 generativelanguage.googleapis.com/v1beta/openai！',
      },
      {
        id: 'b',
        label: '重新申请 5 个新的 API Key 轮流试',
        fixedField: 'apiKey',
        newValue: 'AIzaSyNew•••••••••9xM',
        isCorrect: false,
        feedback: '换 100 张门禁卡，只要寄错收发室地址（404），照样进不去大门！',
      },
      {
        id: 'c',
        label: '重启电脑再试一次',
        fixedField: 'model',
        newValue: 'gemini-2.5-flash',
        isCorrect: false,
        feedback: '地址拼错了重启电脑不会自动变对哦，看看报错里的 URL 路径！',
      },
    ],
    successReply: 'HTTP 200 OK · 精准送达官方兼容入口！响应耗时 0.8s。',
    takeaway: '记住：看到 404 = 99% 是 Base URL 填成了官网首页，或漏写了结尾的 /v1 / /v1beta/openai。',
  },
  {
    id: 3,
    code: 'HTTP 400',
    title: '故障 3 / 4 · 点错专家名字（Model Not Found）',
    symptom: '地址和钥匙都对了，但服务器回复 400 说“不认识你要找的模型”。',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    apiKey: 'AIzaSyD9•••••••••7kQ',
    model: 'Gemini 2.5 免费快速版',
    errorLog: 'HTTP 400 Bad Request: models/Gemini 2.5 免费快速版 is not found for API version.',
    options: [
      {
        id: 'a',
        label: '把 Model 改成精确官方代号：gemini-2.5-flash',
        fixedField: 'model',
        newValue: 'gemini-2.5-flash',
        isCorrect: true,
        feedback: '满分！模型名就像工号，必须从官方文档原样复制（区分大小写和连字符）。',
      },
      {
        id: 'b',
        label: '把 Base URL 删空不填',
        fixedField: 'baseUrl',
        newValue: '（留空）',
        isCorrect: false,
        feedback: 'Base URL 留空会导致客户端默认发往 OpenAI 官方，用谷歌密钥会立刻报 401！',
      },
      {
        id: 'c',
        label: '在提示词里加一句“请你快点运行”',
        fixedField: 'model',
        newValue: 'Gemini 2.5 免费快速版',
        isCorrect: false,
        feedback: '请求还没送到模型面前就被网关拦下了，必须先改对 Model 字段。',
      },
    ],
    successReply: 'HTTP 200 OK · 成功呼叫专家 gemini-2.5-flash，回答流畅返回！',
    takeaway: '记住：看到 400 Model not found = 去平台文档精确复制 Model ID（如 gemini-2.5-flash / deepseek-chat）。',
  },
  {
    id: 4,
    code: 'HTTP 429',
    title: '故障 4 / 4 · 免费通道排长队（Too Many Requests）',
    symptom: '30 个同学同时交作业，免费层每分钟频率撞墙，返回 429 限流！',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    apiKey: 'AIzaSyD9•••••••••7kQ',
    model: 'gemini-2.5-flash（当前拥堵）',
    errorLog: 'HTTP 429 Too Many Requests: Resource exhausted (free tier RPM limit reached).',
    options: [
      {
        id: 'a',
        label: '删掉整个项目放弃 AI 助教',
        fixedField: 'fallback',
        newValue: '已关闭服务',
        isCorrect: false,
        feedback: '429 只是免费通道暂时限流，根本不用放弃，加个“备用通道”就能优雅扛住！',
      },
      {
        id: 'b',
        label: '开启「自动降级到 gemini-2.5-flash-lite + 错峰重试」护栏',
        fixedField: 'fallback',
        newValue: 'gemini-2.5-flash → 拥堵时自动切 gemini-2.5-flash-lite',
        isCorrect: true,
        feedback: '资深工程师思维！主模型限流时自动切轻量备用模型，这也是本网站 GitHub Actions AI 助教正在用的真实架构！',
      },
      {
        id: 'c',
        label: '写一个死循环每秒狂发 100 次硬撞',
        fixedField: 'fallback',
        newValue: '每秒狂发 100 次',
        isCorrect: false,
        feedback: '千万别硬撞！高频死循环不仅拿不到结果，还可能触发账号风控封禁！',
      },
    ],
    successReply: 'HTTP 200 OK · 已自动无缝切换至备用通道 gemini-2.5-flash-lite，全部作业零失败批改完成！',
    takeaway: '恭喜通关全部 4 关排障！你已经彻底掌握 Base URL + API Key + Model 与常见报错排查。',
  },
];

export function ApiWiringGame({ theme, onComplete }: ApiWiringGameProps) {
  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [lastAttempt, setLastAttempt] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [pulseTick, setPulseTick] = useState<number>(0);

  const isDark = theme === 'dark';
  const paneClass = isDark ? 'readable-pane-dark' : 'readable-pane-light';
  const currentCase = API_CASES[caseIdx];
  const isCurrentSolved = solvedIds.includes(currentCase.id);
  const allSolved = solvedIds.length === API_CASES.length;
  const scorePercent = Math.round((solvedIds.length / API_CASES.length) * 100);

  const selectedOption = currentCase.options.find((o) => o.id === selectedOptId);

  const displayedBaseUrl =
    isCurrentSolved && selectedOption?.fixedField === 'baseUrl'
      ? selectedOption.newValue
      : currentCase.baseUrl;
  const displayedApiKey =
    isCurrentSolved && selectedOption?.fixedField === 'apiKey'
      ? selectedOption.newValue
      : currentCase.apiKey;
  const displayedModel =
    isCurrentSolved &&
    (selectedOption?.fixedField === 'model' ||
      selectedOption?.fixedField === 'fallback')
      ? selectedOption.newValue
      : currentCase.model;

  const handleLaunchTest = () => {
    if (!selectedOption) {
      setLastAttempt({
        ok: false,
        message: '请先在左侧选中 1 个修复方案，再点「发射测试请求」！',
      });
      return;
    }

    setPulseTick((n) => n + 1);

    if (selectedOption.isCorrect) {
      const nextSolved = solvedIds.includes(currentCase.id)
        ? solvedIds
        : [...solvedIds, currentCase.id];
      setSolvedIds(nextSolved);
      setLastAttempt({
        ok: true,
        message: selectedOption.feedback,
      });
      if (nextSolved.length >= 2) {
        onComplete();
      }
    } else {
      setLastAttempt({
        ok: false,
        message: selectedOption.feedback,
      });
    }
  };

  const handleNextCase = () => {
    if (caseIdx < API_CASES.length - 1) {
      setCaseIdx(caseIdx + 1);
      setSelectedOptId(null);
      setLastAttempt(null);
    }
  };

  const handleRestart = () => {
    setCaseIdx(0);
    setSelectedOptId(null);
    setSolvedIds([]);
    setLastAttempt(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左栏：故障诊断与选择修复 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        className="glass-static lg:col-span-6 flex flex-col justify-between space-y-5 p-5 sm:p-6"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LiquidChip
              size="sm"
              variant="tinted"
              tint={isCurrentSolved ? '#10B981' : '#E11D48'}
              icon={
                isCurrentSolved ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" />
                )
              }
            >
              {isCurrentSolved ? 'HTTP 200 已修通' : `${currentCase.code} 报警中`}
            </LiquidChip>

            <div className="flex items-center gap-1.5">
              {API_CASES.map((c, i) => {
                const done = solvedIds.includes(c.id);
                const active = i === caseIdx;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCaseIdx(i);
                      setSelectedOptId(null);
                      setLastAttempt(null);
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-bold transition ${
                      done
                        ? 'bg-emerald-500 text-white'
                        : active
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-500/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {c.code.replace('HTTP ', '')}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold">{currentCase.title}</h3>
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              {currentCase.symptom}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold opacity-75">
              <Wrench className="h-3.5 w-3.5 text-sky-500" />
              请选择修复动作，再点击下方测试：
            </div>

            {currentCase.options.map((opt) => {
              const isSelected = selectedOptId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedOptId(opt.id)}
                  className={`w-full cursor-pointer rounded-2xl p-3.5 text-left text-xs font-medium leading-relaxed transition-all ${
                    isSelected
                      ? 'bg-sky-500/15 ring-2 ring-sky-500 font-semibold'
                      : `${paneClass} hover:opacity-95`
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <LiquidButton
            size="sm"
            iconBefore={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={handleRestart}
          >
            重玩全部
          </LiquidButton>

          <div className="flex items-center gap-2.5">
            <LiquidButton
              size="md"
              tint="#0284C7"
              iconBefore={<Play className="h-3.5 w-3.5" />}
              onClick={handleLaunchTest}
            >
              发射测试请求
            </LiquidButton>

            {isCurrentSolved && caseIdx < API_CASES.length - 1 && (
              <LiquidButton
                size="md"
                tint="#10B981"
                onClick={handleNextCase}
              >
                下一故障 →
              </LiquidButton>
            )}
          </div>
        </div>
      </GlassCard>

      {/* 右栏：实时线路面板 + HTTP 控制台反馈 */}
      <GlassCard
        interactive={false}
        radius={28}
        veil={isDark ? 0.8 : 0.72}
        className="glass-static lg:col-span-6 flex flex-col justify-between p-5 sm:p-6"
      >
        <div>
          <div className="flex items-center gap-5">
            <ChangeEffect
              effect={lastAttempt?.ok ? 'spray' : 'shake'}
              trigger={pulseTick}
              tint={isCurrentSolved ? '#10B981' : '#E11D48'}
            >
              <LiquidLevel
                label="排障进度"
                value={Math.max(15, scorePercent)}
                max={100}
                shape="circle"
                size={96}
                tilt
                tint={allSolved ? '#10B981' : '#0284C7'}
              >
                <span className="text-sm font-extrabold tabular-nums">
                  {solvedIds.length} / {API_CASES.length}
                </span>
              </LiquidLevel>
            </ChangeEffect>

            <div className="space-y-1">
              <div className="text-base font-bold">
                {allSolved ? '🎉 全部 4 类 API 故障通关！' : '实时 API 接线检测仪'}
              </div>
              <p className="text-xs leading-relaxed opacity-75">
                {allSolved
                  ? '你已经彻底掌握 Base URL、API Key、Model 与限流降级排障，已解锁本关实验进度！'
                  : '选好修复操作后点击「发射测试请求」，观察下方三个核心参数与接口返回状态。'}
              </p>
            </div>
          </div>

          {/* 当前 3 件套配置可视化 */}
          <div className={`mt-5 rounded-2xl p-4 space-y-2.5 text-xs ${paneClass}`}>
            <div className="font-bold opacity-70">当前发送的 API 三件套配置</div>
            <div className="space-y-1.5 font-mono">
              <div className="break-all">
                <span className="font-semibold text-sky-600 dark:text-sky-400">
                  Base URL:{' '}
                </span>
                <span>{displayedBaseUrl}</span>
              </div>
              <div className="break-all">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  API Key:{' '}
                </span>
                <span>{displayedApiKey}</span>
              </div>
              <div className="break-all">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Model:{' '}
                </span>
                <span>{displayedModel}</span>
              </div>
            </div>
          </div>

          {/* 模拟返回状态栏 */}
          <div
            key={`${currentCase.id}-${pulseTick}`}
            className={`mt-5 rounded-2xl border p-4 text-xs leading-relaxed ${
              isCurrentSolved
                ? 'border-emerald-500/30 bg-emerald-500/10'
                : 'border-rose-500/30 bg-rose-500/10'
            } ${pulseTick > 0 ? 'result-focus-flash' : ''}`}
          >
            <div className="mb-1.5 flex items-center gap-1.5 font-bold">
              {isCurrentSolved ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">
                    接口响应成功
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-rose-500" />
                  <span className="text-rose-500">当前报错日志</span>
                </>
              )}
            </div>
            <p className="font-mono break-all opacity-90">
              {isCurrentSolved ? currentCase.successReply : currentCase.errorLog}
            </p>
          </div>

          {/* 排障结论 */}
          {lastAttempt && (
            <div className="mt-5">
              <LiquidAlert
                severity={lastAttempt.ok ? 'success' : 'warning'}
                title={lastAttempt.ok ? '排障成功' : '再试一下'}
              >
                {lastAttempt.message}
              </LiquidAlert>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
