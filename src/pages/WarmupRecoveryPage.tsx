import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, HeartPulse, Plus, Timer } from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { DAYS_OF_WEEK, RECOVERY_DRILLS } from '../data/workbookData';
import { DayOfWeek, RecoveryDrill } from '../types/fitness';
import { getTodayDayOfWeek, toISODate } from '../utilities/dateUtils';
import { RecoveryCard } from '../components/RecoveryCard';
import { RecoveryRecommendationBanner } from '../components/RecoveryRecommendationBanner';
import { SafetyBanner } from '../components/SafetyBanner';
import { cn } from '../utilities/cn';

interface WarmupRecoveryPageProps {
  onStartTimer: (seconds: number, title: string) => void;
}

const CATEGORIES: Array<'ALL' | RecoveryDrill['category']> = [
  'ALL',
  'GENERAL WARM-UP',
  'DYNAMIC MOBILITY',
  'EXERCISE-SPECIFIC',
  'COOL-DOWN',
  'STRETCH - LEGS',
  'STRETCH - HIPS',
  'STRETCH - BACK',
  'STRETCH - SHOULDERS',
  'STRETCH - CHEST',
  'RECOVERY',
];

export const WarmupRecoveryPage: React.FC<WarmupRecoveryPageProps> = ({ onStartTimer }) => {
  const { data, kpis, recoveryRecommendation, toggleRecoveryDrill, addOrUpdateRecoveryLog } = useFitnessStore();
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | RecoveryDrill['category']>('ALL');
  const todayISO = toISODate();
  const doneSet = useMemo(
    () => new Set(data.recoveryDrillsDone[todayISO] ?? []),
    [data.recoveryDrillsDone, todayISO]
  );

  // Recovery logger state (Sheet 7 Recovery block)
  const [logDay, setLogDay] = useState<DayOfWeek>(getTodayDayOfWeek());
  const [sleepQuality, setSleepQuality] = useState(4);
  const [muscleSoreness, setMuscleSoreness] = useState(2);
  const [energyLevel, setEnergyLevel] = useState(4);
  const [notes, setNotes] = useState('');
  const [savedMsg, setSavedMsg] = useState(false);

  const filteredDrills = useMemo(() => {
    if (selectedCategory === 'ALL') return RECOVERY_DRILLS;
    return RECOVERY_DRILLS.filter((d) => d.category === selectedCategory);
  }, [selectedCategory]);

  const handleSaveRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    addOrUpdateRecoveryLog({
      date: todayISO,
      weekNumber: data.preferences.currentWeek,
      day: logDay,
      sleepQuality,
      muscleSoreness,
      energyLevel,
      notes: notes.trim(),
    });
    setNotes('');
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Warm-Up, Mobility, Cool-Down &amp; Recovery Guide
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            All 24 drills from Workbook Sheet 9 · Check off completed drills for today
          </p>
        </div>
        <div className="rounded-xl border border-[#10F5A0]/30 bg-[#10F5A0]/10 px-3.5 py-2 text-xs font-semibold text-[#10F5A0]">
          Today: {doneSet.size} / {RECOVERY_DRILLS.length} drills checked
        </div>
      </div>

      {/* Recovery-aware session guidance */}
      <RecoveryRecommendationBanner recommendation={recoveryRecommendation} />

      {/* Recovery Indicators + Daily Recovery Check-in */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecoveryCard
          sleepQuality={kpis.avgSleepQuality}
          muscleSoreness={kpis.avgMuscleSoreness}
          energyLevel={kpis.avgEnergyLevel}
        />

        <form onSubmit={handleSaveRecovery} className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-[#10F5A0]" />
              <h3 className="font-display text-sm font-bold text-white">Log Daily Recovery</h3>
            </div>
            <select
              value={logDay}
              onChange={(e) => setLogDay(e.target.value as DayOfWeek)}
              className="rounded-lg border border-white/15 bg-[#080F1E] px-2.5 py-1 text-xs text-white focus:border-[#2F80FF] focus:outline-none"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Sleep Quality (1-5)</span>
                <span className="font-mono font-bold text-[#5DA3FF]">{sleepQuality} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={sleepQuality}
                onChange={(e) => setSleepQuality(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#2F80FF]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Muscle Soreness (1-5)</span>
                <span className="font-mono font-bold text-amber-300">{muscleSoreness} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={muscleSoreness}
                onChange={(e) => setMuscleSoreness(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Energy Level (1-5)</span>
                <span className="font-mono font-bold text-[#10F5A0]">{energyLevel} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={energyLevel}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#10F5A0]"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder="General recovery notes (hydration, tightness, stress...)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input-field"
          />

          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            Save Recovery Entry
          </button>
          {savedMsg && (
            <p className="text-center text-xs font-medium text-[#10F5A0]">
              Recovery log saved for {logDay}!
            </p>
          )}
        </form>
      </div>

      {/* Beginner Safety & Active Recovery */}
      <SafetyBanner context="recovery" />

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              'rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors',
              selectedCategory === cat
                ? 'border-[#2F80FF]/55 bg-[#2F80FF]/20 text-white'
                : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white'
            )}
          >
            {cat === 'ALL' ? 'All Drills' : cat}
          </button>
        ))}
      </div>

      {/* Drills Grid */}
      <div className="grid gap-3 md:grid-cols-2">
        {filteredDrills.map((drill) => {
          const checked = doneSet.has(drill.id);
          return (
            <div
              key={drill.id}
              onClick={() => toggleRecoveryDrill(drill.id)}
              className={cn(
                'glass-panel-hover flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-4',
                checked && 'border-[#10F5A0]/40 bg-[#10F5A0]/[0.05]'
              )}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {checked ? (
                    <CheckCircle2 className="h-5 w-5 text-[#10F5A0]" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-500" />
                  )}
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5DA3FF]">
                    {drill.category}
                  </span>
                  <p
                    className={cn(
                      'mt-0.5 text-sm font-medium',
                      checked ? 'text-slate-400 line-through' : 'text-white'
                    )}
                  >
                    {drill.drill}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-400">{drill.durationDose}</p>
                </div>
              </div>

              {drill.durationSeconds && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartTimer(drill.durationSeconds!, drill.drill);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[#7CB5FF] hover:border-[#2F80FF]/45 hover:text-white"
                >
                  <Timer className="h-3.5 w-3.5" />
                  Time
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
