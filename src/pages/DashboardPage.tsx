import React, { lazy, Suspense, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Dumbbell,
  Footprints,
  Route,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { DayOfWeek, NavPageId } from '../types/fitness';
import { getWeekPlan, WEEKLY_CALENDAR } from '../data/workbookData';
import {
  formatDistance,
  formatReadableDate,
  formatShortDate,
  formatWeight,
  getGreeting,
  getTodayDayOfWeek,
} from '../utilities/dateUtils';
import { getStrengthVolumeSummary } from '../utilities/analytics';
import { hasWebGLSupport } from '../utilities/webgl';
import { CanvasErrorBoundary } from '../three/CanvasErrorBoundary';
import { MetricCard } from '../components/MetricCard';
import { WorkoutCard } from '../components/WorkoutCard';
import { RecoveryCard } from '../components/RecoveryCard';
import { RecoveryRecommendationBanner } from '../components/RecoveryRecommendationBanner';
import { ProgressRing } from '../components/ProgressRing';
import { MuscleExplorer } from '../components/MuscleExplorer';
import { WeeklyCalendar } from '../components/WeeklyCalendar';

const LazyActivityRings3D = lazy(() => import('../three/ActivityRings3D'));

interface DashboardPageProps {
  onNavigate: (page: NavPageId, options?: { day?: DayOfWeek; muscleId?: string; gymTab?: 'A' | 'B' | 'C' }) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { data, kpis, achievements, recoveryRecommendation, toggleDaySessionComplete, setWeeklyAchievement } = useFitnessStore();
  const [muscleMapMode, setMuscleMapMode] = useState<'today' | 'week'>('today');
  const unlockedAchievements = achievements.filter((a) => a.unlocked).length;
  const todayDay = getTodayDayOfWeek();
  const weekNumber = data.preferences.currentWeek;

  const todayPlan = useMemo(
    () => WEEKLY_CALENDAR.find((w) => w.day === todayDay) ?? WEEKLY_CALENDAR[0],
    [todayDay]
  );

  const completedDays = useMemo(
    () =>
      new Set<DayOfWeek>(
        data.completedSessions
          .filter((s) => s.weekNumber === weekNumber)
          .map((s) => s.day)
      ),
    [data.completedSessions, weekNumber]
  );

  const todayHighlightMuscles = useMemo(() => todayPlan.focusMuscles, [todayPlan]);

  const weeklyTrainedMuscles = useMemo(() => {
    const trained = new Set<string>();
    WEEKLY_CALENDAR.forEach((item) => {
      if (completedDays.has(item.day)) {
        item.focusMuscles.forEach((m) => trained.add(m));
      }
    });
    return Array.from(trained);
  }, [completedDays]);

  const strengthSummary = useMemo(
    () => getStrengthVolumeSummary(data, weekNumber),
    [data, weekNumber]
  );

  const recentHistory = useMemo(
    () => data.completedSessions.slice(0, 6),
    [data.completedSessions]
  );

  const weekPlan = getWeekPlan(weekNumber);
  const phaseLabel = weekPlan.phaseName;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#2F80FF]/18 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[#10F5A0]/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2F80FF]/30 bg-[#2F80FF]/12 px-3 py-1 text-xs font-semibold text-[#7CB5FF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                Week {weekNumber} of 12 · {phaseLabel} Phase
                {weekPlan.isDeload ? ' (Deload Week)' : ''}
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {getGreeting()}, {data.preferences.athleteName}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {formatReadableDate()} · Today is <span className="font-semibold text-slate-200">{todayPlan.sessionType}</span> ({todayPlan.focus})
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={() => onNavigate('daily-tracker', { day: todayDay })}
                className="btn-primary"
              >
                Open Today&apos;s Checklist
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() =>
                  todayPlan.category === 'gym'
                    ? onNavigate('gym-workouts', { gymTab: todayPlan.gymRoutineId })
                    : onNavigate('outdoor-cardio', { day: todayDay })
                }
                className="btn-secondary"
              >
                View Routine Details
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#080F1E]/75 p-4 text-center sm:flex-row sm:gap-5 sm:p-5 sm:text-left">
            {hasWebGLSupport() ? (
              <CanvasErrorBoundary>
                <Suspense
                  fallback={
                    <ProgressRing
                      value={kpis.weeklyConsistencyPct}
                      size={116}
                      strokeWidth={9}
                      color={kpis.weeklyConsistencyPct >= 100 ? '#10F5A0' : '#2F80FF'}
                      label={`${kpis.weeklyConsistencyPct}%`}
                      sublabel="Weekly"
                    />
                  }
                >
                  <LazyActivityRings3D
                    consistencyPct={kpis.weeklyConsistencyPct}
                    cardioCompleted={kpis.cardioCompleted}
                    gymCompleted={kpis.gymCompleted}
                    className="h-[118px] w-[118px]"
                  />
                </Suspense>
              </CanvasErrorBoundary>
            ) : (
              <ProgressRing
                value={kpis.weeklyConsistencyPct}
                size={112}
                strokeWidth={9}
                color={kpis.weeklyConsistencyPct >= 100 ? '#10F5A0' : '#2F80FF'}
                label={`${kpis.weeklyConsistencyPct}%`}
                sublabel="Weekly"
              />
            )}
            <div className="min-w-0 space-y-1.5 text-xs">
              <p className="font-display text-sm font-bold text-white">3D Activity Rings</p>
              <p className="flex items-center justify-center gap-1.5 text-slate-400 sm:justify-start">
                <span className="h-2 w-2 rounded-full bg-[#10F5A0]" />
                Training Days:{' '}
                <span className="font-mono font-semibold text-white">
                  {kpis.totalDaysCompleted} / {kpis.totalDaysTarget}
                </span>
              </p>
              <p className="flex items-center justify-center gap-1.5 text-slate-400 sm:justify-start">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                Cardio:{' '}
                <span className="font-mono font-semibold text-sky-300">
                  {kpis.cardioCompleted} / 4
                </span>
              </p>
              <p className="flex items-center justify-center gap-1.5 text-slate-400 sm:justify-start">
                <span className="h-2 w-2 rounded-full bg-[#2F80FF]" />
                Gym:{' '}
                <span className="font-mono font-semibold text-[#7CB5FF]">
                  {kpis.gymCompleted} / 3
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recovery-Aware Session Guidance (shown once user logs wellness) */}
      {recoveryRecommendation.status !== 'unlogged' && (
        <RecoveryRecommendationBanner recommendation={recoveryRecommendation} />
      )}

      {/* KPI Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Cardio Sessions"
          value={kpis.cardioCompleted}
          target="/ 4"
          subtitle="Mon · Wed · Fri · Sun"
          icon={Footprints}
          accent="cyan"
          progressPct={(kpis.cardioCompleted / 4) * 100}
          onClick={() => onNavigate('outdoor-cardio')}
        />
        <MetricCard
          title="Gym Sessions"
          value={kpis.gymCompleted}
          target="/ 3"
          subtitle="Full Body A · B · C"
          icon={Dumbbell}
          accent="blue"
          progressPct={(kpis.gymCompleted / 3) * 100}
          onClick={() => onNavigate('gym-workouts')}
        />
        <MetricCard
          title="Training Consistency"
          value={`${kpis.weeklyConsistencyPct}%`}
          target="Target 100%"
          subtitle={`${kpis.totalDaysCompleted} of 7 days completed`}
          icon={TrendingUp}
          accent={kpis.weeklyConsistencyPct >= 70 ? 'green' : 'blue'}
          progressPct={kpis.weeklyConsistencyPct}
          onClick={() => onNavigate('progress-analytics')}
        />
        <MetricCard
          title="Running Distance"
          value={formatDistance(kpis.runningDistanceKm, data.preferences.distanceUnit)}
          subtitle={`Target: ${kpis.runningTargetLabel}`}
          icon={Route}
          accent="green"
          progressPct={Math.min(100, (kpis.runningDistanceKm / 12.5) * 100)}
          onClick={() => onNavigate('outdoor-cardio')}
        />
      </div>

      {/* Central Hero Grid: Today's Workout + Interactive 3D Anatomy */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <WorkoutCard
            title={todayPlan.sessionType}
            subtitle={todayPlan.focus}
            dayLabel={`Today · ${todayPlan.day}`}
            category={todayPlan.category}
            duration={todayPlan.duration}
            intensity={todayPlan.intensity}
            notes={todayPlan.notes}
            targetBadge={
              todayPlan.targetDistanceKm
                ? `${todayPlan.targetDistanceKm.min}-${todayPlan.targetDistanceKm.max} km`
                : `Routine ${todayPlan.gymRoutineId}`
            }
            completed={completedDays.has(todayDay)}
            onToggleComplete={() => toggleDaySessionComplete(todayDay)}
            onOpen={() => onNavigate('daily-tracker', { day: todayDay })}
            actionLabel="Start Workout"
          />

          {/* Strength Training Summary matching Sheet 10 */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Strength Training Summary
                </h3>
                <p className="text-xs text-slate-400">
                  Key lifts &amp; volume tracked from Gym Workouts
                </p>
              </div>
              <button
                onClick={() => onNavigate('gym-workouts')}
                className="text-xs font-medium text-[#5DA3FF] hover:text-white transition-colors"
              >
                Log lifts →
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Squat Weight', value: formatWeight(kpis.squatWeightKg, data.preferences.weightUnit), note: 'Progressive' },
                { label: 'Press / Bench', value: formatWeight(kpis.pressBenchWeightKg, data.preferences.weightUnit), note: 'Progressive' },
                { label: 'Row / Pull', value: formatWeight(kpis.rowPullWeightKg, data.preferences.weightUnit), note: 'Progressive' },
              ].map((lift) => (
                <div
                  key={lift.label}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                >
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    {lift.label}
                  </p>
                  <p className="mt-1.5 font-display text-xl font-bold text-white">
                    {lift.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Target: {lift.note}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#080F1E]/70 px-4 py-2.5 text-xs">
              <span className="text-slate-400">
                Week {weekNumber} logged sets:{' '}
                <strong className="font-mono text-white">{strengthSummary.totalSets}</strong>
              </span>
              <span className="text-slate-400">
                Volume:{' '}
                <strong className="font-mono text-[#5DA3FF]">
                  {strengthSummary.totalVolumeKg.toLocaleString()} kg
                </strong>
              </span>
              <span className="text-slate-400">
                Avg form:{' '}
                <strong className="font-mono text-[#10F5A0]">
                  {strengthSummary.avgForm !== null ? `${strengthSummary.avgForm} / 5` : '—'}
                </strong>
              </span>
            </div>
          </div>

          {/* Weekly Achievement note */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#10F5A0]" />
                <h3 className="font-display text-sm font-semibold text-white">
                  Week {weekNumber} Achievement
                </h3>
              </div>
              <button
                onClick={() => onNavigate('progress-analytics')}
                className="text-[11px] font-semibold text-[#10F5A0] hover:underline"
              >
                {unlockedAchievements}/{achievements.length} badges →
              </button>
            </div>
            <input
              type="text"
              value={kpis.weeklyAchievement}
              onChange={(e) => setWeeklyAchievement(e.target.value)}
              placeholder="Write your milestone or win for this week..."
              className="input-field mt-3"
            />
          </div>
        </div>

        {/* Central Interactive 3D Visualization */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              3D Muscle Highlight Mode
            </span>
            <div className="flex overflow-hidden rounded-lg border border-white/10 bg-[#080F1E] p-0.5">
              <button
                onClick={() => setMuscleMapMode('today')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  muscleMapMode === 'today' ? 'bg-[#2F80FF] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Today&apos;s Focus
              </button>
              <button
                onClick={() => setMuscleMapMode('week')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  muscleMapMode === 'week' ? 'bg-[#2F80FF] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Week Trained ({weeklyTrainedMuscles.length})
              </button>
            </div>
          </div>

          <MuscleExplorer
            compact
            showInspectorPanel={false}
            highlightedMuscleIds={
              muscleMapMode === 'week' ? weeklyTrainedMuscles : todayHighlightMuscles
            }
            heightClass="h-[372px]"
            title="3D Target Muscle Map"
            subtitle={
              muscleMapMode === 'week'
                ? weeklyTrainedMuscles.length > 0
                  ? `Highlighting ${weeklyTrainedMuscles.length} muscle groups trained in Week ${weekNumber}`
                  : 'Complete a session this week to illuminate trained muscles'
                : `Highlighting ${todayPlan.sessionType} focus · Drag to rotate`
            }
            onSelectMuscle={(id) => onNavigate('muscle-explorer', { muscleId: id })}
          />
          <button
            onClick={() => onNavigate('muscle-explorer')}
            className="btn-secondary w-full"
          >
            Explore Full 3D Anatomy &amp; 22 Muscle Groups
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Compact 7-day strip */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              7-Day Hybrid Calendar
            </h3>
            <p className="text-xs text-slate-400">
              Click any day to open its checklist, or check it off directly
            </p>
          </div>
          <button
            onClick={() => onNavigate('weekly-planner')}
            className="text-xs font-medium text-[#5DA3FF] hover:text-white transition-colors"
          >
            Full planner →
          </button>
        </div>
        <WeeklyCalendar
          compact
          todayDay={todayDay}
          completedDays={completedDays}
          onSelectDay={(day) => onNavigate('daily-tracker', { day })}
          onToggleComplete={(day) => toggleDaySessionComplete(day)}
        />
      </div>

      {/* Bottom row: Recovery Indicators + Recent Workout History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecoveryCard
          sleepQuality={kpis.avgSleepQuality}
          muscleSoreness={kpis.avgMuscleSoreness}
          energyLevel={kpis.avgEnergyLevel}
          onLogClick={() => onNavigate('warmup-recovery')}
        />

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-white">
                Recent Workout History
              </h3>
              <p className="text-xs text-slate-400">
                Completed sessions recorded in local storage
              </p>
            </div>
            <button
              onClick={() => onNavigate('progress-analytics')}
              className="text-xs font-medium text-[#5DA3FF] hover:text-white transition-colors"
            >
              Analytics →
            </button>
          </div>

          {recentHistory.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-10 text-center">
              <CheckCircle2 className="h-7 w-7 text-slate-600" />
              <p className="mt-2 text-sm font-medium text-slate-300">No completed workouts yet</p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Mark today&apos;s session complete or log a cardio run to build your training history.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {recentHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        item.category === 'cardio'
                          ? 'bg-sky-400/15 text-sky-300'
                          : 'bg-[#2F80FF]/15 text-[#5DA3FF]'
                      }`}
                    >
                      {item.category === 'cardio' ? (
                        <Footprints className="h-4 w-4" />
                      ) : (
                        <Dumbbell className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {item.sessionType} · {item.day}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        Week {item.weekNumber} · {formatShortDate(item.date)}
                        {item.notes ? ` · ${item.notes}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {item.distanceKm ? (
                      <span className="font-mono text-xs font-semibold text-[#10F5A0]">
                        {formatDistance(item.distanceKm, data.preferences.distanceUnit)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#10F5A0]/12 px-2 py-0.5 text-[10px] font-semibold text-[#10F5A0]">
                        Done
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
