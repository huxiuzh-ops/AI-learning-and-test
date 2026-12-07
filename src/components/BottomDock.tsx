import { DockItem, GlassDock } from '@liquefy-ui/react';
import {
  BookOpenCheck,
  Compass,
  FlaskConical,
  Github,
  GraduationCap,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { ActiveRoute } from './TopNav';

interface BottomDockProps {
  route: ActiveRoute;
  nextRecommendedLevelId: number;
  onGoHome: () => void;
  onSelectLevel: (levelId: number) => void;
  onGoAdvanced: () => void;
  onGoGuide: () => void;
}

export function BottomDock({
  route,
  nextRecommendedLevelId,
  onGoHome,
  onSelectLevel,
  onGoAdvanced,
  onGoGuide,
}: BottomDockProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
      <div className="pointer-events-auto">
        <GlassDock label="主导航栏" position="inline">
          <DockItem
            label="闯关地图"
            icon={<Compass className="h-5 w-5" />}
            active={route.page === 'home'}
            onClick={onGoHome}
          />
          <DockItem
            label={`第 ${
              route.page === 'level' ? route.levelId : nextRecommendedLevelId
            } 关`}
            icon={<FlaskConical className="h-5 w-5" />}
            active={route.page === 'level'}
            onClick={() =>
              onSelectLevel(
                route.page === 'level' ? route.levelId : nextRecommendedLevelId,
              )
            }
          />
          <DockItem
            label="进阶藏经阁"
            icon={<GraduationCap className="h-5 w-5" />}
            active={route.page === 'advanced'}
            onClick={onGoAdvanced}
          />
          <DockItem
            label="交作业指南"
            icon={<BookOpenCheck className="h-5 w-5" />}
            active={route.page === 'guide'}
            onClick={onGoGuide}
          />
          <DockItem
            label="作业墙"
            icon={<Github className="h-5 w-5" />}
            onClick={() =>
              window.open(SITE_CONFIG.issuesUrl, '_blank', 'noopener,noreferrer')
            }
          />
        </GlassDock>
      </div>
    </div>
  );
}
