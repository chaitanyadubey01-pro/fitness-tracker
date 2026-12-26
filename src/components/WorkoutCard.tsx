import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, Dumbbell, Footprints, Zap } from 'lucide-react';
import { SessionCategory } from '../types/fitness';
import { cn } from '../utilities/cn';

interface WorkoutCardProps {
  title: string;
  subtitle: string;
  dayLabel: string;
  category: SessionCategory;
  duration: string;
  intensity: string;
  notes?: string;
  targetBadge?: string;
  completed?: boolean;
  onToggleComplete?: () => void;
  onOpen?: () => void;
  actionLabel?: string;
  className?: string;
}

export const WorkoutCard: React.FC<WorkoutCardProps> = ({
  title,
  subtitle,
  dayLabel,
  category,
  duration,
  intensity,
  notes,
  targetBadge,
  completed = false,
  onToggleComplete,
  onOpen,
  actionLabel = 'Open Workout',
  className,
}) => {
  const isCardio = category === 'cardio';

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={cn(
        'glass-panel-hover relative overflow-hidden rounded-2xl p-5',
        completed && 'border-[#10F5A0]/35',
        className
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl',
          completed
            ? 'bg-[#10F5A0]/12'
            : isCardio
            ? 'bg-sky-400/12'
            : 'bg-[#2F80FF]/14'
        )}
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
              isCardio
                ? 'border-sky-400/30 bg-sky-400/10 text-sky-300'
                : 'border-[#2F80FF]/35 bg-[#2F80FF]/12 text-[#7CB5FF]'
            )}
          >
            {isCardio ? <Footprints className="h-3 w-3" /> : <Dumbbell className="h-3 w-3" />}
            {dayLabel}
          </span>
          {targetBadge && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
              {targetBadge}
            </span>
          )}
        </div>

        {completed && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#10F5A0]/35 bg-[#10F5A0]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#10F5A0]">
            <CheckCircle2 className="h-3 w-3" />
            Completed
          </span>
        )}
      </div>

      <div className="relative mt-3.5">
        <h3 className="font-display text-lg font-bold tracking-tight text-white">{title}</h3>
        <p className="mt-0.5 text-sm text-slate-300">{subtitle}</p>
        {notes && <p className="mt-1.5 text-xs text-slate-400">{notes}</p>}
      </div>

      <div className="relative mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1">
          <Clock className="h-3.5 w-3.5 text-[#5DA3FF]" />
          <span>{duration}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1">
          <Zap className="h-3.5 w-3.5 text-[#10F5A0]" />
          <span>{intensity}</span>
        </div>
      </div>

      {(onToggleComplete || onOpen) && (
        <div className="relative mt-5 flex flex-wrap items-center gap-2.5">
          {onOpen && (
            <button onClick={onOpen} className="btn-primary flex-1 sm:flex-initial">
              {actionLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {onToggleComplete && (
            <button
              onClick={onToggleComplete}
              className={completed ? 'btn-success flex-1 sm:flex-initial' : 'btn-secondary flex-1 sm:flex-initial'}
            >
              <CheckCircle2 className="h-4 w-4" />
              {completed ? 'Completed' : 'Mark Complete'}
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
};
