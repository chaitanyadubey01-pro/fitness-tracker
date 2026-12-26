import React from 'react';
import { CheckCircle2, Circle, Clock, Dumbbell, Footprints } from 'lucide-react';
import { DayOfWeek } from '../types/fitness';
import { WEEKLY_CALENDAR } from '../data/workbookData';
import { cn } from '../utilities/cn';

interface WeeklyCalendarProps {
  completedDays: Set<DayOfWeek>;
  selectedDay?: DayOfWeek;
  todayDay: DayOfWeek;
  onSelectDay?: (day: DayOfWeek) => void;
  onToggleComplete?: (day: DayOfWeek) => void;
  compact?: boolean;
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  completedDays,
  selectedDay,
  todayDay,
  onSelectDay,
  onToggleComplete,
  compact = false,
}) => {
  return (
    <div
      className={cn(
        'grid gap-3',
        compact
          ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      )}
    >
      {WEEKLY_CALENDAR.map((item) => {
        const isDone = completedDays.has(item.day);
        const isToday = item.day === todayDay;
        const isSelected = selectedDay === item.day;
        const isCardio = item.category === 'cardio';

        return (
          <div
            key={item.day}
            onClick={() => onSelectDay?.(item.day)}
            className={cn(
              'group relative overflow-hidden rounded-2xl border p-4 transition-all duration-200',
              onSelectDay && 'cursor-pointer',
              isDone
                ? 'border-[#10F5A0]/35 bg-[#10F5A0]/[0.05]'
                : isSelected || isToday
                ? 'border-[#2F80FF]/55 bg-[#2F80FF]/[0.08] shadow-[0_0_20px_-8px_rgba(47,128,255,0.4)]'
                : 'border-white/[0.08] bg-[#0F172A]/60 hover:border-white/20 hover:bg-[#131D34]/75'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold text-white">
                  {compact ? item.dayShort : item.day}
                </span>
                {isToday && (
                  <span className="rounded-full bg-[#2F80FF]/25 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#7CB5FF]">
                    Today
                  </span>
                )}
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleComplete?.(item.day);
                }}
                className="text-slate-400 transition-colors hover:text-[#10F5A0]"
                title={isDone ? 'Mark incomplete' : 'Mark complete'}
              >
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-[#10F5A0]" />
                ) : (
                  <Circle className="h-5 w-5" />
                )}
              </button>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              {isCardio ? (
                <Footprints className="h-3.5 w-3.5 text-sky-400" />
              ) : (
                <Dumbbell className="h-3.5 w-3.5 text-[#5DA3FF]" />
              )}
              <span
                className={cn(
                  'text-[11px] font-semibold uppercase tracking-wide',
                  isCardio ? 'text-sky-300' : 'text-[#7CB5FF]'
                )}
              >
                {compact ? (isCardio ? 'Cardio' : `Gym ${item.gymRoutineId}`) : item.sessionType}
              </span>
            </div>

            <p className={cn('mt-1.5 font-medium text-white', compact ? 'text-xs line-clamp-2' : 'text-sm')}>
              {item.focus}
            </p>

            {!compact && (
              <>
                <p className="mt-1 text-xs text-slate-400">{item.notes}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-0.5">
                    <Clock className="h-3 w-3 text-[#5DA3FF]" />
                    {item.duration}
                  </span>
                  <span className="rounded-md bg-white/[0.05] px-2 py-0.5">
                    {item.intensity}
                  </span>
                </div>
              </>
            )}

            {compact && (
              <p className="mt-2 text-[10px] text-slate-400">{item.duration}</p>
            )}
          </div>
        );
      })}
    </div>
  );
};
