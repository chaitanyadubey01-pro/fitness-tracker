import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Database,
  Dumbbell,
  Footprints,
  HeartPulse,
  Lock,
  TrendingUp,
} from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import {
  getDailyActivitySeries,
  getExerciseProgressionSeries,
  getMonthlySeries,
  getStrengthVolumeSummary,
  getWeeklyCompletionSeries,
} from '../utilities/analytics';
import {
  ALL_GYM_EXERCISES,
  DASHBOARD_METRICS_CONFIG,
  WEEKLY_PROGRESS_SECTIONS,
} from '../data/workbookData';
import { formatDistance, formatWeight } from '../utilities/dateUtils';
import { MetricCard } from '../components/MetricCard';
import { ProgressChart } from '../components/ProgressChart';
import { cn } from '../utilities/cn';

export const ProgressAnalyticsPage: React.FC = () => {
  const { data, kpis, achievements, loadSamplePreviewData } = useFitnessStore();
  const weekNumber = data.preferences.currentWeek;

  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(ALL_GYM_EXERCISES[0].id);

  const weeklySeries = useMemo(() => getWeeklyCompletionSeries(data), [data]);
  const monthlySeries = useMemo(() => getMonthlySeries(data), [data]);
  const dailySeries = useMemo(() => getDailyActivitySeries(data, weekNumber), [data, weekNumber]);
  const exerciseSeries = useMemo(
    () => getExerciseProgressionSeries(data, selectedExerciseId),
    [data, selectedExerciseId]
  );
  const strengthSummary = useMemo(
    () => getStrengthVolumeSummary(data, weekNumber),
    [data, weekNumber]
  );

  const activeSeries = timeframe === 'weekly' ? weeklySeries : monthlySeries;
  const recoverySeries = timeframe === 'weekly' ? dailySeries : monthlySeries;

  const hasAnyLogs =
    data.completedSessions.length > 0 ||
    data.gymLogs.length > 0 ||
    data.cardioLogs.length > 0 ||
    data.recoveryLogs.length > 0;

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Header & Weekly / Monthly Filter */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Progress Analytics</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            8 interactive visualizations powered strictly by your persisted workout data
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex overflow-hidden rounded-xl border border-white/15 bg-[#080F1E] p-0.5">
            {(['weekly', 'monthly'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={cn(
                  'rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                  timeframe === tf ? 'bg-[#2F80FF] text-white' : 'text-slate-400 hover:text-white'
                )}
              >
                {tf}
              </button>
            ))}
          </div>

          {!hasAnyLogs && (
            <button onClick={loadSamplePreviewData} className="btn-secondary">
              <Database className="h-4 w-4 text-[#5DA3FF]" />
              Load Sample Preview
            </button>
          )}
        </div>
      </div>

      {/* Top KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Weekly Consistency"
          value={`${kpis.weeklyConsistencyPct}%`}
          subtitle={`${kpis.totalDaysCompleted} / 7 sessions completed`}
          icon={TrendingUp}
          accent="green"
          progressPct={kpis.weeklyConsistencyPct}
        />
        <MetricCard
          title="Cardio Distance"
          value={formatDistance(kpis.runningDistanceKm, data.preferences.distanceUnit)}
          subtitle={`Week ${weekNumber} cumulative`}
          icon={Footprints}
          accent="cyan"
        />
        <MetricCard
          title="Gym Volume Logged"
          value={`${strengthSummary.totalVolumeKg.toLocaleString()} kg`}
          subtitle={`${strengthSummary.totalSets} sets · ${strengthSummary.exercisesLogged} entries`}
          icon={Dumbbell}
          accent="blue"
        />
        <MetricCard
          title="Achievements Unlocked"
          value={`${unlockedCount} / ${achievements.length}`}
          subtitle="Consistency milestones"
          icon={Award}
          accent="amber"
          progressPct={(unlockedCount / achievements.length) * 100}
        />
      </div>

      {/* Charts Grid (1–7) */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* 1. Weekly Cardio Sessions */}
        <ProgressChart
          title={timeframe === 'weekly' ? '1. Weekly Cardio Sessions' : '1. Monthly Cardio Sessions'}
          subtitle={timeframe === 'weekly' ? 'Completed cardio sessions (target: 4/week)' : 'Total cardio sessions per 4-week block'}
          type="bar"
          data={activeSeries}
          xKey="label"
          series={[{ key: 'cardio', name: 'Cardio Sessions', color: '#38BDF8' }]}
          emptyMessage="Complete or log cardio sessions to see your cardio consistency chart."
        />

        {/* 2. Weekly Gym Sessions */}
        <ProgressChart
          title={timeframe === 'weekly' ? '2. Weekly Gym Sessions' : '2. Monthly Gym Sessions'}
          subtitle={timeframe === 'weekly' ? 'Completed full-body gym sessions (target: 3/week)' : 'Total gym sessions per 4-week block'}
          type="bar"
          data={activeSeries}
          xKey="label"
          series={[{ key: 'gym', name: 'Gym Sessions', color: '#2F80FF' }]}
          emptyMessage="Complete Gym A, B, or C workouts to track your strength attendance."
        />

        {/* 3. Running Distance Over Time */}
        <ProgressChart
          title="3. Running Distance Over Time"
          subtitle={`Cumulative distance logged (${timeframe})`}
          type="area"
          data={activeSeries}
          xKey="label"
          unitSuffix=" km"
          series={[{ key: 'distanceKm', name: 'Distance (km)', color: '#10F5A0' }]}
          emptyMessage="Log outdoor cardio runs with manual distance entry to track distance progression."
        />

        {/* 4. Running Duration Over Time */}
        <ProgressChart
          title="4. Running Duration Over Time"
          subtitle={`Total outdoor cardio minutes (${timeframe})`}
          type="bar"
          data={activeSeries}
          xKey="label"
          unitSuffix=" min"
          series={[{ key: 'durationMin', name: 'Duration (min)', color: '#60A5FA' }]}
          emptyMessage="Log cardio session durations (or apply from the live stopwatch) to populate this chart."
        />

        {/* 5. Strength Progression by Exercise */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Select Exercise for Chart 5
            </span>
            <select
              value={selectedExerciseId}
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#0A1120] px-3 py-1.5 text-xs font-medium text-white focus:border-[#2F80FF] focus:outline-none"
            >
              {ALL_GYM_EXERCISES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} (Workout {ex.routineId})
                </option>
              ))}
            </select>
          </div>
          <ProgressChart
            title="5. Strength Progression by Exercise"
            subtitle="Recorded weight progression over time (kg)"
            type="area"
            data={exerciseSeries}
            xKey="label"
            unitSuffix=" kg"
            series={[{ key: 'weightKg', name: 'Weight (kg)', color: '#10F5A0' }]}
            emptyMessage="Log sets for this exercise inside Gym Workouts to chart weight progression."
          />
        </div>

        {/* 6. Workout Consistency */}
        <ProgressChart
          title="6. Workout Consistency"
          subtitle={timeframe === 'weekly' ? 'Percentage of 7 planned weekly days completed' : 'Percentage of 28 planned monthly days completed'}
          type="area"
          data={activeSeries}
          xKey="label"
          unitSuffix="%"
          series={[{ key: 'consistency', name: 'Consistency %', color: '#2F80FF' }]}
          emptyMessage="Complete sessions in your weekly plan to build your consistency curve."
        />

        {/* 7. Recovery Trends */}
        <div className="xl:col-span-2">
          <ProgressChart
            title="7. Recovery Trends"
            subtitle={
              timeframe === 'weekly'
                ? `Daily sleep quality, energy level, and muscle soreness for Week ${weekNumber} (1-5)`
                : 'Monthly average sleep quality, energy level, and muscle soreness (1-5)'
            }
            type="area"
            data={recoverySeries}
            xKey="label"
            series={[
              { key: 'sleep', name: 'Sleep Quality', color: '#2F80FF' },
              { key: 'energy', name: 'Energy Level', color: '#10F5A0' },
              { key: 'soreness', name: 'Muscle Soreness', color: '#F59E0B' },
            ]}
            emptyMessage="Log daily recovery check-ins in Warm-up & Recovery to visualize recovery balance."
          />
        </div>
      </div>

      {/* 8. Consistency Achievements Grid */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#10F5A0]" />
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                8. Monthly &amp; Program Achievements
              </h3>
              <p className="text-xs text-slate-400">
                Milestones focused strictly on consistency, habit building, and logged effort
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#10F5A0]/30 bg-[#10F5A0]/12 px-3 py-1 text-xs font-semibold text-[#10F5A0]">
            {unlockedCount} / {achievements.length} Unlocked
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {achievements.map((ach) => {
            const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));
            return (
              <div
                key={ach.id}
                className={cn(
                  'rounded-2xl border p-4 transition-all',
                  ach.unlocked
                    ? 'border-[#10F5A0]/40 bg-[#10F5A0]/[0.06]'
                    : 'border-white/[0.08] bg-white/[0.02]'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                      ach.unlocked ? 'bg-[#10F5A0]/20 text-[#10F5A0]' : 'bg-white/[0.06] text-slate-500'
                    )}
                  >
                    {ach.unlocked ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      ach.unlocked
                        ? 'bg-[#10F5A0]/20 text-[#10F5A0]'
                        : 'bg-white/[0.06] text-slate-400'
                    )}
                  >
                    {ach.unlocked ? 'Unlocked' : `${pct}%`}
                  </span>
                </div>
                <h4 className="mt-3 font-display text-sm font-bold text-white">{ach.title}</h4>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{ach.description}</p>
                <div className="mt-3">
                  <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-400">
                    <span>
                      {ach.progress} / {ach.target} {ach.unitLabel}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: ach.unlocked ? '#10F5A0' : '#2F80FF',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workbook Sheet 10 Dashboard Metrics Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-white/[0.08] p-5">
          <BarChart3 className="h-4 w-4 text-[#5DA3FF]" />
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Monthly Fitness Dashboard Table (Workbook Sheet 10)
            </h3>
            <p className="text-xs text-slate-400">Live comparison against your program targets</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3">Metric</th>
                <th className="px-5 py-3">This Week</th>
                <th className="px-5 py-3">Target</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {DASHBOARD_METRICS_CONFIG.map((metric) => {
                let val: string | number = '—';
                let ok = false;
                switch (metric.id) {
                  case 'cardio-sessions':
                    val = `${kpis.cardioCompleted} / 4`;
                    ok = kpis.cardioCompleted >= 4;
                    break;
                  case 'gym-sessions':
                    val = `${kpis.gymCompleted} / 3`;
                    ok = kpis.gymCompleted >= 3;
                    break;
                  case 'total-days':
                    val = `${kpis.totalDaysCompleted} / 7`;
                    ok = kpis.totalDaysCompleted >= 7;
                    break;
                  case 'weekly-consistency':
                    val = `${kpis.weeklyConsistencyPct}%`;
                    ok = kpis.weeklyConsistencyPct >= 100;
                    break;
                  case 'running-distance':
                    val = formatDistance(kpis.runningDistanceKm, data.preferences.distanceUnit);
                    ok = kpis.runningDistanceKm >= 10;
                    break;
                  case 'squat-weight':
                    val = formatWeight(kpis.squatWeightKg, data.preferences.weightUnit);
                    ok = kpis.squatWeightKg !== null;
                    break;
                  case 'press-weight':
                    val = formatWeight(kpis.pressBenchWeightKg, data.preferences.weightUnit);
                    ok = kpis.pressBenchWeightKg !== null;
                    break;
                  case 'row-weight':
                    val = formatWeight(kpis.rowPullWeightKg, data.preferences.weightUnit);
                    ok = kpis.rowPullWeightKg !== null;
                    break;
                  case 'sleep-quality':
                    val = kpis.avgSleepQuality ?? '—';
                    ok = (kpis.avgSleepQuality ?? 0) >= 4;
                    break;
                  case 'muscle-soreness':
                    val = kpis.avgMuscleSoreness ?? '—';
                    ok = kpis.avgMuscleSoreness !== null && kpis.avgMuscleSoreness <= 2;
                    break;
                  case 'energy-level':
                    val = kpis.avgEnergyLevel ?? '—';
                    ok = (kpis.avgEnergyLevel ?? 0) >= 4;
                    break;
                  case 'weekly-achievement':
                    val = kpis.weeklyAchievement || '—';
                    ok = Boolean(kpis.weeklyAchievement);
                    break;
                }
                return (
                  <tr key={metric.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-medium text-white">{metric.label}</td>
                    <td className="px-5 py-3 font-mono text-slate-200">{val}</td>
                    <td className="px-5 py-3 text-slate-400">{metric.target}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          ok
                            ? 'bg-[#10F5A0]/15 text-[#10F5A0]'
                            : 'bg-white/[0.06] text-slate-400'
                        }`}
                      >
                        {ok ? 'On Track' : 'In Progress'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workbook Sheet 7 Schema Reference */}
      <div className="grid gap-4 md:grid-cols-3">
        {WEEKLY_PROGRESS_SECTIONS.map((sec) => (
          <div key={sec.id} className="glass-panel rounded-2xl p-4">
            <h4 className="font-display text-sm font-bold text-white">{sec.title}</h4>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{sec.guidance}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {sec.columns.map((col) => (
                <span
                  key={col}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-300"
                >
                  {col}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
