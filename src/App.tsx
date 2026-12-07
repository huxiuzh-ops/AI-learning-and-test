import { useState } from 'react';
import { LiquefyProvider, LiquidToastProvider } from '@liquefy-ui/react';
import { MeshGradient } from '@liquefy-ui/lab';
import { BottomDock } from './components/BottomDock';
import { GuideView } from './components/GuideView';
import { HomeView } from './components/HomeView';
import { Level1View } from './components/Level1View';
import { TopNav, type ActiveRoute } from './components/TopNav';
import { useProgress } from './hooks/useProgress';

// 默认清透日光液态色板：苹果晴空蓝 + 冰川白 + 柔和晨曦，晶莹通透不刺眼
const LIGHT_MESH_COLORS = [
  '#DFF1FF',
  '#F5F9FF',
  '#E4ECFF',
  '#E8F7F5',
  '#FFFFFF',
  '#FDEEE6',
  '#E3F0FF',
  '#F1F6FF',
  '#E8F3FF',
] as const;

// 重做的极简深空黑曜石色板：彻底去掉杂乱紫红极光，克制、纯粹、耐看
const DARK_MESH_COLORS = [
  '#06080C',
  '#0C111B',
  '#0A1520',
  '#080C12',
  '#111827',
  '#0B141E',
  '#05070B',
  '#0D1522',
  '#070A10',
] as const;

export function App() {
  const [route, setRoute] = useState<ActiveRoute>('home');
  const {
    progress,
    toggleTheme,
    markSandboxTried,
    recordQuizResult,
    markHomeworkSubmitted,
    updateHomeworkDraft,
  } = useProgress();

  const isDark = progress.theme === 'dark';

  const handleNavigate = (next: ActiveRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LiquefyProvider
      theme={progress.theme}
      tint={isDark ? '#38BDF8' : '#0284C7'}
      frost={14}
      refraction={0.76}
      wobbliness={0.5}
    >
      <LiquidToastProvider placement="bottom-right">
        {/* 全屏流动光影底布 */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <MeshGradient
            key={progress.theme}
            colors={isDark ? DARK_MESH_COLORS : LIGHT_MESH_COLORS}
            columns={3}
            rows={3}
            speed={0.38}
            wander={0.28}
            className="h-full w-full"
          />
        </div>

        {/* 前景交互内容层 */}
        <div
          className={`relative z-10 min-h-screen ${
            isDark ? 'text-slate-100' : 'text-slate-900'
          }`}
        >
          <TopNav
            route={route}
            onNavigate={handleNavigate}
            theme={progress.theme}
            onToggleTheme={toggleTheme}
            xp={progress.xp}
          />

          {route === 'home' && (
            <HomeView progress={progress} onNavigate={handleNavigate} />
          )}

          {route === 'level1' && (
            <Level1View
              progress={progress}
              onNavigate={handleNavigate}
              onMarkSandboxTried={markSandboxTried}
              onRecordQuizResult={recordQuizResult}
              onMarkHomeworkSubmitted={markHomeworkSubmitted}
              onUpdateHomeworkDraft={updateHomeworkDraft}
            />
          )}

          {route === 'guide' && (
            <GuideView theme={progress.theme} onNavigate={handleNavigate} />
          )}

          <BottomDock route={route} onNavigate={handleNavigate} />
        </div>
      </LiquidToastProvider>
    </LiquefyProvider>
  );
}

export default App;
