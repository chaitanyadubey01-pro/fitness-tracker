import React, { useRef, useState } from 'react';
import { CheckCircle2, Dumbbell, Footprints } from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { DayOfWeek, GymExercise, NavPageId } from '../types/fitness';
import { WEEKLY_CALENDAR } from '../data/workbookData';
import { getTodayDayOfWeek, toISODate } from '../utilities/dateUtils';
import { ActiveWorkoutRunner } from '../components/ActiveWorkoutRunner';
import { DailyChecklist } from '../components/DailyChecklist';
import { ExerciseDetailModal } from '../components/ExerciseDetailModal';
import { RecoveryRecommendationBanner } from '../components/RecoveryRecommendationBanner';
import { cn } from '../utilities/cn';

interface DailyTrackerPageProps {
  initialDay?: DayOfWeek;
  onStartRest?: (seconds: number, label: string) => void;
  onNavigate?: (page: NavPageId, options?: { muscleId?: string }) => void;
}

export const DailyTrackerPage: React.FC<DailyTrackerPageProps> = ({
  initialDay,
  onStartRest,
  onNavigate,
}) => {
  const {
    data,
    recoveryRecommendation,
    getChecklist,
    toggleChecklistItem,
    updateChecklistItemNote,
    updateChecklistMeta,
    toggleDaySessionComplete,
    completeSessionWithDuration,
    addGymLog,
  } = useFitnessStore();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(initialDay ?? getTodayDayOfWeek());
  const [finishBanner, setFinishBanner] = useState<string | null>(null);
  const [demoExercise, setDemoExercise] = useState<GymExercise | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const weekNumber = data.preferences.currentWeek;
  const checklist = getChecklist(selectedDay, weekNumber);

  const handleFinishWorkout = (elapsedMinutes: number) => {
    const d = new Date();
    const hhmm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    updateChecklistMeta(
      selectedDay,
      {
        finishTime: hhmm,
        totalDuration: `${elapsedMinutes} min`,
        sessionCompleted: true,
      },
      weekNumber
    );
    completeSessionWithDuration(
      selectedDay,
      elapsedMinutes,
      checklist.performanceNotes || undefined,
      weekNumber
    );
    setFinishBanner(
      `${selectedDay} workout saved (${elapsedMinutes} min). Review your completion summary below!`
    );
    summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    setTimeout(() => setFinishBanner(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Day Selector Pills */}
      <div className="glass-panel rounded-2xl p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Daily Workout Tracker
            </h2>
            <p className="text-xs text-slate-400">
              Live workout runner, exercise demonstrations &amp; inline logging for Week {weekNumber}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {WEEKLY_CALENDAR.map((item) => {
            const isSelected = item.day === selectedDay;
            const isDone = data.completedSessions.some(
              (s) => s.weekNumber === weekNumber && s.day === item.day
            );
            return (
              <button
                key={item.day}
                onClick={() => setSelectedDay(item.day)}
                className={cn(
                  'flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-all',
                  isSelected
                    ? 'border-[#2F80FF]/60 bg-[#2F80FF]/18 text-white'
                    : isDone
                    ? 'border-[#10F5A0]/35 bg-[#10F5A0]/[0.06] text-slate-100'
                    : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white'
                )}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="font-display text-xs font-bold">{item.dayShort}</span>
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10F5A0]" />
                  ) : item.category === 'cardio' ? (
                    <Footprints className="h-3.5 w-3.5 text-sky-400" />
                  ) : (
                    <Dumbbell className="h-3.5 w-3.5 text-[#5DA3FF]" />
                  )}
                </div>
                <span className="mt-1 w-full truncate text-[10px] opacity-80">
                  {item.category === 'cardio' ? 'Cardio' : `Gym ${item.gymRoutineId}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recovery Readiness Recommendation */}
      {recoveryRecommendation.status !== 'unlogged' && (
        <RecoveryRecommendationBanner recommendation={recoveryRecommendation} />
      )}

      {/* Finish confirmation toast */}
      {finishBanner && (
        <div className="rounded-xl border border-[#10F5A0]/40 bg-[#10F5A0]/12 px-4 py-3 text-xs font-semibold text-[#10F5A0]">
          {finishBanner}
        </div>
      )}

      {/* Live Daily Workout Execution Runner */}
      <ActiveWorkoutRunner
        key={`runner-W${weekNumber}-${selectedDay}`}
        day={selectedDay}
        checklist={checklist}
        onToggleItem={(itemId) => toggleChecklistItem(selectedDay, itemId, 'done', weekNumber)}
        onFinishWorkout={handleFinishWorkout}
        onCancelWorkout={() => setFinishBanner('Active workout timer cancelled. Saved logs were kept.')}
        onStartTimeRecorded={(hhmm) =>
          updateChecklistMeta(selectedDay, { startTime: hhmm }, weekNumber)
        }
      />

      {/* Checklist with Compact Exercise Demonstrations & Inline Set Logger */}
      <div ref={summaryRef}>
        <DailyChecklist
          checklist={checklist}
          weightUnit={data.preferences.weightUnit}
          onToggleItem={(itemId, field) => toggleChecklistItem(selectedDay, itemId, field, weekNumber)}
          onUpdateItemNote={(itemId, notes) => updateChecklistItemNote(selectedDay, itemId, notes, weekNumber)}
          onWatchDemo={(ex) => setDemoExercise(ex)}
          onQuickSaveSet={(ex, weightKg, setsDone, repsDone) =>
            addGymLog({
              date: toISODate(),
              weekNumber,
              exerciseId: ex.id,
              exerciseName: ex.name,
              weightKg,
              setsDone,
              repsDone,
              formRating: 4,
              techniqueNotes: `Logged in ${selectedDay} checklist`,
              improvementNote: '',
            })
          }
          onUpdateMeta={(patch) => updateChecklistMeta(selectedDay, patch, weekNumber)}
          onToggleSessionComplete={() => toggleDaySessionComplete(selectedDay, weekNumber)}
        />
      </div>

      {/* Watch Demonstration Modal */}
      {demoExercise && (
        <ExerciseDetailModal
          exercise={demoExercise}
          onClose={() => setDemoExercise(null)}
          onStartRest={(sec, label) => onStartRest?.(sec, label)}
          onQuickLog={(ex) => {
            addGymLog({
              date: toISODate(),
              weekNumber,
              exerciseId: ex.id,
              exerciseName: ex.name,
              weightKg: 0,
              setsDone: ex.targetSets,
              repsDone: ex.targetReps,
              formRating: 4,
              techniqueNotes: 'Logged from Watch Demonstration modal',
              improvementNote: '',
            });
            setDemoExercise(null);
          }}
          onInspectMuscle={(muscleId) => onNavigate?.('muscle-explorer', { muscleId })}
        />
      )}
    </div>
  );
};
