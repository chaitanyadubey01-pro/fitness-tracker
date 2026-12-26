import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, FileText, PlayCircle, Plus } from 'lucide-react';
import { DailyChecklistEntry, DifficultyRating, GymExercise } from '../types/fitness';
import { ALL_GYM_EXERCISES, getExerciseDemo } from '../data/workbookData';
import { ExerciseDemoPlayer } from './ExerciseDemoPlayer';
import { cn } from '../utilities/cn';

interface DailyChecklistProps {
  checklist: DailyChecklistEntry;
  weightUnit?: 'kg' | 'lb';
  onToggleItem: (itemId: string, field?: 'done' | 'completed') => void;
  onUpdateItemNote: (itemId: string, note: string) => void;
  onWatchDemo?: (exercise: GymExercise) => void;
  onQuickSaveSet?: (
    exercise: GymExercise,
    weightKg: number,
    setsDone: number,
    repsDone: string
  ) => void;
  onUpdateMeta: (
    patch: Partial<{
      startTime: string;
      finishTime: string;
      totalDuration: string;
      warmUpCompleted: boolean | null;
      mainWorkoutCompleted: boolean | null;
      coolDownCompleted: boolean | null;
      overallEnergy: number;
      difficulty: DifficultyRating | '';
      performanceNotes: string;
      sessionCompleted: boolean;
    }>
  ) => void;
  onToggleSessionComplete: () => void;
}

