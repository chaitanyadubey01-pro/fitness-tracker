import React, { useMemo, useState } from 'react';
import { MuscleExplorer } from '../components/MuscleExplorer';
import { ExerciseDetailModal } from '../components/ExerciseDetailModal';
import { GYM_ROUTINES, MUSCLE_COVERAGE } from '../data/workbookData';
import { GymExercise, GymRoutineId } from '../types/fitness';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { toISODate } from '../utilities/dateUtils';
import { cn } from '../utilities/cn';

interface MuscleExplorerPageProps {
  initialMuscleId?: string;
  onStartRest?: (seconds: number, label: string) => void;
}

export const MuscleExplorerPage: React.FC<MuscleExplorerPageProps> = ({
  initialMuscleId,
  onStartRest,
}) => {
  const { data, addGymLog } = useFitnessStore();
  const [selectedMuscleId, setSelectedMuscleId] = useState<string>(initialMuscleId ?? 'quadriceps');
  const [highlightMode, setHighlightMode] = useState<'all' | GymRoutineId>('all');
  const [demoExercise, setDemoExercise] = useState<GymExercise | null>(null);

  const highlightedMuscleIds = useMemo(() => {
    if (highlightMode === 'all') {
      return MUSCLE_COVERAGE.filter((m) => m.role === 'Primary').map((m) => m.id);
    }
    return GYM_ROUTINES.find((r) => r.id === highlightMode)?.focusMuscles ?? [];
  }, [highlightMode]);

  return (
    <div className="space-y-6">
      {/* Workout Highlight Filter */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            3D Muscle Coverage Explorer
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            All 22 muscle groups mapped directly from Workbook Sheet 5 (5. Muscle Coverage)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: 'all', label: 'All Primary' },
            { id: 'A', label: 'Workout A (Tue)' },
            { id: 'B', label: 'Workout B (Thu)' },
            { id: 'C', label: 'Workout C (Sat)' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setHighlightMode(tab.id)}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all',
                highlightMode === tab.id
                  ? 'border-[#2F80FF]/55 bg-[#2F80FF]/20 text-white'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3D Interactive Explorer */}
      <MuscleExplorer
        selectedMuscleId={selectedMuscleId}
        highlightedMuscleIds={highlightedMuscleIds}
        onSelectMuscle={setSelectedMuscleId}
        onInspectExercise={(ex) => setDemoExercise(ex)}
        showExerciseSelector
        heightClass="h-[520px]"
      />

      {/* Full Workbook Sheet 5 Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="border-b border-white/[0.08] p-5">
          <h3 className="font-display text-sm font-bold text-white">
            Full-Body Muscle Coverage Chart
          </h3>
          <p className="text-xs text-slate-400">Click any row to highlight it on the 3D model</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3">Muscle Group</th>
                <th className="px-5 py-3">Region</th>
                <th className="px-5 py-3">Exercises Assigned</th>
                <th className="px-5 py-3">Training Day</th>
                <th className="px-5 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {MUSCLE_COVERAGE.map((m) => {
                const isSelected = m.id === selectedMuscleId;
                return (
                  <tr
                    key={m.id}
                    onClick={() => setSelectedMuscleId(m.id)}
                    className={cn(
                      'cursor-pointer transition-colors hover:bg-white/[0.03]',
                      isSelected && 'bg-[#10F5A0]/[0.07]'
                    )}
                  >
                    <td className="px-5 py-3 font-semibold text-white">{m.name}</td>
                    <td className="px-5 py-3 text-slate-300">{m.region}</td>
                    <td className="px-5 py-3 text-slate-300">{m.exercisesAssigned.join(', ')}</td>
                    <td className="px-5 py-3 font-mono text-[#7CB5FF]">
                      {m.trainingDays.join(', ')}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          m.role === 'Primary'
                            ? 'bg-[#2F80FF]/15 text-[#7CB5FF]'
                            : 'bg-slate-600/25 text-slate-300'
                        )}
                      >
                        {m.role}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Exercise Demonstration Modal */}
      {demoExercise && (
        <ExerciseDetailModal
          exercise={demoExercise}
          onClose={() => setDemoExercise(null)}
          onStartRest={(sec, label) => onStartRest?.(sec, label)}
          onQuickLog={(ex) => {
            addGymLog({
              date: toISODate(),
              weekNumber: data.preferences.currentWeek,
              exerciseId: ex.id,
              exerciseName: ex.name,
              weightKg: 0,
              setsDone: ex.targetSets,
              repsDone: ex.targetReps,
              formRating: 4,
              techniqueNotes: 'Logged from 3D Muscle Explorer',
              improvementNote: '',
            });
            setDemoExercise(null);
          }}
          onInspectMuscle={(id) => {
            setSelectedMuscleId(id);
            setDemoExercise(null);
          }}
        />
      )}
    </div>
  );
};
