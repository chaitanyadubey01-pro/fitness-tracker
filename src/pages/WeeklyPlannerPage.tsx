import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Flame, Layers } from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { DayOfWeek, NavPageId } from '../types/fitness';
import { DAILY_SCHEDULES, WEEKLY_CALENDAR } from '../data/workbookData';
import { getTodayDayOfWeek } from '../utilities/dateUtils';
import { WeeklyCalendar } from '../components/WeeklyCalendar';

interface WeeklyPlannerPageProps {
  onNavigate: (page: NavPageId, options?: { day?: DayOfWeek; gymTab?: 'A' | 'B' | 'C' }) => void;
}

export const WeeklyPlannerPage: React.FC<WeeklyPlannerPageProps> = ({ onNavigate }) => {
  const { data, toggleDaySessionComplete, updatePreferences } = useFitnessStore();
  const todayDay = getTodayDayOfWeek();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayDay);
  const weekNumber = data.preferences.currentWeek;

  const completedDays = useMemo(
    () =>
      new Set<DayOfWeek>(
        data.completedSessions
          .filter((s) => s.weekNumber === weekNumber)
          .map((s) => s.day)
      ),
    [data.completedSessions, weekNumber]
  );

  const calendarItem = WEEKLY_CALENDAR.find((w) => w.day === selectedDay)!;
  const detailed = DAILY_SCHEDULES[selectedDay];

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            7-Day Hybrid Training Program
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            4 Outdoor Cardio sessions + 3 Full-Body Gym sessions per week (Workbook Sheets 1 &amp; 2)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Active Week:</span>
          <select
            value={weekNumber}
            onChange={(e) => updatePreferences({ currentWeek: Number(e.target.value) })}
            className="rounded-xl border border-white/15 bg-[#0A1120] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#2F80FF] focus:outline-none"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>
                Week {w} {[4, 8, 12].includes(w) ? '(Deload)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Full 7-day calendar cards */}
      <WeeklyCalendar
        todayDay={todayDay}
        selectedDay={selectedDay}
        completedDays={completedDays}
        onSelectDay={setSelectedDay}
        onToggleComplete={(day) => toggleDaySessionComplete(day)}
      />

      {/* Selected day detailed phase schedule (Sheet 2) */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] p-5">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#5DA3FF]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5DA3FF]">
                {selectedDay} Detailed Schedule
              </span>
            </div>
            <h3 className="mt-1 font-display text-lg font-bold text-white">{detailed.title}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#5DA3FF]" />
                {calendarItem.duration}
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-[#10F5A0]" />
                {calendarItem.intensity}
              </span>
              <span>{calendarItem.notes}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => toggleDaySessionComplete(selectedDay)}
              className={completedDays.has(selectedDay) ? 'btn-success' : 'btn-secondary'}
            >
              <CheckCircle2 className="h-4 w-4" />
              {completedDays.has(selectedDay) ? 'Completed' : 'Mark Complete'}
            </button>
            <button
              onClick={() => onNavigate('daily-tracker', { day: selectedDay })}
              className="btn-primary"
            >
              Open Checklist
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="w-36 px-5 py-3">Phase</th>
                <th className="px-5 py-3">Activity</th>
                <th className="w-36 px-5 py-3">Duration / Target</th>
                <th className="w-32 px-5 py-3">Intensity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {detailed.phases.map((phase) => (
                <tr key={phase.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <span className="rounded-lg border border-[#2F80FF]/25 bg-[#2F80FF]/10 px-2.5 py-1 text-xs font-semibold text-[#7CB5FF]">
                      {phase.phase}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {phase.activity}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-300">
                    {phase.durationTarget}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-300">{phase.intensity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
