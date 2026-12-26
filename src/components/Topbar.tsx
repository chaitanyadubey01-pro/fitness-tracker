import React from 'react';
import { Calendar, Flame, Menu, Timer } from 'lucide-react';
import { NavPageId } from '../types/fitness';
import { getWeekPlan } from '../data/workbookData';
import { NAV_ITEMS } from './Sidebar';
import { formatReadableDate } from '../utilities/dateUtils';

interface TopbarProps {
  activePage: NavPageId;
  onOpenMobileMenu: () => void;
  onOpenTimer: () => void;
  currentWeek: number;
  streakDays: number;
  isDemoDataActive: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({
  activePage,
  onOpenMobileMenu,
  onOpenTimer,
  currentWeek,
  streakDays,
  isDemoDataActive,
}) => {
  const currentNav = NAV_ITEMS.find((n) => n.id === activePage);
  const weekPlan = getWeekPlan(currentWeek);
  const phaseLabel = weekPlan.isDeload ? `${weekPlan.phaseName} · Deload` : weekPlan.phaseName;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#070B14]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-base font-bold tracking-tight text-white sm:text-lg">
            {currentNav?.label ?? 'Dashboard'}
          </h1>
          <div className="hidden items-center gap-2 text-[11px] text-slate-400 sm:flex">
            <Calendar className="h-3 w-3 text-[#5DA3FF]" />
            <span>{formatReadableDate()}</span>
            {isDemoDataActive && (
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                Sample preview logs active
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 md:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2F80FF]" />
          <span>
            Week {currentWeek} · {phaseLabel}
          </span>
        </div>

        <div className="hidden items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 sm:flex">
          <Flame className="h-3.5 w-3.5 text-[#10F5A0]" />
          <span>{streakDays}d streak</span>
        </div>

        <button
          onClick={onOpenTimer}
          className="inline-flex items-center gap-2 rounded-xl border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-3 py-2 text-xs font-semibold text-[#7CB5FF] transition-all hover:bg-[#2F80FF]/20 hover:text-white"
        >
          <Timer className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Workout Timer</span>
        </button>
      </div>
    </header>
  );
};
