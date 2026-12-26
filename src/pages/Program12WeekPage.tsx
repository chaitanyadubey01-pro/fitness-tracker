import React from 'react';
import { AlertTriangle, CalendarRange, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import {
  PROGRESSION_GOLDEN_RULE,
  PROGRESSION_PHASES,
  TWELVE_WEEK_ROADMAP,
} from '../data/workbookData';
import { SafetyBanner } from '../components/SafetyBanner';
import { cn } from '../utilities/cn';

export const Program12WeekPage: React.FC = () => {
  const { data, updatePreferences } = useFitnessStore();
  const currentWeek = data.preferences.currentWeek;

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            12-Week Progressive Training Structure
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Workbook Sheet 8 · Select any week below to switch your active training week
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#2F80FF]/35 bg-[#2F80FF]/12 px-3.5 py-2 text-xs font-semibold text-[#7CB5FF]">
          <CalendarRange className="h-4 w-4" />
          Active: Week {currentWeek} / 12
        </div>
      </div>

      {/* Golden Rule Banner */}
      <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/[0.09] to-orange-500/[0.04] p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <p className="text-sm leading-relaxed text-amber-100">{PROGRESSION_GOLDEN_RULE}</p>
        </div>
      </div>

      {/* Interactive 12-Week Timeline Grid driven by TWELVE_WEEK_ROADMAP */}
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="mb-4 font-display text-sm font-bold text-white">
          Interactive 12-Week Roadmap
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {TWELVE_WEEK_ROADMAP.map((weekEntry) => {
            const w = weekEntry.weekNumber;
            const isDeload = weekEntry.isDeload;
            const isActive = w === currentWeek;
            const sessionsDone = new Set(
              data.completedSessions.filter((s) => s.weekNumber === w).map((s) => s.day)
            ).size;
            const pct = Math.round((sessionsDone / 7) * 100);

            return (
              <button
                key={w}
                onClick={() => updatePreferences({ currentWeek: w })}
                title={weekEntry.guidance}
                className={cn(
                  'relative flex flex-col rounded-2xl border p-3.5 text-left transition-all',
                  isActive
                    ? 'border-[#2F80FF] bg-[#2F80FF]/18 shadow-[0_0_24px_-8px_rgba(47,128,255,0.6)]'
                    : isDeload
                    ? 'border-amber-400/30 bg-amber-400/[0.05] hover:border-amber-400/55'
                    : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-white">Week {w}</span>
                  {sessionsDone === 7 && <CheckCircle2 className="h-4 w-4 text-[#10F5A0]" />}
                </div>
                <span
                  className={cn(
                    'mt-1 text-[10px] font-semibold uppercase tracking-wider',
                    isDeload
                      ? 'text-amber-300'
                      : weekEntry.phaseId === 'foundation'
                      ? 'text-[#5DA3FF]'
                      : weekEntry.phaseId === 'build'
                      ? 'text-sky-300'
                      : 'text-[#10F5A0]'
                  )}
                >
                  {weekEntry.label}
                </span>

                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{sessionsDone}/7 days</span>
                  <span className="font-mono text-slate-200">{pct}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      pct >= 100
                        ? 'bg-[#10F5A0]'
                        : isDeload
                        ? 'bg-amber-400'
                        : 'bg-[#2F80FF]'
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Beginner Progression Safety */}
      <SafetyBanner context="progression" />

      {/* Phase Detail Cards (exact Workbook Sheet 8 content) */}
      <div className="grid gap-4 md:grid-cols-2">
        {PROGRESSION_PHASES.map((phase) => {
          const isCurrentPhase = phase.weekNumbers.includes(currentWeek);
          return (
            <div
              key={phase.id}
              className={cn(
                'glass-panel relative overflow-hidden rounded-2xl p-5',
                isCurrentPhase && 'border-[#2F80FF]/55'
              )}
            >
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-15 blur-2xl"
                style={{ backgroundColor: phase.color }}
              />
              <div className="relative flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: `${phase.color}28`, border: `1px solid ${phase.color}55` }}
                >
                  {phase.id === 'deload' ? (
                    <Sparkles className="h-3 w-3" />
                  ) : (
                    <TrendingUp className="h-3 w-3" />
                  )}
                  {phase.weeksLabel}
                </span>
                {isCurrentPhase && (
                  <span className="rounded-full bg-[#10F5A0]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#10F5A0]">
                    Current
                  </span>
                )}
              </div>

              <h3 className="relative mt-3 font-display text-lg font-bold text-white">
                {phase.phase}
              </h3>
              <p className="relative mt-1 text-sm font-medium text-slate-300">{phase.focus}</p>
              <div className="relative mt-3 rounded-xl border border-white/[0.06] bg-[#080F1E]/70 p-3 text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-white">How to Progress: </span>
                {phase.howToProgress}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
