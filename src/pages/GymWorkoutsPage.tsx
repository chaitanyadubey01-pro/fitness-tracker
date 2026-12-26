import React, { useMemo, useState } from 'react';
import { CheckCircle2, Dumbbell, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { DayOfWeek, GymExercise, GymExerciseLog, GymRoutineId, NavPageId } from '../types/fitness';
import { ALL_GYM_EXERCISES, getRoutineById, GYM_ROUTINES } from '../data/workbookData';
import { ExerciseCard } from '../components/ExerciseCard';
import { ExerciseDetailModal } from '../components/ExerciseDetailModal';
import { SafetyBanner } from '../components/SafetyBanner';
import { formatShortDate, formatWeight, toISODate } from '../utilities/dateUtils';
import { cn } from '../utilities/cn';

interface GymWorkoutsPageProps {
  initialTab?: GymRoutineId;
  onStartRest: (seconds: number, title: string) => void;
  onNavigate: (page: NavPageId, options?: { muscleId?: string; day?: DayOfWeek }) => void;
}

export const GymWorkoutsPage: React.FC<GymWorkoutsPageProps> = ({
  initialTab = 'A',
  onStartRest,
  onNavigate,
}) => {
  const {
    data,
    addGymLog,
    updateGymLog,
    deleteGymLog,
    toggleDaySessionComplete,
    getChecklist,
    toggleChecklistItem,
  } = useFitnessStore();
  const [activeTab, setActiveTab] = useState<GymRoutineId>(initialTab);
  const [detailExercise, setDetailExercise] = useState<GymExercise | null>(null);
  const [loggingExercise, setLoggingExercise] = useState<GymExercise | null>(null);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);

  const [weightInput, setWeightInput] = useState('');
  const [setsDone, setSetsDone] = useState('3');
  const [repsDone, setRepsDone] = useState('10');
  const [formRating, setFormRating] = useState(4);
  const [techniqueNotes, setTechniqueNotes] = useState('');
  const [improvementNote, setImprovementNote] = useState('');

  const routine = useMemo(() => getRoutineById(activeTab), [activeTab]);
  const routineChecklist = getChecklist(routine.day, data.preferences.currentWeek);
  const checkedExerciseIds = useMemo(
    () => new Set(routineChecklist.items.filter((i) => i.done).map((i) => i.id)),
    [routineChecklist.items]
  );

  const isDayDone = data.completedSessions.some(
    (s) => s.weekNumber === data.preferences.currentWeek && s.day === routine.day
  );

  // Remember latest recorded performance for each exercise
  const latestLogByExercise = useMemo(() => {
    const map = new Map<string, GymExerciseLog>();
    [...data.gymLogs]
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach((log) => {
        if (!map.has(log.exerciseId)) {
          map.set(log.exerciseId, log);
        }
      });
    return map;
  }, [data.gymLogs]);

  const routineLogs = useMemo(() => {
    const ids = new Set(routine.exercises.map((e) => e.id));
    return data.gymLogs.filter((l) => ids.has(l.exerciseId)).slice(0, 20);
  }, [data.gymLogs, routine]);

  const openLogModal = (exercise: GymExercise) => {
    setEditingLogId(null);
    setLoggingExercise(exercise);
    const prev = latestLogByExercise.get(exercise.id);
    if (prev) {
      const displayWeight =
        data.preferences.weightUnit === 'lb'
          ? Number((prev.weightKg * 2.20462).toFixed(1))
          : prev.weightKg;
      setWeightInput(String(displayWeight));
      setSetsDone(String(prev.setsDone));
      setRepsDone(prev.repsDone);
      setFormRating(prev.formRating);
    } else {
      setWeightInput('');
      setSetsDone(String(exercise.targetSets));
      setRepsDone(exercise.targetReps);
      setFormRating(4);
    }
    setTechniqueNotes('');
    setImprovementNote('');
  };

  const openEditModal = (log: GymExerciseLog) => {
    const ex = ALL_GYM_EXERCISES.find((e) => e.id === log.exerciseId);
    if (!ex) return;
    setEditingLogId(log.id);
    setLoggingExercise(ex);
    const displayWeight =
      data.preferences.weightUnit === 'lb'
        ? Number((log.weightKg * 2.20462).toFixed(1))
        : log.weightKg;
    setWeightInput(String(displayWeight));
    setSetsDone(String(log.setsDone));
    setRepsDone(log.repsDone);
    setFormRating(log.formRating);
    setTechniqueNotes(log.techniqueNotes);
    setImprovementNote(log.improvementNote);
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggingExercise) return;
    const rawWeight = parseFloat(weightInput) || 0;
    const weightKg =
      data.preferences.weightUnit === 'lb'
        ? Number((rawWeight / 2.20462).toFixed(1))
        : rawWeight;

    const payload = {
      weightKg,
      setsDone: parseInt(setsDone, 10) || loggingExercise.targetSets,
      repsDone: repsDone || loggingExercise.targetReps,
      formRating,
      techniqueNotes: techniqueNotes.trim(),
      improvementNote: improvementNote.trim(),
    };

    if (editingLogId) {
      updateGymLog(editingLogId, payload);
    } else {
      addGymLog({
        date: toISODate(),
        weekNumber: data.preferences.currentWeek,
        exerciseId: loggingExercise.id,
        exerciseName: loggingExercise.name,
        ...payload,
      });
    }

    setLoggingExercise(null);
    setEditingLogId(null);
  };

  return (
    <div className="space-y-6">
      {/* Routine Selector Tabs */}
      <div className="grid gap-3 md:grid-cols-3">
        {GYM_ROUTINES.map((r) => {
          const selected = r.id === activeTab;
          const completed = data.completedSessions.some(
            (s) => s.weekNumber === data.preferences.currentWeek && s.day === r.day
          );
          return (
            <button
              key={r.id}
              onClick={() => setActiveTab(r.id)}
              className={cn(
                'glass-panel-hover relative rounded-2xl p-4 text-left transition-all',
                selected &&
                  'border-[#2F80FF]/60 bg-gradient-to-br from-[#152445] to-[#0D1528] shadow-[0_0_24px_-6px_rgba(47,128,255,0.4)]'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#7CB5FF]">
                  <Dumbbell className="h-3 w-3" />
                  {r.day}
                </span>
                {completed && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10F5A0]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Done
                  </span>
                )}
              </div>
              <h3 className="mt-2.5 font-display text-base font-bold text-white">
                Workout {r.id}
              </h3>
              <p className="text-xs text-slate-300">{r.subtitle}</p>
              <p className="mt-2 text-[11px] text-slate-400">
                {r.exercises.length} exercises · {r.duration}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active routine header */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            {routine.name} — {routine.subtitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Scheduled {routine.day} · {routine.intensity} intensity · {routine.duration} · Last performance is remembered automatically
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('daily-tracker', { day: routine.day })}
            className="btn-secondary"
          >
            Start Runner
          </button>
          <button
            onClick={() => toggleDaySessionComplete(routine.day)}
            className={isDayDone ? 'btn-success' : 'btn-primary'}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isDayDone ? `${routine.day} Completed` : `Complete Workout ${routine.id}`}
          </button>
        </div>
      </div>

      {/* Beginner Safety Guidelines */}
      <SafetyBanner context="gym" />

      {/* Exercise cards list */}
      <div className="space-y-3">
        {routine.exercises.map((ex) => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            weightUnit={data.preferences.weightUnit}
            latestWeightKg={latestLogByExercise.get(ex.id)?.weightKg ?? null}
            completed={checkedExerciseIds.has(ex.id)}
            onToggleComplete={() =>
              toggleChecklistItem(routine.day, ex.id, 'done', data.preferences.currentWeek)
            }
            onStartRest={(sec, label) => onStartRest(sec, label)}
            onQuickLog={openLogModal}
            onInspectMuscle={(muscleId) => onNavigate('muscle-explorer', { muscleId })}
            onOpenDetail={(exercise) => setDetailExercise(exercise)}
          />
        ))}
      </div>

      {/* Logged sets history with Edit & Delete */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="border-b border-white/[0.08] p-5">
          <h3 className="font-display text-sm font-bold text-white">
            Logged Progress — Workout {routine.id}
          </h3>
          <p className="text-xs text-slate-400">
            Matches Workbook Sheet 7 · Edit any record anytime
          </p>
        </div>

        {routineLogs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No sets logged yet for Workout {routine.id}. Click <strong>+ Log</strong> on any exercise above to record your lift.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Exercise</th>
                  <th className="px-4 py-3">Weight</th>
                  <th className="px-4 py-3">Sets × Reps</th>
                  <th className="px-4 py-3">Form</th>
                  <th className="px-4 py-3">Notes / Improvement</th>
                  <th className="w-20 px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {routineLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-slate-400">{formatShortDate(log.date)}</td>
                    <td className="px-4 py-3 font-semibold text-white">{log.exerciseName}</td>
                    <td className="px-4 py-3 font-mono text-[#7CB5FF]">
                      {formatWeight(log.weightKg, data.preferences.weightUnit)}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-200">
                      {log.setsDone} × {log.repsDone}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#10F5A0]">{log.formRating}/5</td>
                    <td className="px-4 py-3 text-slate-300">
                      {[log.techniqueNotes, log.improvementNote].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(log)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-[#2F80FF]/15 hover:text-[#7CB5FF]"
                          title="Edit log"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteGymLog(log.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                          title="Delete log"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Exercise Detail & Live 3D Activation Modal */}
      {detailExercise && (
        <ExerciseDetailModal
          exercise={detailExercise}
          onClose={() => setDetailExercise(null)}
          onStartRest={onStartRest}
          onQuickLog={(ex) => {
            setDetailExercise(null);
            openLogModal(ex);
          }}
          onInspectMuscle={(muscleId) => onNavigate('muscle-explorer', { muscleId })}
        />
      )}

      {/* Quick Log / Edit Modal */}
      {loggingExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-[#5DA3FF]">
                  {editingLogId ? 'Edit Exercise Log' : 'Log Exercise Set'}
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  {loggingExercise.name}
                </h3>
                <p className="text-xs text-slate-400">
                  Target: {loggingExercise.setsReps} · Rest {loggingExercise.rest}
                  {!editingLogId && latestLogByExercise.has(loggingExercise.id) && (
                    <>
                      {' · '}Last:{' '}
                      <span className="text-[#10F5A0]">
                        {formatWeight(latestLogByExercise.get(loggingExercise.id)!.weightKg, data.preferences.weightUnit)}
                      </span>
                    </>
                  )}
                </p>
              </div>
              <button
                onClick={() => {
                  setLoggingExercise(null);
                  setEditingLogId(null);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLog} className="mt-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="mb-1 block text-[11px] text-slate-400">
                    Weight ({data.preferences.weightUnit})
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder="0"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="input-field"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] text-slate-400">Sets Done</span>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={setsDone}
                    onChange={(e) => setSetsDone(e.target.value)}
                    className="input-field"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] text-slate-400">Reps Done</span>
                  <input
                    type="text"
                    value={repsDone}
                    onChange={(e) => setRepsDone(e.target.value)}
                    className="input-field"
                    required
                  />
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Technique Rating (1-5)</span>
                  <span className="font-mono font-bold text-[#10F5A0]">{formRating} / 5</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={formRating}
                  onChange={(e) => setFormRating(Number(e.target.value))}
                  className="mt-2 w-full accent-[#2F80FF]"
                />
              </div>

              <label className="block">
                <span className="mb-1 block text-[11px] text-slate-400">Technique Notes</span>
                <input
                  type="text"
                  placeholder="e.g. Controlled tempo, clean depth"
                  value={techniqueNotes}
                  onChange={(e) => setTechniqueNotes(e.target.value)}
                  className="input-field"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[11px] text-slate-400">Improvement vs Last Week</span>
                <input
                  type="text"
                  placeholder="e.g. +2.5 kg or +1 rep"
                  value={improvementNote}
                  onChange={(e) => setImprovementNote(e.target.value)}
                  className="input-field"
                />
              </label>

              <div className="flex items-center gap-2.5 pt-2">
                <button type="submit" className="btn-primary flex-1">
                  <Plus className="h-4 w-4" />
                  {editingLogId ? 'Update Record' : 'Save Set Log'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoggingExercise(null);
                    setEditingLogId(null);
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
