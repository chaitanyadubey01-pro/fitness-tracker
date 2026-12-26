import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Info,
  PlayCircle,
  Plus,
  Repeat,
  Timer,
} from 'lucide-react';
import { GymExercise } from '../types/fitness';
import { getExerciseDemo, getMusclesForExercise } from '../data/workbookData';
import { ExerciseDemoPlayer } from './ExerciseDemoPlayer';
import { cn } from '../utilities/cn';

interface ExerciseCardProps {
  exercise: GymExercise;
  latestWeightKg?: number | null;
  weightUnit: 'kg' | 'lb';
  completed?: boolean;
  onToggleComplete?: () => void;
  onStartRest?: (seconds: number, label: string) => void;
  onQuickLog?: (exercise: GymExercise) => void;
  onInspectMuscle?: (muscleId: string) => void;
  onOpenDetail?: (exercise: GymExercise) => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  latestWeightKg = null,
  weightUnit,
  completed = false,
  onToggleComplete,
  onStartRest,
  onQuickLog,
  onInspectMuscle,
  onOpenDetail,
}) => {
  const [expanded, setExpanded] = useState(false);
  const muscleMap = getMusclesForExercise(exercise);
  const demo = getExerciseDemo(exercise.id);

  const displayWeight =
    latestWeightKg !== null
      ? `${(weightUnit === 'lb' ? latestWeightKg * 2.20462 : latestWeightKg).toFixed(
          weightUnit === 'lb' ? 1 : latestWeightKg % 1 === 0 ? 0 : 1
        )} ${weightUnit}`
      : 'Not logged';

  const catBadge =
    exercise.category === 'compound'
      ? 'border-[#2F80FF]/35 bg-[#2F80FF]/12 text-[#7CB5FF]'
      : exercise.category === 'core'
      ? 'border-[#10F5A0]/35 bg-[#10F5A0]/12 text-[#10F5A0]'
      : 'border-sky-400/30 bg-sky-400/10 text-sky-300';

  return (
    <div
      className={cn(
        'glass-panel-hover overflow-hidden rounded-2xl',
        completed && 'border-[#10F5A0]/35 bg-[#10F5A0]/[0.025]'
      )}
    >
      <div
        onClick={() => setExpanded((prev) => !prev)}
        className="flex cursor-pointer flex-col gap-4 p-4 transition-colors hover:bg-white/[0.015] md:flex-row md:items-center md:justify-between"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Completion checkbox + compact demo preview */}
          <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
            {onToggleComplete && (
              <button
                type="button"
                onClick={onToggleComplete}
                className="shrink-0 transition-transform hover:scale-110"
                title={completed ? 'Mark exercise incomplete' : 'Mark exercise completed'}
                aria-label={`Mark ${exercise.name} completed`}
              >
                {completed ? (
                  <CheckCircle2 className="h-5 w-5 text-[#10F5A0]" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-500 hover:text-slate-300" />
                )}
              </button>
            )}
            <ExerciseDemoPlayer
              demo={demo}
              exerciseName={exercise.name}
              compact
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#5DA3FF]">
                {String(exercise.order).padStart(2, '0')}
              </span>
              <h4
                className={cn(
                  'font-display text-sm font-bold sm:text-base',
                  completed ? 'text-slate-300 line-through' : 'text-white'
                )}
              >
                {exercise.name}
              </h4>
              <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider', catBadge)}>
                {exercise.category}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectMuscle?.(exercise.primaryMuscles[0]);
                }}
                className="font-medium text-slate-200 transition-colors hover:text-[#5DA3FF]"
                title="View in 3D Muscle Explorer"
              >
                {exercise.mainMuscle}
              </button>
              <span className="text-slate-600">•</span>
              <span className="font-mono text-slate-200">{exercise.setsReps}</span>
              <span className="text-slate-600">•</span>
              <span>Rest {exercise.rest}</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">Last: {displayWeight}</span>
            </div>

            {/* Compact secondary muscles preview */}
            {muscleMap.secondary.length > 0 && (
              <p className="mt-1 text-[11px] text-slate-500">
                Assist: {muscleMap.secondary.map((m) => m.name).join(', ')}
              </p>
            )}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2 md:justify-end"
          onClick={(e) => e.stopPropagation()}
        >
          {onOpenDetail && (
            <button
              type="button"
              onClick={() => onOpenDetail(exercise)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-2.5 py-1.5 text-xs font-semibold text-[#8EC2FF] transition-colors hover:bg-[#2F80FF]/22 hover:text-white"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              Watch Demo
            </button>
          )}
          {onStartRest && (
            <button
              type="button"
              onClick={() => onStartRest(exercise.restSeconds, `${exercise.name} Rest`)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#2F80FF]/40 hover:bg-[#2F80FF]/12 hover:text-white"
            >
              <Timer className="h-3.5 w-3.5 text-[#5DA3FF]" />
              {exercise.rest}
            </button>
          )}
          {onQuickLog && (
            <button
              type="button"
              onClick={() => onQuickLog(exercise)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#10F5A0]/30 bg-[#10F5A0]/10 px-2.5 py-1.5 text-xs font-semibold text-[#10F5A0] transition-colors hover:bg-[#10F5A0]/20"
            >
              <Plus className="h-3.5 w-3.5" />
              Log
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:text-white"
            aria-label={expanded ? 'Collapse details' : 'Expand form guide'}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/[0.07] bg-[#080D18]/65"
          >
            <div className="grid gap-3 p-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5DA3FF]">
                  <Info className="h-3.5 w-3.5" />
                  Instructions &amp; Form
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{exercise.instructions}</p>
              </div>

              <div className="rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Common Mistakes
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{exercise.commonMistakes}</p>
              </div>

              <div className="rounded-xl border border-[#10F5A0]/15 bg-[#10F5A0]/[0.04] p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#10F5A0]">
                  <Repeat className="h-3.5 w-3.5" />
                  Alternative
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{exercise.alternative}</p>
              </div>
            </div>

            {/* Dynamic Primary / Secondary Muscle Mapping */}
            <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
              {muscleMap.primary.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Primary:
                  </span>
                  {muscleMap.primary.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onInspectMuscle?.(m.id)}
                      className="rounded-md border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-2 py-0.5 text-[11px] font-medium text-[#8EC2FF] transition-colors hover:bg-[#2F80FF]/25 hover:text-white"
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}
              {muscleMap.secondary.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Secondary:
                  </span>
                  {muscleMap.secondary.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onInspectMuscle?.(m.id)}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300 transition-colors hover:border-[#10F5A0]/40 hover:text-white"
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
