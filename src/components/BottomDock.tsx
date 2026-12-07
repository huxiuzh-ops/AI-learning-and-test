import { DockItem, GlassDock } from '@liquefy-ui/react';
import { BookOpenCheck, Compass, FlaskConical, Github } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { ActiveRoute } from './TopNav';

interface BottomDockProps {
  route: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
}

export function BottomDock({ route, onNavigate }: BottomDockProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
      <div className="pointer-events-auto">
        <GlassDock label="主导航栏" position="inline">
          <DockItem
            label="闯关地图"
            icon={<Compass className="h-5 w-5" />}
            active={route === 'home'}
            onClick={() => onNavigate('home')}
          />
          <DockItem
            label="第 1 关实战"
            icon={<FlaskConical className="h-5 w-5" />}
            active={route === 'level1'}
            onClick={() => onNavigate('level1')}
          />
          <DockItem
            label="交付与评审"
            icon={<BookOpenCheck className="h-5 w-5" />}
            active={route === 'guide'}
            onClick={() => onNavigate('guide')}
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
