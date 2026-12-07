import { useState } from 'react';
import { LiquefyProvider, LiquidToastProvider } from '@liquefy-ui/react';
import { MeshGradient } from '@liquefy-ui/lab';
import { AdvancedPathsView } from './components/AdvancedPathsView';
import { BottomDock } from './components/BottomDock';
import { GuideView } from './components/GuideView';
import { HomeView } from './components/HomeView';
import { LevelRunner } from './components/LevelRunner';
import { ShowcaseView } from './components/ShowcaseView';
import { TopNav, type ActiveRoute } from './components/TopNav';
import { getLevelById } from './data/curriculum';
import { useProgress } from './hooks/useProgress';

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
  const [route, setRoute] = useState<ActiveRoute>({ page: 'home' });
  const {
    progress,
    totalXp,
    maxTotalXp,
    clearedLevelsCount,
    nextRecommendedLevelId,
    getLevelProgress,
    toggleTheme,
    markSandboxTried,
    recordQuizResult,
    markHomeworkSubmitted,
    updateHomeworkDraft,
  } = useProgress();

  const isDark = progress.theme === 'dark';

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleGoHome = () => {
    setRoute({ page: 'home' });
    scrollTop();
  };

  const handleGoGuide = () => {
    setRoute({ page: 'guide' });
    scrollTop();
  };

  const handleGoAdvanced = () => {
    setRoute({ page: 'advanced' });
    scrollTop();
  };

  const handleGoShowcase = () => {
    setRoute({ page: 'showcase' });
    scrollTop();
  };

  const handleSelectLevel = (levelId: number) => {
    setRoute({ page: 'level', levelId });
    scrollTop();
  };

  const activeLevel =
    route.page === 'level' ? getLevelById(route.levelId) : null;

  return (
    <LiquefyProvider
      theme={progress.theme}
      tint={isDark ? '#38BDF8' : '#0284C7'}
      frost={14}
      refraction={0.76}
      wobbliness={0.5}
    >
      <LiquidToastProvider placement="bottom-right">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-300"
          style={{ backgroundColor: isDark ? '#06080C' : '#EEF6FF' }}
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

        <div
          className={`relative z-10 min-h-screen ${
            isDark ? 'text-slate-100' : 'text-slate-900'
          }`}
        >
          <TopNav
            route={route}
            onGoHome={handleGoHome}
            onGoAdvanced={handleGoAdvanced}
            onGoShowcase={handleGoShowcase}
            onSelectLevel={handleSelectLevel}
            nextRecommendedLevelId={nextRecommendedLevelId}
            theme={progress.theme}
            onToggleTheme={toggleTheme}
            totalXp={totalXp}
            maxTotalXp={maxTotalXp}
          />

          {route.page === 'home' && (
            <HomeView
              theme={progress.theme}
              totalXp={totalXp}
              maxTotalXp={maxTotalXp}
              clearedLevelsCount={clearedLevelsCount}
              nextRecommendedLevelId={nextRecommendedLevelId}
              getLevelProgress={getLevelProgress}
              onSelectLevel={handleSelectLevel}
              onGoShowcase={handleGoShowcase}
              onGoAdvanced={handleGoAdvanced}
              onGoGuide={handleGoGuide}
            />
          )}

          {route.page === 'level' && activeLevel && (
            <LevelRunner
              level={activeLevel}
              theme={progress.theme}
              levelProgress={getLevelProgress(activeLevel.id)}
              onGoHome={handleGoHome}
              onGoAdvanced={handleGoAdvanced}
              onSelectLevel={handleSelectLevel}
              onMarkSandboxTried={markSandboxTried}
              onRecordQuizResult={recordQuizResult}
              onMarkHomeworkSubmitted={markHomeworkSubmitted}
              onUpdateHomeworkDraft={updateHomeworkDraft}
            />
          )}

          {route.page === 'advanced' && (
            <AdvancedPathsView
              theme={progress.theme}
              onGoHome={handleGoHome}
              onSelectLevel={handleSelectLevel}
            />
          )}

          {route.page === 'showcase' && (
            <ShowcaseView
              theme={progress.theme}
              onGoHome={handleGoHome}
            />
          )}

          {route.page === 'guide' && (
            <GuideView
              theme={progress.theme}
              onGoHome={handleGoHome}
              onSelectLevel={handleSelectLevel}
            />
          )}

          <BottomDock
            route={route}
            nextRecommendedLevelId={nextRecommendedLevelId}
            onGoHome={handleGoHome}
            onSelectLevel={handleSelectLevel}
            onGoShowcase={handleGoShowcase}
            onGoAdvanced={handleGoAdvanced}
            onGoGuide={handleGoGuide}
          />
        </div>
      </LiquidToastProvider>
    </LiquefyProvider>
  );
}

export default App;
