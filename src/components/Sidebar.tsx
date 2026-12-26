import React from 'react';
import {
  Activity,
  BarChart3,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dumbbell,
  Footprints,
  HeartPulse,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { NavPageId } from '../types/fitness';
import { getWeekPlan } from '../data/workbookData';
import { cn } from '../utilities/cn';

export interface NavItem {
  id: NavPageId;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  group: 'core' | 'training' | 'insights';
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard, group: 'core' },
  { id: 'weekly-planner', label: 'Weekly Planner', shortLabel: 'Planner', icon: CalendarDays, group: 'core' },
  { id: 'daily-tracker', label: 'Daily Workout Tracker', shortLabel: 'Checklist', icon: CheckSquare, group: 'core' },
  { id: 'gym-workouts', label: 'Gym Workouts', shortLabel: 'Gym', icon: Dumbbell, group: 'training' },
  { id: 'outdoor-cardio', label: 'Outdoor Cardio', shortLabel: 'Cardio', icon: Footprints, group: 'training' },
  { id: 'muscle-explorer', label: '3D Muscle Explorer', shortLabel: '3D Body', icon: Compass, group: 'training' },
  { id: 'warmup-recovery', label: 'Warm-up & Recovery', shortLabel: 'Recovery', icon: HeartPulse, group: 'training' },
  { id: 'progress-analytics', label: 'Progress Analytics', shortLabel: 'Analytics', icon: BarChart3, group: 'insights' },
  { id: 'program-12-week', label: '12-Week Program', shortLabel: '12-Week', icon: Activity, group: 'insights' },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings, group: 'insights' },
];

interface SidebarProps {
  activePage: NavPageId;
  onSelectPage: (page: NavPageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  currentWeek: number;
  consistencyPct: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  currentWeek,
  consistencyPct,
}) => {
  const weekPlan = getWeekPlan(currentWeek);

  const handleSelect = (page: NavPageId) => {
    onSelectPage(page);
    onCloseMobile();
  };

  const renderGroup = (group: NavItem['group'], title: string) => {
    const items = NAV_ITEMS.filter((i) => i.group === group);
    return (
      <div className="space-y-1">
        {!collapsed && (
          <p className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {title}
          </p>
        )}
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              title={collapsed ? item.label : undefined}
              className={cn(
                'group relative flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-gradient-to-r from-[#2F80FF]/20 to-[#2F80FF]/5 text-white shadow-[inset_0_0_0_1px_rgba(47,128,255,0.35)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100',
                collapsed && 'justify-center px-0'
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#2F80FF] shadow-[0_0_10px_#2F80FF]" />
              )}
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0 transition-colors',
                  isActive ? 'text-[#5DA3FF]' : 'text-slate-400 group-hover:text-slate-200'
                )}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </div>
    );
  };

  const sidebarBody = (
    <div className="flex h-full flex-col border-r border-white/[0.08] bg-[#080E1B]/95 backdrop-blur-xl">
      {/* Brand header */}
      <div className={cn('flex h-16 items-center justify-between border-b border-white/[0.07] px-4', collapsed && 'justify-center px-2')}>
        <button
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2F80FF] to-[#10F5A0] text-[#050A14] shadow-[0_0_18px_rgba(47,128,255,0.35)]">
            <Activity className="h-5 w-5 stroke-[2.5]" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-display text-sm font-bold tracking-wider text-white">
                FITNESS TRACKER
              </div>
              <div className="text-[10px] font-medium uppercase tracking-widest text-[#5DA3FF]">
                Hybrid 12-Week
              </div>
            </div>
          )}
        </button>

        <button
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {renderGroup('core', 'Overview')}
        {renderGroup('training', 'Training')}
        {renderGroup('insights', 'Progress')}
      </nav>

      {/* Bottom status widget */}
      <div className="border-t border-white/[0.07] p-3">
        {!collapsed ? (
          <div className="rounded-xl border border-white/[0.08] bg-[#0F172A]/70 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Week {currentWeek} / 12</span>
              <span className="font-mono text-[11px] font-semibold text-[#10F5A0]">
                {consistencyPct}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2F80FF] to-[#10F5A0] transition-all duration-500"
                style={{ width: `${consistencyPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              {weekPlan.phaseName} Phase{weekPlan.isDeload ? ' · Deload' : ''}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0F172A]/70 py-2">
            <span className="font-mono text-[10px] font-bold text-[#5DA3FF]">W{currentWeek}</span>
            <span className="font-mono text-[10px] text-[#10F5A0]">{consistencyPct}%</span>
          </div>
        )}

        <button
          onClick={onToggleCollapse}
          className="mt-2 hidden w-full items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white lg:flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden transition-all duration-200 lg:block',
          collapsed ? 'w-[76px]' : 'w-[252px]'
        )}
      >
        {sidebarBody}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative h-full w-[268px] max-w-[85vw]">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
};
