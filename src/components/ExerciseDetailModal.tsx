import React, { lazy, Suspense, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Box,
  Info,
  Layers,
  Lightbulb,
  PlayCircle,
  Plus,
  Repeat,
  Timer,
  Wind,
  X,
} from 'lucide-react';
import { GymExercise } from '../types/fitness';
import { getExerciseDemo, getMusclesForExercise, getRoutineById } from '../data/workbookData';
import { CanvasErrorBoundary } from '../three/CanvasErrorBoundary';
import { AnatomyFallback2D } from './AnatomyFallback2D';
import { ExerciseDemoPlayer } from './ExerciseDemoPlayer';
import { hasWebGLSupport } from '../utilities/webgl';
import type { CameraPreset } from '../three/AnatomyScene';
import { cn } from '../utilities/cn';

const LazyAnatomyScene = lazy(() => import('../three/AnatomyScene'));

interface ExerciseDetailModalProps {
  exercise: GymExercise;
  onClose: () => void;
  onStartRest: (seconds: number, label: string) => void;
  onQuickLog: (exercise: GymExercise) => void;
  onInspectMuscle: (muscleId: string) => void;
}

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  onClose,
  onStartRest,
  onQuickLog,
  onInspectMuscle,
}) => {
  const muscleMap = useMemo(() => getMusclesForExercise(exercise), [exercise]);
  const routine = useMemo(() => getRoutineById(exercise.routineId), [exercise.routineId]);
  const demo = useMemo(() => getExerciseDemo(exercise.id), [exercise.id]);

  const initialPreset: CameraPreset = useMemo(() => {
    return muscleMap.primary[0]?.viewSide === 'back' ? 'back' : 'front';
  }, [muscleMap.primary]);

  const [mediaTab, setMediaTab] = useState<'demo' | '3d'>('demo');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(initialPreset);
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [use2D, setUse2D] = useState<boolean>(() => !hasWebGLSupport());
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(
    exercise.primaryMuscles[0] ?? null
  );

  const flipView = (view: CameraPreset) => {
    setCameraPreset(view);
    setCameraTrigger((n) => n + 1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl p-5 sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#7CB5FF]">
                Workout {routine.id} · {routine.day}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                {exercise.category}
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              {exercise.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Primary focus: {exercise.mainMuscle}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close demonstration"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body grid */}
        <div className="mt-5 grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          {/* Left column: Watch Demonstration Player / 3D Muscle Activation switcher */}
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#080F1E] p-1">
              <button
                onClick={() => setMediaTab('demo')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors',
                  mediaTab === 'demo' ? 'bg-[#2F80FF] text-white' : 'text-slate-400 hover:text-white'
                )}
              >
                <PlayCircle className="h-3.5 w-3.5" />
                Movement Demonstration
              </button>
              <button
                onClick={() => setMediaTab('3d')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors',
                  mediaTab === '3d' ? 'bg-[#2F80FF] text-white' : 'text-slate-400 hover:text-white'
                )}
              >
                <Box className="h-3.5 w-3.5" />
                3D Muscle Activation
              </button>
            </div>

            {mediaTab === 'demo' ? (
              <>
                <ExerciseDemoPlayer
                  demo={demo}
                  exerciseName={exercise.name}
                  autoPlay
                  showPhaseLabel
                />
                {demo && (
                  <div className="grid grid-cols-2 gap-2">
                    {demo.phases.map((p, idx) => (
                      <div
                        key={p.label}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
                      >
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5DA3FF]">
                          {idx + 1}. {p.label}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-300">{p.cue}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="relative h-[340px] overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#0c162c] to-[#060b16]">
                <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
                  <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium text-slate-200">
                    <span className="h-2 w-2 rounded-full bg-[#2F80FF]" />
                    Primary
                  </span>
                  {exercise.secondaryMuscles.length > 0 && (
                    <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium text-slate-200">
                      <span className="h-2 w-2 rounded-full bg-sky-400" />
                      Secondary
                    </span>
                  )}
                </div>

                <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
                  {!use2D && (
                    <div className="flex overflow-hidden rounded-full border border-white/15 bg-[#091224]/80">
                      <button
                        onClick={() => flipView('front')}
                        className={`px-2 py-0.5 text-[10px] font-semibold ${
                          cameraPreset !== 'back' ? 'bg-[#2F80FF] text-white' : 'text-slate-400'
                        }`}
                      >
                        Front
                      </button>
                      <button
                        onClick={() => flipView('back')}
                        className={`px-2 py-0.5 text-[10px] font-semibold ${
                          cameraPreset === 'back' ? 'bg-[#2F80FF] text-white' : 'text-slate-400'
                        }`}
                      >
                        Back
                      </button>
                    </div>
                  )}
                  <button
                    onClick={() => setUse2D((v) => !v)}
                    className="rounded-full border border-white/15 bg-[#091224]/80 p-1.5 text-slate-300 hover:text-white"
                    title="Toggle 2D/3D"
                  >
                    {use2D ? <Box className="h-3.5 w-3.5 text-[#5DA3FF]" /> : <Layers className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {use2D ? (
                  <AnatomyFallback2D
                    selectedMuscleId={selectedMuscle}
                    primaryMuscleIds={exercise.primaryMuscles}
                    secondaryMuscleIds={exercise.secondaryMuscles}
                    onSelectMuscle={setSelectedMuscle}
                  />
                ) : (
                  <CanvasErrorBoundary>
                    <Suspense
                      fallback={
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">
                          Loading 3D activation view...
                        </div>
                      }
                    >
                      <LazyAnatomyScene
                        selectedMuscleId={selectedMuscle}
                        primaryMuscleIds={exercise.primaryMuscles}
                        secondaryMuscleIds={exercise.secondaryMuscles}
                        onSelectMuscle={setSelectedMuscle}
                        cameraPreset={cameraPreset}
                        cameraTrigger={cameraTrigger}
                      />
                    </Suspense>
                  </CanvasErrorBoundary>
                )}
              </div>
            )}
          </div>

          {/* Right column: Coaching cues, Breathing, Beginner Tips, Actions */}
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Sets × Reps
                </p>
                <p className="mt-1 font-display text-lg font-bold text-white">
                  {exercise.setsReps}
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Rest Duration
                </p>
                <p className="mt-1 font-display text-lg font-bold text-[#5DA3FF]">
                  {exercise.rest}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2F80FF]/25 bg-[#2F80FF]/[0.05] p-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7CB5FF]">
                <Info className="h-3.5 w-3.5" />
                Correct Technique
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{exercise.instructions}</p>
            </div>

            {demo && (
              <div className="rounded-2xl border border-sky-400/20 bg-sky-500/[0.05] p-3.5">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  <Wind className="h-3.5 w-3.5" />
                  Breathing Instructions
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {demo.breathingInstructions}
                </p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Common Mistakes
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{exercise.commonMistakes}</p>
              </div>
              <div className="rounded-2xl border border-[#10F5A0]/20 bg-[#10F5A0]/[0.05] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#10F5A0]">
                  <Repeat className="h-3.5 w-3.5" />
                  Alternative
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{exercise.alternative}</p>
              </div>
            </div>

            {demo && (
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#10F5A0]">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Beginner Tips
                </div>
                <ul className="space-y-1 text-xs text-slate-300">
                  {demo.beginnerTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#10F5A0]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Primary & Secondary Muscles */}
            <div className="space-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Primary:
                </span>
                {muscleMap.primary.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onClose();
                      onInspectMuscle(m.id);
                    }}
                    className="rounded-md border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-2 py-0.5 text-[11px] font-medium text-[#9bc9ff] hover:bg-[#2F80FF]/25 hover:text-white"
                  >
                    {m.name}
                  </button>
                ))}
              </div>
              {muscleMap.secondary.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Secondary:
                  </span>
                  {muscleMap.secondary.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        onClose();
                        onInspectMuscle(m.id);
                      }}
                      className="rounded-md border border-sky-400/25 bg-sky-400/[0.08] px-2 py-0.5 text-[11px] text-sky-200 hover:border-sky-400/50 hover:text-white"
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button onClick={() => onQuickLog(exercise)} className="btn-primary flex-1">
                <Plus className="h-4 w-4" />
                Log Set
              </button>
              <button
                onClick={() => onStartRest(exercise.restSeconds, `${exercise.name} Rest`)}
                className="btn-secondary flex-1"
              >
                <Timer className="h-4 w-4 text-[#5DA3FF]" />
                Rest {exercise.rest}
              </button>
              <button onClick={onClose} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
