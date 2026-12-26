import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Footprints,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Route,
  Timer,
  Trash2,
  Zap,
} from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { CardioSessionLog, DayOfWeek } from '../types/fitness';
import {
  CARDIO_ROUTINES,
  getWeekPlan,
  OPTIONAL_SPRINT_INTERVALS_NOTE,
} from '../data/workbookData';
import { formatDistance, formatSeconds, formatShortDate, toISODate } from '../utilities/dateUtils';
import { SafetyBanner } from '../components/SafetyBanner';
import { cn } from '../utilities/cn';

interface OutdoorCardioPageProps {
  initialDay?: DayOfWeek;
}

export const OutdoorCardioPage: React.FC<OutdoorCardioPageProps> = ({ initialDay }) => {
  const { data, addCardioLog, updateCardioLog, deleteCardioLog, toggleDaySessionComplete } =
    useFitnessStore();
  const matched = CARDIO_ROUTINES.find((c) => c.day === initialDay);
  const [selectedId, setSelectedId] = useState<string>(matched?.id ?? CARDIO_ROUTINES[0].id);

  // Form state (manual entry + stopwatch apply)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [distanceInput, setDistanceInput] = useState('');
  const [totalDuration, setTotalDuration] = useState('');
  const [runningTime, setRunningTime] = useState('');
  const [walkingTime, setWalkingTime] = useState('');
  const [avgRpe, setAvgRpe] = useState(5.5);
  const [improvementNote, setImprovementNote] = useState('');
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  // Honest stopwatch with run/walk split counter (no fake GPS)
  const [swRunning, setSwRunning] = useState(false);
  const [swMode, setSwMode] = useState<'run' | 'walk'>('run');
  const [runSec, setRunSec] = useState(0);
  const [walkSec, setWalkSec] = useState(0);
  const swRef = useRef<number | null>(null);

  useEffect(() => {
    if (swRunning) {
      swRef.current = window.setInterval(() => {
        if (swMode === 'run') setRunSec((s) => s + 1);
        else setWalkSec((s) => s + 1);
      }, 1000);
    } else if (swRef.current !== null) {
      window.clearInterval(swRef.current);
      swRef.current = null;
    }
    return () => {
      if (swRef.current !== null) window.clearInterval(swRef.current);
    };
  }, [swRunning, swMode]);

  const totalSwSec = runSec + walkSec;

  const applyStopwatchToForm = () => {
    setSwRunning(false);
    const totalMin = Math.max(1, Math.round(totalSwSec / 60));
    const rMin = Math.round(runSec / 60);
    const wMin = Math.round(walkSec / 60);
    setTotalDuration(String(totalMin));
    setRunningTime(String(rMin));
    setWalkingTime(String(wMin));
    setSavedFeedback('Stopwatch times applied to form. Enter distance manually below.');
    setTimeout(() => setSavedFeedback(null), 3000);
  };

  const resetStopwatch = () => {
    setSwRunning(false);
    setRunSec(0);
    setWalkSec(0);
  };

  const activeRoutine = useMemo(
    () => CARDIO_ROUTINES.find((c) => c.id === selectedId) ?? CARDIO_ROUTINES[0],
    [selectedId]
  );

  const isCompleted = data.completedSessions.some(
    (s) => s.weekNumber === data.preferences.currentWeek && s.day === activeRoutine.day
  );

  const weekDistance = useMemo(
    () =>
      data.cardioLogs
        .filter((l) => l.weekNumber === data.preferences.currentWeek)
        .reduce((s, l) => s + l.distanceKm, 0),
    [data.cardioLogs, data.preferences.currentWeek]
  );

  const weekPlan = getWeekPlan(data.preferences.currentWeek);

  const startEditLog = (log: CardioSessionLog) => {
    const routineMatch = CARDIO_ROUTINES.find((r) => r.day === log.day);
    if (routineMatch) setSelectedId(routineMatch.id);
    setEditingId(log.id);
    const displayDist =
      data.preferences.distanceUnit === 'mi'
        ? Number((log.distanceKm * 0.621371).toFixed(2))
        : log.distanceKm;
    setDistanceInput(String(displayDist));
    setTotalDuration(String(log.totalDurationMin));
    setRunningTime(String(log.runningTimeMin));
    setWalkingTime(String(log.walkingTimeMin));
    setAvgRpe(log.avgRpe);
    setImprovementNote(log.improvementNote);
  };

  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    const rawDist = parseFloat(distanceInput) || 0;
    const distanceKm =
      data.preferences.distanceUnit === 'mi'
        ? Number((rawDist / 0.621371).toFixed(2))
        : rawDist;

    const payload = {
      distanceKm,
      totalDurationMin: parseInt(totalDuration, 10) || 60,
      runningTimeMin: parseInt(runningTime, 10) || 0,
      walkingTimeMin: parseInt(walkingTime, 10) || 0,
      avgRpe,
      improvementNote: improvementNote.trim(),
    };

    if (editingId) {
      updateCardioLog(editingId, payload);
      setEditingId(null);
      setSavedFeedback('Cardio record updated!');
    } else {
      addCardioLog({
        date: toISODate(),
        weekNumber: data.preferences.currentWeek,
        day: activeRoutine.day,
        sessionName: activeRoutine.session,
        ...payload,
      });
      setSavedFeedback('Session logged & marked complete!');
    }

    setDistanceInput('');
    setTotalDuration('');
    setRunningTime('');
    setWalkingTime('');
    setImprovementNote('');
    setTimeout(() => setSavedFeedback(null), 2800);
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Four Outdoor Cardio Routines
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Live stopwatch + manual distance entry (GPS tracking is intentionally disabled for privacy/accuracy)
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#080F1E]/80 px-4 py-2 text-right">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">
            Week {data.preferences.currentWeek} Total
          </p>
          <p className="font-mono text-base font-bold text-[#10F5A0]">
            {formatDistance(weekDistance, data.preferences.distanceUnit)}
          </p>
        </div>
      </div>

      {/* Live Stopwatch & Run/Walk Split Bar */}
      <div className="glass-panel flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
            <Timer className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Session Stopwatch · Manual Distance Mode
            </p>
            <div className="mt-0.5 flex items-baseline gap-4">
              <span className="font-mono text-2xl font-bold text-white">
                {formatSeconds(totalSwSec)}
              </span>
              <span className="font-mono text-xs text-[#10F5A0]">Run {formatSeconds(runSec)}</span>
              <span className="font-mono text-xs text-sky-300">Walk {formatSeconds(walkSec)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex overflow-hidden rounded-xl border border-white/10 bg-[#080F1E]">
            <button
              onClick={() => setSwMode('run')}
              className={cn(
                'px-3 py-1.5 text-xs font-semibold transition-colors',
                swMode === 'run' ? 'bg-[#10F5A0]/20 text-[#10F5A0]' : 'text-slate-400'
              )}
            >
              Jog/Run
            </button>
            <button
              onClick={() => setSwMode('walk')}
              className={cn(
                'px-3 py-1.5 text-xs font-semibold transition-colors',
                swMode === 'walk' ? 'bg-sky-400/20 text-sky-300' : 'text-slate-400'
              )}
            >
              Walk
            </button>
          </div>
          <button
            onClick={() => setSwRunning((r) => !r)}
            className={swRunning ? 'btn-secondary' : 'btn-primary'}
          >
            {swRunning ? (
              <>
                <Pause className="h-4 w-4 text-amber-300" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {totalSwSec > 0 ? 'Resume' : 'Start'}
              </>
            )}
          </button>
          {totalSwSec > 0 && (
            <>
              <button onClick={applyStopwatchToForm} className="btn-success">
                Apply to Form
              </button>
              <button onClick={resetStopwatch} className="btn-secondary px-3" title="Reset stopwatch">
                <RotateCcw className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 4 Cardio Session Cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CARDIO_ROUTINES.map((c) => {
          const active = c.id === activeRoutine.id;
          const done = data.completedSessions.some(
            (s) => s.weekNumber === data.preferences.currentWeek && s.day === c.day
          );
          return (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={cn(
                'glass-panel-hover rounded-2xl p-4 text-left transition-all',
                active &&
                  'border-sky-400/55 bg-gradient-to-br from-[#0F2442] to-[#0A1426] shadow-[0_0_24px_-8px_rgba(56,189,248,0.45)]'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-300">
                  <Footprints className="h-3 w-3" />
                  {c.day}
                </span>
                {done && <CheckCircle2 className="h-4 w-4 text-[#10F5A0]" />}
              </div>
              <h3 className="mt-2.5 font-display text-sm font-bold text-white">{c.session}</h3>
              <p className="mt-1 text-xs text-slate-400">
                {c.targetDistanceRange} · {c.duration}
              </p>
              <p className="mt-1 text-[11px] text-sky-300/90">{c.intensity}</p>
            </button>
          );
        })}
      </div>

      {/* Active Cardio Routine + Logger */}
      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.85fr]">
        <div className="glass-panel overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] p-5">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {activeRoutine.day} — {activeRoutine.session}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Route className="h-3.5 w-3.5 text-[#10F5A0]" />
                  {activeRoutine.targetDistanceRange}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#5DA3FF]" />
                  {activeRoutine.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-sky-300" />
                  {activeRoutine.intensity}
                </span>
              </div>
            </div>
            <button
              onClick={() => toggleDaySessionComplete(activeRoutine.day)}
              className={isCompleted ? 'btn-success' : 'btn-secondary'}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Done' : 'Mark Complete'}
            </button>
          </div>

          <div className="divide-y divide-white/[0.06] p-5">
            {activeRoutine.steps.map((step) => (
              <div
                key={step.id}
                className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
                    {step.stage}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{step.activity}</p>
                    <p className="mt-0.5 text-xs text-slate-400">Guide: {step.effortGuide}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 pl-16 sm:pl-0">
                  <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 font-mono text-xs text-slate-200">
                    {step.duration}
                  </span>
                  <span className="rounded-lg bg-[#2F80FF]/12 px-2.5 py-1 text-xs font-medium text-[#7CB5FF]">
                    {step.intensity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Log Cardio Form */}
        <form onSubmit={handleLogSession} className="glass-panel space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                {editingId ? 'Edit Cardio Record' : `Log ${activeRoutine.day} Session`}
              </h3>
              <p className="text-xs text-slate-400">
                Manual distance entry · Running/walking split &amp; RPE
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setDistanceInput('');
                  setTotalDuration('');
                  setRunningTime('');
                  setWalkingTime('');
                  setImprovementNote('');
                }}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-400">
                Distance ({data.preferences.distanceUnit})
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="e.g. 3.2"
                value={distanceInput}
                onChange={(e) => setDistanceInput(e.target.value)}
                className="input-field"
                required
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-400">Total Duration (min)</span>
              <input
                type="number"
                min="1"
                placeholder="e.g. 62"
                value={totalDuration}
                onChange={(e) => setTotalDuration(e.target.value)}
                className="input-field"
                required
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-400">Running Time (min)</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 28"
                value={runningTime}
                onChange={(e) => setRunningTime(e.target.value)}
                className="input-field"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-400">Walking Time (min)</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 34"
                value={walkingTime}
                onChange={(e) => setWalkingTime(e.target.value)}
                className="input-field"
              />
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">Avg Perceived Effort (RPE)</span>
              <span className="font-mono font-bold text-sky-300">{avgRpe} / 10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={avgRpe}
              onChange={(e) => setAvgRpe(Number(e.target.value))}
              className="mt-2 w-full accent-sky-400"
            />
          </div>

          <label className="block">
            <span className="mb-1 block text-[11px] text-slate-400">
              Session Notes / Improvement
            </span>
            <input
              type="text"
              placeholder="e.g. Stronger pacing, steady breathing"
              value={improvementNote}
              onChange={(e) => setImprovementNote(e.target.value)}
              className="input-field"
            />
          </label>

          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            {editingId ? 'Update Cardio Session' : 'Save Cardio Session'}
          </button>

          {savedFeedback && (
            <p className="text-center text-xs font-medium text-[#10F5A0]">{savedFeedback}</p>
          )}
        </form>
      </div>

      {/* Optional Sprint Intervals Callout */}
      <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              {weekPlan.sprintNoteAvailable
                ? `Week ${weekPlan.weekNumber}: Eligible only if consistent for 4+ weeks`
                : `Week ${weekPlan.weekNumber}: Locked during Foundation (Weeks 1-4)`}
            </p>
            <p className="text-xs leading-relaxed text-amber-100/90 sm:text-sm">
              {OPTIONAL_SPRINT_INTERVALS_NOTE}
            </p>
          </div>
        </div>
      </div>

      <SafetyBanner context="cardio" />

      {/* Cardio Log History with Edit & Delete */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="border-b border-white/[0.08] p-5">
          <h3 className="font-display text-sm font-bold text-white">Cardio Progress History</h3>
        </div>
        {data.cardioLogs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No cardio runs logged yet. Use the stopwatch or form above after completing a session.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Session</th>
                  <th className="px-4 py-3">Distance</th>
                  <th className="px-4 py-3">Total / Run / Walk</th>
                  <th className="px-4 py-3">RPE</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="w-20 px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {data.cardioLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-slate-400">{formatShortDate(log.date)}</td>
                    <td className="px-4 py-3 font-semibold text-white">
                      {log.day} · {log.sessionName}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-[#10F5A0]">
                      {formatDistance(log.distanceKm, data.preferences.distanceUnit)}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-200">
                      {log.totalDurationMin}m / {log.runningTimeMin}m / {log.walkingTimeMin}m
                    </td>
                    <td className="px-4 py-3 font-mono text-sky-300">{log.avgRpe}</td>
                    <td className="px-4 py-3 text-slate-300">{log.improvementNote || '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => startEditLog(log)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-[#2F80FF]/15 hover:text-[#7CB5FF]"
                          title="Edit cardio log"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteCardioLog(log.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                          title="Delete cardio log"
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
    </div>
  );
};