export const DailyChecklist: React.FC<DailyChecklistProps> = ({
  checklist,
  weightUnit = 'kg',
  onToggleItem,
  onUpdateItemNote,
  onWatchDemo,
  onQuickSaveSet,
  onUpdateMeta,
  onToggleSessionComplete,
}) => {
  const [inlineWeights, setInlineWeights] = useState<Record<string, string>>({});
  const [inlineSets, setInlineSets] = useState<Record<string, string>>({});
  const [inlineReps, setInlineReps] = useState<Record<string, string>>({});
  const [savedItemId, setSavedItemId] = useState<string | null>(null);

  const doneCount = checklist.items.filter((i) => i.done).length;
  const pct = checklist.items.length
    ? Math.round((doneCount / checklist.items.length) * 100)
    : 0;

  const YNToggle = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: boolean | null;
    onChange: (next: boolean) => void;
  }) => (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
      <span className="text-xs font-medium text-slate-200">{label}</span>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onChange(true)}
          className={cn(
            'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
            value === true
              ? 'border border-[#10F5A0]/40 bg-[#10F5A0]/20 text-[#10F5A0]'
              : 'border border-white/[0.08] bg-white/[0.04] text-slate-400 hover:text-white'
          )}
        >
          Yes
        </button>
        <button
          onClick={() => onChange(false)}
          className={cn(
            'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
            value === false
              ? 'border border-rose-400/40 bg-rose-500/20 text-rose-300'
              : 'border border-white/[0.08] bg-white/[0.04] text-slate-400 hover:text-white'
          )}
        >
          No
        </button>
      </div>
    </div>
  );

  const handleSaveInline = (ex: GymExercise) => {
    if (!onQuickSaveSet) return;
    const raw = parseFloat(inlineWeights[ex.id] ?? '') || 0;
    const weightKg = weightUnit === 'lb' ? Number((raw / 2.20462).toFixed(1)) : raw;
    const sets = parseInt(inlineSets[ex.id] ?? String(ex.targetSets), 10) || ex.targetSets;
    const reps = inlineReps[ex.id] ?? ex.targetReps;
    onQuickSaveSet(ex, weightKg, sets, reps);
    setSavedItemId(ex.id);
    setTimeout(() => setSavedItemId(null), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Header metadata matching Sheet 6 */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              {checklist.day} Checklist — Week {checklist.weekNumber}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {doneCount} of {checklist.items.length} items checked ({pct}%) · Watching demos never auto-checks an item
            </p>
          </div>
          <button
            onClick={onToggleSessionComplete}
            className={checklist.sessionCompleted ? 'btn-success' : 'btn-primary'}
          >
            <CheckCircle2 className="h-4 w-4" />
            {checklist.sessionCompleted ? 'Day Completed' : 'Complete Day'}
          </button>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2F80FF] to-[#10F5A0] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <Clock className="h-3 w-3 text-[#5DA3FF]" />
              Start Time
            </span>
            <input
              type="time"
              value={checklist.startTime}
              onChange={(e) => onUpdateMeta({ startTime: e.target.value })}
              className="input-field"
            />
          </label>
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <Clock className="h-3 w-3 text-[#10F5A0]" />
              Finish Time
            </span>
            <input
              type="time"
              value={checklist.finishTime}
              onChange={(e) => onUpdateMeta({ finishTime: e.target.value })}
              className="input-field"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Total Duration
            </span>
            <input
              type="text"
              placeholder="e.g. 75 min"
              value={checklist.totalDuration}
              onChange={(e) => onUpdateMeta({ totalDuration: e.target.value })}
              className="input-field"
            />
          </label>
        </div>
      </div>

      {/* Checklist items with compact demonstration preview + inline logging */}
      <div className="space-y-3">
        {checklist.items.map((item) => {
          const gymEx = ALL_GYM_EXERCISES.find((e) => e.id === item.id);
          const demo = gymEx ? getExerciseDemo(gymEx.id) : undefined;

          return (
            <div
              key={item.id}
              className={cn(
                'glass-panel rounded-2xl p-4 transition-colors',
                item.done && 'border-[#10F5A0]/35 bg-[#10F5A0]/[0.03]'
              )}
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleItem(item.id, 'done')}
                      className="shrink-0 transition-transform hover:scale-110"
                      aria-label={`Toggle ${item.label}`}
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-5 w-5 text-[#10F5A0]" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-500 hover:text-slate-300" />
                      )}
                    </button>
                    {demo && (
                      <ExerciseDemoPlayer
                        demo={demo}
                        exerciseName={item.label}
                        compact
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p
                      className={cn(
                        'font-display text-sm font-bold',
                        item.done ? 'text-slate-400 line-through' : 'text-white'
                      )}
                    >
                      {item.label}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-400">
                      Target: {item.targetSets} × {item.targetRepsDuration}
                      {gymEx ? ` · Rest ${gymEx.rest}` : ''}
                    </p>
                    {gymEx && onWatchDemo && (
                      <button
                        type="button"
                        onClick={() => onWatchDemo(gymEx)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-2.5 py-1 text-[11px] font-semibold text-[#8EC2FF] transition-colors hover:bg-[#2F80FF]/22 hover:text-white"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Watch Demonstration
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline log inputs for gym exercises + note field */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  {gymEx && onQuickSaveSet && (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        placeholder={weightUnit}
                        value={inlineWeights[gymEx.id] ?? ''}
                        onChange={(e) =>
                          setInlineWeights((prev) => ({ ...prev, [gymEx.id]: e.target.value }))
                        }
                        className="w-16 rounded-lg border border-white/10 bg-[#070B14]/70 px-2 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#2F80FF]/60 focus:outline-none"
                        title={`Weight (${weightUnit})`}
                      />
                      <input
                        type="number"
                        min="1"
                        max="10"
                        placeholder="Sets"
                        value={inlineSets[gymEx.id] ?? String(gymEx.targetSets)}
                        onChange={(e) =>
                          setInlineSets((prev) => ({ ...prev, [gymEx.id]: e.target.value }))
                        }
                        className="w-12 rounded-lg border border-white/10 bg-[#070B14]/70 px-2 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#2F80FF]/60 focus:outline-none"
                        title="Sets done"
                      />
                      <input
                        type="text"
                        placeholder="Reps"
                        value={inlineReps[gymEx.id] ?? gymEx.targetReps}
                        onChange={(e) =>
                          setInlineReps((prev) => ({ ...prev, [gymEx.id]: e.target.value }))
                        }
                        className="w-16 rounded-lg border border-white/10 bg-[#070B14]/70 px-2 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#2F80FF]/60 focus:outline-none"
                        title="Reps done"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveInline(gymEx)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#10F5A0]/35 bg-[#10F5A0]/12 px-2.5 py-1.5 text-xs font-semibold text-[#10F5A0] hover:bg-[#10F5A0]/20"
                        title="Save exercise set log"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {savedItemId === gymEx.id ? 'Saved' : 'Save'}
                      </button>
                    </div>
                  )}

                  <input
                    type="text"
                    placeholder="Add note..."
                    value={item.notes}
                    onChange={(e) => onUpdateItemNote(item.id, e.target.value)}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#070B14]/60 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#2F80FF]/50 focus:outline-none sm:w-40"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Session reflection / completion summary matching Sheet 6 */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#5DA3FF]" />
          <h4 className="font-display text-sm font-semibold text-white">Session Completion Summary</h4>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <YNToggle
            label="Warm-Up Completed"
            value={checklist.warmUpCompleted}
            onChange={(val) => onUpdateMeta({ warmUpCompleted: val })}
          />
          <YNToggle
            label="Main Workout Completed"
            value={checklist.mainWorkoutCompleted}
            onChange={(val) => onUpdateMeta({ mainWorkoutCompleted: val })}
          />
          <YNToggle
            label="Cool-Down Completed"
            value={checklist.coolDownCompleted}
            onChange={(val) => onUpdateMeta({ coolDownCompleted: val })}
          />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">Overall Energy Level (1-10)</span>
              <span className="font-mono font-bold text-[#10F5A0]">{checklist.overallEnergy} / 10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={checklist.overallEnergy}
              onChange={(e) => onUpdateMeta({ overallEnergy: Number(e.target.value) })}
              className="mt-3 w-full accent-[#2F80FF]"
            />
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <span className="block text-xs font-medium text-slate-200">Workout Difficulty</span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {(['Easy', 'Mod', 'Hard'] as DifficultyRating[]).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => onUpdateMeta({ difficulty: lvl })}
                  className={cn(
                    'rounded-lg border py-1.5 text-xs font-semibold transition-colors',
                    checklist.difficulty === lvl
                      ? 'border-[#2F80FF]/50 bg-[#2F80FF]/20 text-white'
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-medium text-slate-300">
            Notes about Performance
          </span>
          <textarea
            rows={3}
            placeholder="Record pacing, form cues, fatigue, or tweaks for next week..."
            value={checklist.performanceNotes}
            onChange={(e) => onUpdateMeta({ performanceNotes: e.target.value })}
            className="input-field resize-none"
          />
        </label>
      </div>
    </div>
  );
};
