import {
  LiquidButton,
  LiquidChip,
  LiquidIconButton,
  LiquidSurface,
} from '@liquefy-ui/react';
import { Github, GraduationCap, Moon, Sparkles, Sun, Trophy, Tv } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { AppTheme } from '../hooks/useProgress';

export type ActiveRoute =
  | { page: 'home' }
  | { page: 'guide' }
  | { page: 'advanced' }
  | { page: 'showcase' }
  | { page: 'level'; levelId: number };

interface TopNavProps {
  route: ActiveRoute;
  onGoHome: () => void;
  onGoAdvanced: () => void;
  onGoShowcase: () => void;
  onSelectLevel: (levelId: number) => void;
  nextRecommendedLevelId: number;
  theme: AppTheme;
  onToggleTheme: () => void;
  totalXp: number;
  maxTotalXp: number;
}

export function TopNav({
  route,
  onGoHome,
  onGoAdvanced,
  onGoShowcase,
  onSelectLevel,
  nextRecommendedLevelId,
  theme,
  onToggleTheme,
  totalXp,
  maxTotalXp,
}: TopNavProps) {
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-4 z-30 mx-auto w-full max-w-6xl px-4 sm:px-6">
      <LiquidSurface
        interactive={false}
        radius={24}
        veil={isDark ? 0.84 : 0.72}
        className="glass-static flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5"
      >
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
            style={{
              background: 'linear-gradient(135deg, #0EA5E9 0%, #3B82F6 100%)',
            }}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold tracking-tight sm:text-base">
            {SITE_CONFIG.name}
          </span>
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <LiquidChip
            size="sm"
            variant="tinted"
            tint={totalXp >= maxTotalXp ? '#10B981' : '#0284C7'}
            icon={<Trophy className="h-3.5 w-3.5" />}
          >
            总进度 {totalXp} / {maxTotalXp}
          </LiquidChip>

          {route.page !== 'showcase' && (
            <LiquidButton
              size="sm"
              tint="#10B981"
              iconBefore={<Tv className="h-3.5 w-3.5" />}
              onClick={onGoShowcase}
              className="hidden lg:inline-flex"
            >
              作品展厅
            </LiquidButton>
          )}

          {route.page !== 'advanced' && (
            <LiquidButton
              size="sm"
              tint="#7C3AED"
              iconBefore={<GraduationCap className="h-3.5 w-3.5" />}
              onClick={onGoAdvanced}
              className="hidden md:inline-flex"
            >
              进阶藏经阁
            </LiquidButton>
          )}

          {route.page !== 'level' && (
            <LiquidButton
              size="sm"
              tint="#0284C7"
              onClick={() => onSelectLevel(nextRecommendedLevelId)}
              className="hidden sm:inline-flex"
            >
              进入第 {nextRecommendedLevelId} 关
            </LiquidButton>
          )}

          <LiquidIconButton
            size="sm"
            shape="circle"
            label={isDark ? '切换到清透浅色模式' : '切换到黑曜石暗色模式'}
            onClick={onToggleTheme}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </LiquidIconButton>

          <a
            href={SITE_CONFIG.repoUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="打开 GitHub 仓库"
            className="inline-flex"
          >
            <LiquidIconButton size="sm" shape="circle" label="打开 GitHub 仓库">
              <Github className="h-4 w-4" />
            </LiquidIconButton>
          </a>
        </div>
      </LiquidSurface>
    </header>
  );
}
