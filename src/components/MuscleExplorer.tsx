import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Calendar,
  Dumbbell,
  Eye,
  Layers,
  RotateCcw,
  Tag,
} from 'lucide-react';
import { CanvasErrorBoundary } from '../three/CanvasErrorBoundary';
import type { CameraPreset } from '../three/AnatomyScene';
import { AnatomyFallback2D } from './AnatomyFallback2D';
import {
  ALL_GYM_EXERCISES,
  getExerciseDemo,
  getExercisesForMuscle,
  getRoutineById,
  MUSCLE_COVERAGE,
  WEEKLY_CALENDAR,
} from '../data/workbookData';
import { ExerciseDemoPlayer } from './ExerciseDemoPlayer';
import { GymExercise, MuscleCoverageEntry } from '../types/fitness';
import { hasWebGLSupport } from '../utilities/webgl';
import { cn } from '../utilities/cn';

const LazyAnatomyScene = lazy(() => import('../three/AnatomyScene'));

interface MuscleExplorerProps {
  selectedMuscleId?: string | null;
  highlightedMuscleIds?: string[];
  secondaryMuscleIds?: string[];
  onSelectMuscle?: (muscleId: string) => void;
  onInspectExercise?: (exercise: GymExercise) => void;
  compact?: boolean;
  heightClass?: string;
  showInspectorPanel?: boolean;
  showExerciseSelector?: boolean;
  title?: string;
  subtitle?: string;
}

const REGIONS: Array<'All' | MuscleCoverageEntry['region']> = [
  'All',
  'Lower Body',
  'Back',
  'Chest',
  'Shoulders',
  'Arms',
  'Core',
];

const QUICK_EXERCISE_IDS = [
  'gym-a-3', // Lat Pulldown
  'gym-a-1', // Goblet Squat
  'gym-a-10', // Plank
  'gym-b-1', // Romanian Deadlift
  'gym-a-2', // Dumbbell Bench Press
];

