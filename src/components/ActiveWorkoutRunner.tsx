import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Timer,
  XCircle,
} from 'lucide-react';
import { DailyChecklistEntry, DayOfWeek } from '../types/fitness';
import { getCalendarItemByDay, getRoutineById } from '../data/workbookData';
import { formatReadableDate, formatSeconds } from '../utilities/dateUtils';
import { cn } from '../utilities/cn';

interface ActiveWorkoutRunnerProps {
  day: DayOfWeek;
  checklist: DailyChecklistEntry;
  onToggleItem: (itemId: string) => void;
  onFinishWorkout: (elapsedMinutes: number) => void;
  onCancelWorkout: () => void;
  onStartTimeRecorded: (hhmm: string) => void;
}

type RunnerStatus = 'idle' | 'running' | 'paused';

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const ActiveWorkoutRunner: React.FC<ActiveWorkoutRunnerProps> = ({
  day,
  checklist,
  onToggleItem,
  onFinishWorkout,
  onCancelWorkout,
  onStartTimeRecorded,
}) => {
  const calendarItem = getCalendarItemByDay(day);
  const gymRoutine = calendarItem.gymRoutineId ? getRoutineById(calendarItem.gymRoutineId) : null;

  const [status, setStatus] = useState<RunnerStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const tickRef = useRef<number | null>(null);
  const restRef = useRef<number | null>(null);

  useEffect(() => {
    if (status === 'running') {
      tickRef.current = window.setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    } else if (tickRef.current !== null) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
    return () => {
      if (tickRef.current !== null) window.clearInterval(tickRef.current);
    };
  }, [status]);

  useEffect(() => {
    if (restRunning && restSecondsLeft > 0) {
      restRef.current = window.setInterval(() => {
        setRestSecondsLeft((s) => {
          if (s <= 1) {
            setRestRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else if (restRef.current !== null) {
      window.clearInterval(restRef.current);
      restRef.current = null;
    }
    return () => {
      if (restRef.current !== null) window.clearInterval(restRef.current);
    };
  }, [restRunning, restSecondsLeft]);

  const completedCount = checklist.items.filter((i) => i.done).length;
  const remainingCount = Math.max(0, checklist.items.length - completedCount);
  const currentItem = useMemo(
    () => checklist.items.find((i) => !i.done) ?? null,
    [checklist.items]
  );

  const currentExerciseMeta = useMemo(() => {
    if (!currentItem || !gymRoutine) return null;
    return gymRoutine.exercises.find((e) => e.id === currentItem.id) ?? null;
  }, [currentItem, gymRoutine]);

  const handleStart = () => {
    if (status === 'idle') {
      onStartTimeRecorded(nowHHMM());
    }
    setStatus('running');
  };

  const handleFinish = () => {
    setStatus('idle');
    setRestRunning(false);
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    onFinishWorkout(mins);
  };

  const handleCancel = () => {
    setStatus('idle');
    setElapsedSeconds(0);
    setRestRunning(false);
    setRestSecondsLeft(0);
    onCancelWorkout();
  };

  const startExerciseRest = (secs: number) => {
    setRestSecondsLeft(secs);
    setRestRunning(true);
  };

  return (
    <div className="glass-panel relative overflow-hidden rounded-2xl p-5">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#2F80FF]/12 blur-3xl" />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Session Header Info */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#7CB5FF]">
              {day} · {calendarItem.category === 'gym' ? `Gym ${calendarItem.gymRoutineId}` : 'Outdoor Cardio'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300">
              <Clock className="h-3 w-3 text-[#5DA3FF]" />
              Est. {calendarItem.duration}
            </span>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                status === 'running'
                  ? 'bg-[#10F5A0]/15 text-[#10F5A0]'
                  : status === 'paused'
                  ? 'bg-amber-400/15 text-amber-300'
                  : 'bg-white/[0.06] text-slate-400'
              )}
            >
              {status === 'running' ? 'In Progress' : status === 'paused' ? 'Paused' : 'Ready'}
            </span>
          </div>

          <h2 className="mt-2 font-display text-xl font-bold text-white">
            {calendarItem.sessionType} — {calendarItem.focus}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">{formatReadableDate()}</p>
        </div>

        {/* Live Elapsed Timer + Progress Stats */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#080F1E]/85 px-4 py-2.5 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Elapsed Time
            </p>
            <p className="font-mono text-2xl font-bold text-white">
              {formatSeconds(elapsedSeconds)}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#080F1E]/85 px-4 py-2.5 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Completed
            </p>
            <p className="font-mono text-2xl font-bold text-[#10F5A0]">{completedCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#080F1E]/85 px-4 py-2.5 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Remaining
            </p>
            <p className="font-mono text-2xl font-bold text-[#5DA3FF]">{remainingCount}</p>
          </div>
        </div>
      </div>

      {/* Action Controls: Start / Pause / Resume / Finish / Cancel */}
      <div className="relative mt-4 flex flex-wrap items-center gap-2.5">
        {status === 'idle' && (
          <button onClick={handleStart} className="btn-primary">
            <Play className="h-4 w-4" />
            Start Workout
          </button>
        )}
        {status === 'running' && (
          <button onClick={() => setStatus('paused')} className="btn-secondary">
            <Pause className="h-4 w-4 text-amber-300" />
            Pause Workout
          </button>
        )}
        {status === 'paused' && (
          <button onClick={() => setStatus('running')} className="btn-primary">
            <Play className="h-4 w-4" />
            Resume Workout
          </button>
        )}

        <button onClick={handleFinish} className="btn-success">
          <Flag className="h-4 w-4" />
          Finish Workout
        </button>

        {(status !== 'idle' || elapsedSeconds > 0) && (
          <button
            onClick={handleCancel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
          >
            <XCircle className="h-4 w-4" />
            Cancel
          </button>
        )}
      </div>

      {/* Current Exercise Spotlight + Built-In Rest Timer */}
      <div className="relative mt-4 grid gap-3 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="rounded-2xl border border-[#2F80FF]/25 bg-[#091224]/85 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7CB5FF]">
                {currentItem ? 'Current Exercise / Phase' : 'All Items Completed!'}
              </span>
              {currentItem ? (
                <>
                  <h4 className="mt-1 font-display text-base font-bold text-white">
                    {currentItem.label}
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Target: <span className="font-mono">{currentItem.targetSets} × {currentItem.targetRepsDuration}</span>
                    {currentExerciseMeta && (
                      <>
                        {' · '}Rest <span className="font-mono text-[#5DA3FF]">{currentExerciseMeta.rest}</span>
                      </>
                    )}
                  </p>
                  {currentExerciseMeta && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {currentExerciseMeta.instructions}
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-1 text-sm text-[#10F5A0]">
                  Every item is checked off. Click Finish Workout to save your completion summary!
                </p>
              )}
            </div>

            {currentItem && (
              <button
                onClick={() => onToggleItem(currentItem.id)}
                className="shrink-0 rounded-xl border border-[#10F5A0]/35 bg-[#10F5A0]/12 px-3 py-2 text-xs font-semibold text-[#10F5A0] transition-colors hover:bg-[#10F5A0]/20"
              >
                {currentItem.done ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Circle className="h-4 w-4" />
                    Done
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Inline Exercise Rest Timer */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#091224]/85 p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <Timer className="h-3.5 w-3.5 text-[#5DA3FF]" />
              Rest Timer
            </span>
            <span
              className={cn(
                'font-mono text-xl font-bold',
                restRunning ? 'text-[#5DA3FF]' : restSecondsLeft === 0 ? 'text-slate-300' : 'text-amber-300'
              )}
            >
              {formatSeconds(restSecondsLeft)}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(currentExerciseMeta ? [currentExerciseMeta.restSeconds, 60, 90] : [30, 60, 90]).filter(
              (v, idx, arr) => arr.indexOf(v) === idx
            ).map((sec) => (
              <button
                key={sec}
                onClick={() => startExerciseRest(sec)}
                className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-xs font-medium text-slate-200 hover:border-[#2F80FF]/45 hover:bg-[#2F80FF]/15"
              >
                {sec}s
              </button>
            ))}
            {restSecondsLeft > 0 && (
              <button
                onClick={() => {
                  setRestRunning(false);
                  setRestSecondsLeft(0);
                }}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-slate-400 hover:text-white"
                title="Reset rest timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
