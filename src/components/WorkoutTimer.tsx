import React from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import { useTimer } from '../hooks/useTimer';
import { formatSeconds } from '../utilities/dateUtils';
import { ProgressRing } from './ProgressRing';

interface WorkoutTimerProps {
  initialSeconds?: number;
  title?: string;
  onClose?: () => void;
  compact?: boolean;
}

const PRESETS = [
  { label: '30s', sec: 30 },
  { label: '45s', sec: 45 },
  { label: '60s', sec: 60 },
  { label: '75s', sec: 75 },
  { label: '90s', sec: 90 },
  { label: '2m', sec: 120 },
];

export const WorkoutTimer: React.FC<WorkoutTimerProps> = ({
  initialSeconds = 90,
  title = 'Workout Timer',
  onClose,
  compact = false,
}) => {
  const timer = useTimer(initialSeconds);

  return (
    <div className={`glass-panel rounded-2xl ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2F80FF]/15 text-[#5DA3FF]">
            <Timer className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-white">{title}</h3>
            <p className="text-[11px] text-slate-400">
              {timer.mode === 'countdown' ? 'Rest & Hold Countdown' : 'Elapsed Session Stopwatch'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
            aria-label="Close timer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Mode toggle */}
      <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.06] bg-[#070B14]/70 p-1">
        <button
          onClick={() => timer.switchMode('countdown')}
          className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
            timer.mode === 'countdown'
              ? 'bg-[#2F80FF] text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Rest Countdown
        </button>
        <button
          onClick={() => timer.switchMode('stopwatch')}
          className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
            timer.mode === 'stopwatch'
              ? 'bg-[#2F80FF] text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Stopwatch
        </button>
      </div>

      {/* Ring display */}
      <div className="my-5 flex flex-col items-center justify-center">
        <ProgressRing
          value={timer.mode === 'countdown' ? timer.progress * 100 : (timer.seconds % 60) * (100 / 60)}
          size={compact ? 116 : 144}
          strokeWidth={8}
          color={timer.hasFinished ? '#10F5A0' : timer.isRunning ? '#2F80FF' : '#5DA3FF'}
          label={formatSeconds(timer.seconds)}
          sublabel={timer.hasFinished ? 'Done' : timer.isRunning ? 'Active' : 'Ready'}
        />
        {timer.hasFinished && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#10F5A0]/15 px-3 py-1 text-xs font-semibold text-[#10F5A0]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Rest complete — start next set
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2.5">
        <button
          onClick={timer.isRunning ? timer.pause : timer.start}
          className={timer.isRunning ? 'btn-secondary flex-1' : 'btn-primary flex-1'}
        >
          {timer.isRunning ? (
            <>
              <Pause className="h-4 w-4" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              {timer.seconds === 0 ? 'Restart' : 'Start'}
            </>
          )}
        </button>
        <button
          onClick={() => timer.reset()}
          className="btn-secondary px-3.5"
          aria-label="Reset timer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Presets */}
      <div className="mt-4">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Quick Rest Presets
        </p>
        <div className="grid grid-cols-6 gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => timer.startPreset(p.sec)}
              className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                timer.mode === 'countdown' && timer.duration === p.sec
                  ? 'border-[#2F80FF]/50 bg-[#2F80FF]/20 text-white'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