export const MuscleExplorer: React.FC<MuscleExplorerProps> = ({
  selectedMuscleId: controlledSelected,
  highlightedMuscleIds = [],
  secondaryMuscleIds: externalSecondary = [],
  onSelectMuscle,
  onInspectExercise,
  compact = false,
  heightClass = 'h-[480px]',
  showInspectorPanel = true,
  showExerciseSelector = false,
  title = 'Interactive 3D Muscle Anatomy',
  subtitle = 'Drag to rotate · Pinch/Scroll to zoom · Click any muscle region',
}) => {
  const [internalSelected, setInternalSelected] = useState<string>('quadriceps');
  const [regionFilter, setRegionFilter] = useState<'All' | MuscleCoverageEntry['region']>('All');
  const [activeExerciseId, setActiveExerciseId] = useState<string>('');
  const [autoRotate, setAutoRotate] = useState(compact);
  const [showLabels, setShowLabels] = useState(false);
  const [use2D, setUse2D] = useState<boolean>(() => !hasWebGLSupport());
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(compact ? 'reset' : 'front');
  const [cameraTrigger, setCameraTrigger] = useState(0);

  const activeId = controlledSelected !== undefined ? controlledSelected : internalSelected;

  const activeExercise = useMemo(
    () => ALL_GYM_EXERCISES.find((ex) => ex.id === activeExerciseId) ?? null,
    [activeExerciseId]
  );

  // If an exercise is chosen inside explorer, illuminate its exact primary/secondary muscles
  const effectivePrimary = useMemo(
    () => (activeExercise ? activeExercise.primaryMuscles : highlightedMuscleIds),
    [activeExercise, highlightedMuscleIds]
  );
  const effectiveSecondary = useMemo(
    () => (activeExercise ? activeExercise.secondaryMuscles : externalSecondary),
    [activeExercise, externalSecondary]
  );

  const handleSelect = (muscleId: string) => {
    setInternalSelected(muscleId);
    onSelectMuscle?.(muscleId);
  };

  const triggerCamera = (preset: CameraPreset) => {
    setAutoRotate(false);
    setCameraPreset(preset);
    setCameraTrigger((n) => n + 1);
  };

  const handleSelectExercise = (exId: string) => {
    setActiveExerciseId(exId);
    const ex = ALL_GYM_EXERCISES.find((e) => e.id === exId);
    if (!ex) return;
    if (ex.primaryMuscles.length > 0) {
      handleSelect(ex.primaryMuscles[0]);
      const primaryMeta = MUSCLE_COVERAGE.find((m) => m.id === ex.primaryMuscles[0]);
      if (primaryMeta?.viewSide === 'back') triggerCamera('back');
      else triggerCamera('front');
    }
  };

  const activeMuscle = useMemo(
    () => MUSCLE_COVERAGE.find((m) => m.id === activeId) ?? MUSCLE_COVERAGE[0],
    [activeId]
  );

  const mappedExercises = useMemo(
    () => getExercisesForMuscle(activeMuscle.id),
    [activeMuscle.id]
  );

  const weeklyCoverage = useMemo(() => {
    const primarySets = mappedExercises.primary.reduce((sum, e) => sum + e.targetSets, 0);
    const secondarySets = mappedExercises.secondary.reduce((sum, e) => sum + e.targetSets, 0);
    return {
      primarySets,
      secondarySets,
      totalSets: primarySets + secondarySets,
      sessionsPerWeek: activeMuscle.trainingDays.length,
    };
  }, [mappedExercises, activeMuscle.trainingDays.length]);

  const filteredMuscles = useMemo(() => {
    if (regionFilter === 'All') return MUSCLE_COVERAGE;
    return MUSCLE_COVERAGE.filter((m) => m.region === regionFilter);
  }, [regionFilter]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  return (
    <div className={cn('glass-panel overflow-hidden rounded-2xl', !compact && 'p-5')}>
      {/* Header & Camera Controls */}
      <div className={cn('flex flex-wrap items-center justify-between gap-3', compact ? 'px-5 pt-5 pb-3' : 'mb-4')}>
        <div>
          <h3 className="font-display text-base font-bold text-white">{title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!use2D && (
            <>
              {(
                [
                  { id: 'front', label: 'Front' },
                  { id: 'back', label: 'Back' },
                  { id: 'left', label: 'Left' },
                  { id: 'right', label: 'Right' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  onClick={() => triggerCamera(v.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors',
                    cameraPreset === v.id && !autoRotate
                      ? 'border-[#2F80FF]/50 bg-[#2F80FF]/18 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-[#2F80FF]/40 hover:text-white'
                  )}
                >
                  {v.label}
                </button>
              ))}
              <button
                onClick={() => setShowLabels((v) => !v)}
                title="Toggle muscle labels"
                className={cn(
                  'rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors',
                  showLabels
                    ? 'border-[#10F5A0]/45 bg-[#10F5A0]/15 text-[#10F5A0]'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:text-white'
                )}
              >
                <Tag className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => triggerCamera('reset')}
                title="Reset camera view"
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-[#2F80FF]/40 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          <button
            onClick={() => setUse2D((v) => !v)}
            title={use2D ? 'Switch to 3D view' : 'Switch to lightweight 2D view'}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-[#2F80FF]/40 hover:text-white"
          >
            {use2D ? <Box className="h-3.5 w-3.5 text-[#5DA3FF]" /> : <Layers className="h-3.5 w-3.5 text-slate-300" />}
            <span>{use2D ? '3D' : '2D'}</span>
          </button>
        </div>
      </div>

      {/* Optional Exercise Activation Bar (connects 3D directly to workbook exercises) */}
      {showExerciseSelector && !compact && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.07] bg-[#091122]/75 p-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Activate by Exercise:
          </span>
          <select
            value={activeExerciseId}
            onChange={(e) => handleSelectExercise(e.target.value)}
            className="rounded-lg border border-white/15 bg-[#0D1629] px-3 py-1.5 text-xs font-medium text-white focus:border-[#2F80FF] focus:outline-none"
          >
            <option value="">All Program Muscles</option>
            {ALL_GYM_EXERCISES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} (Workout {ex.routineId})
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_EXERCISE_IDS.map((id) => {
              const ex = ALL_GYM_EXERCISES.find((e) => e.id === id);
              if (!ex) return null;
              const isSelected = activeExerciseId === ex.id;
              return (
                <button
                  key={id}
                  onClick={() => handleSelectExercise(isSelected ? '' : ex.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors',
                    isSelected
                      ? 'border-[#2F80FF]/60 bg-[#2F80FF]/20 text-white'
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-[#2F80FF]/35 hover:text-white'
                  )}
                >
                  {ex.name.replace(' (DB)', '')}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional Active Exercise Demonstration Banner (links 3D Explorer <-> Demo System) */}
      {showExerciseSelector && !compact && activeExercise && (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#2F80FF]/25 bg-[#091326]/90 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <ExerciseDemoPlayer
              demo={getExerciseDemo(activeExercise.id)}
              exerciseName={activeExercise.name}
              compact
            />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7CB5FF]">
                {getRoutineById(activeExercise.routineId).day} · Workout {activeExercise.routineId}
              </p>
              <h4 className="font-display text-sm font-bold text-white">
                {activeExercise.name}
              </h4>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {activeExercise.setsReps} · Rest {activeExercise.rest} · Highlighting primary &amp; secondary muscles on 3D model
              </p>
            </div>
          </div>
          <button
            onClick={() => onInspectExercise?.(activeExercise)}
            className="btn-secondary shrink-0 text-xs"
          >
            Watch Demonstration
          </button>
        </div>
      )}

      <div className={cn('grid gap-5', showInspectorPanel && !compact ? 'xl:grid-cols-[1.2fr_1fr]' : 'grid-cols-1')}>
        {/* 3D / 2D Canvas Viewport */}
        <div
          className={cn(
            'relative overflow-hidden border border-white/[0.07] bg-gradient-to-b from-[#0b152a] via-[#070d19] to-[#050912]',
            compact ? 'mx-5 mb-4 rounded-xl' : 'rounded-2xl',
            heightClass
          )}
        >
          {/* Legend pill */}
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
            <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium text-slate-200">
              <span className="h-2 w-2 rounded-full bg-[#10F5A0]" />
              Selected
            </span>
            {effectivePrimary.length > 0 && (
              <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium text-slate-200">
                <span className="h-2 w-2 rounded-full bg-[#2F80FF]" />
                Primary
              </span>
            )}
            {effectiveSecondary.length > 0 && (
              <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium text-slate-200">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                Secondary
              </span>
            )}
          </div>

          {/* Front/Back floating toggle pill */}
          {!use2D && (
            <div className="absolute right-3 top-3 z-10 flex overflow-hidden rounded-full border border-white/15 bg-[#0A1224]/80 backdrop-blur-md">
              <button
                onClick={() => triggerCamera('front')}
                className={cn(
                  'px-2.5 py-1 text-[10px] font-semibold transition-colors',
                  cameraPreset !== 'back' ? 'bg-[#2F80FF] text-white' : 'text-slate-400 hover:text-white'
                )}
              >
                Front
              </button>
              <button
                onClick={() => triggerCamera('back')}
                className={cn(
                  'px-2.5 py-1 text-[10px] font-semibold transition-colors',
                  cameraPreset === 'back' ? 'bg-[#2F80FF] text-white' : 'text-slate-400 hover:text-white'
                )}
              >
                Back
              </button>
            </div>
          )}

          {/* Active muscle / exercise badge */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-10">
            <div className="glass-pill rounded-xl px-3 py-1.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {activeExercise ? `Exercise: ${activeExercise.name}` : activeMuscle.region}
              </p>
              <p className="font-display text-xs font-bold text-[#10F5A0]">
                {activeMuscle.name}
              </p>
            </div>
          </div>

          {use2D ? (
            <AnatomyFallback2D
              selectedMuscleId={activeId}
              primaryMuscleIds={effectivePrimary}
              secondaryMuscleIds={effectiveSecondary}
              onSelectMuscle={handleSelect}
            />
          ) : (
            <CanvasErrorBoundary
              fallbackMessage="WebGL is unavailable on this device. Switch to 2D mode above to inspect all 22 muscle groups interactively."
            >
              <Suspense
                fallback={
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-slate-400">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#2F80FF] border-t-transparent" />
                    <span>Loading interactive 3D anatomy...</span>
                  </div>
                }
              >
                <LazyAnatomyScene
                  selectedMuscleId={activeId}
                  primaryMuscleIds={effectivePrimary}
                  secondaryMuscleIds={effectiveSecondary}
                  onSelectMuscle={handleSelect}
                  autoRotateSlow={autoRotate}
                  showLabels={showLabels}
                  cameraPreset={cameraPreset}
                  cameraTrigger={cameraTrigger}
                />
              </Suspense>
            </CanvasErrorBoundary>
          )}
        </div>

        {/* Side Muscle Inspector */}
        {showInspectorPanel && !compact && (
          <div className="flex flex-col gap-4">
            {/* Active muscle detail */}
            <div className="rounded-2xl border border-[#10F5A0]/25 bg-gradient-to-br from-[#0F1B30] to-[#0B1222] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#5DA3FF]">
                    {activeMuscle.region} · {activeMuscle.role}
                  </span>
                  <h4 className="mt-1 font-display text-xl font-bold text-white">
                    {activeMuscle.name}
                  </h4>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#10F5A0]/30 bg-[#10F5A0]/10 px-2.5 py-1 text-[10px] font-semibold text-[#10F5A0]">
                  <Eye className="h-3 w-3" />
                  {activeMuscle.viewSide.toUpperCase()}
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                {activeMuscle.description}
              </p>

              {/* Weekly Training Coverage metrics */}
              <div className="mt-3.5 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5 text-center">
                  <p className="font-mono text-sm font-bold text-[#10F5A0]">
                    {weeklyCoverage.sessionsPerWeek}×/wk
                  </p>
                  <p className="text-[10px] text-slate-400">Frequency</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5 text-center">
                  <p className="font-mono text-sm font-bold text-[#5DA3FF]">
                    {weeklyCoverage.primarySets}
                  </p>
                  <p className="text-[10px] text-slate-400">Primary Sets</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5 text-center">
                  <p className="font-mono text-sm font-bold text-sky-300">
                    {weeklyCoverage.secondarySets}
                  </p>
                  <p className="text-[10px] text-slate-400">Assist Sets</p>
                </div>
              </div>

              {/* Training days mini strip */}
              <div className="mt-3 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#5DA3FF]" />
                <div className="flex flex-wrap gap-1">
                  {WEEKLY_CALENDAR.map((d) => {
                    const hit = activeMuscle.trainingDays.includes(d.dayShort);
                    return (
                      <span
                        key={d.dayShort}
                        className={cn(
                          'rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                          hit
                            ? 'bg-[#2F80FF]/25 text-[#9bc9ff] border border-[#2F80FF]/40'
                            : 'bg-white/[0.03] text-slate-500'
                        )}
                      >
                        {d.dayShort}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic primary & secondary exercise mappings */}
              <div className="mt-4 space-y-3">
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7CB5FF]">
                    <Dumbbell className="h-3 w-3" />
                    Primary Target ({mappedExercises.primary.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {mappedExercises.primary.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => {
                          handleSelectExercise(ex.id);
                          onInspectExercise?.(ex);
                        }}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors',
                          activeExerciseId === ex.id
                            ? 'border-[#10F5A0]/50 bg-[#10F5A0]/15 text-white'
                            : 'border-[#2F80FF]/35 bg-[#2F80FF]/12 text-[#c5ddff] hover:border-[#2F80FF]/60 hover:text-white'
                        )}
                      >
                        {ex.name} · {ex.routineId}
                      </button>
                    ))}
                  </div>
                </div>

                {mappedExercises.secondary.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Secondary / Stabiliser ({mappedExercises.secondary.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {mappedExercises.secondary.map((ex) => (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => {
                            handleSelectExercise(ex.id);
                            onInspectExercise?.(ex);
                          }}
                          className={cn(
                            'rounded-lg border px-2.5 py-1 text-[11px] transition-colors',
                            activeExerciseId === ex.id
                              ? 'border-sky-400/55 bg-sky-400/20 text-white'
                              : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-sky-400/40 hover:text-white'
                          )}
                        >
                          {ex.name} · {ex.routineId}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Region filter & clickable list */}
            <div className="flex-1 rounded-2xl border border-white/[0.07] bg-[#0A1020]/70 p-4">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {REGIONS.map((region) => (
                  <button
                    key={region}
                    onClick={() => setRegionFilter(region)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors',
                      regionFilter === region
                        ? 'bg-[#2F80FF] text-white'
                        : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white'
                    )}
                  >
                    {region}
                  </button>
                ))}
              </div>

              <div className="grid max-h-[195px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredMuscles.map((muscle) => {
                  const isSel = muscle.id === activeId;
                  const isPri = effectivePrimary.includes(muscle.id);
                  const isSec = effectiveSecondary.includes(muscle.id);
                  return (
                    <button
                      key={muscle.id}
                      onClick={() => {
                        setActiveExerciseId('');
                        handleSelect(muscle.id);
                        if (muscle.viewSide === 'back') triggerCamera('back');
                        else if (muscle.viewSide === 'front') triggerCamera('front');
                      }}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-all',
                        isSel
                          ? 'border-[#10F5A0]/45 bg-[#10F5A0]/12 font-semibold text-white'
                          : isPri
                          ? 'border-[#2F80FF]/35 bg-[#2F80FF]/10 text-slate-100'
                          : isSec
                          ? 'border-sky-400/25 bg-sky-400/[0.06] text-slate-200'
                          : 'border-white/[0.06] bg-white/[0.02] text-slate-300 hover:border-[#2F80FF]/35 hover:text-white'
                      )}
                    >
                      <span className="truncate">{muscle.name}</span>
                      <span
                        className={cn(
                          'ml-2 h-1.5 w-1.5 shrink-0 rounded-full',
                          isSel
                            ? 'bg-[#10F5A0]'
                            : isPri
                            ? 'bg-[#2F80FF]'
                            : isSec
                            ? 'bg-sky-400'
                            : 'bg-slate-600'
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
