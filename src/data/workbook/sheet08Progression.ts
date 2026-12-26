import { ProgressionPhase, WeekRoadmapEntry } from '../../types/fitness';

/**
 * Source: 7Day_Hybrid_Training_Tracker.xlsx — Sheet 8: "8. 12-Week Progression"
 */
export const PROGRESSION_PHASES: ProgressionPhase[] = [
  {
    id: 'foundation',
    weeksLabel: 'Weeks 1-4',
    weekNumbers: [1, 2, 3, 4],
    phase: 'Foundation',
    focus: 'Learn correct technique & establish consistency',
    howToProgress: 'Focus on form. Same weights/reps. Consistency is the goal. No load increase.',
    color: '#2F80FF',
  },
  {
    id: 'build',
    weeksLabel: 'Weeks 5-8',
    weekNumbers: [5, 6, 7, 8],
    phase: 'Build',
    focus: 'Improve endurance and strength gradually',
    howToProgress: 'Increase ONE variable per week: +2.5 kg on 1-2 lifts OR +1 rep OR +5 min run. Never all at once.',
    color: '#38BDF8',
  },
  {
    id: 'performance',
    weeksLabel: 'Weeks 9-12',
    weekNumbers: [9, 10, 11, 12],
    phase: 'Performance',
    focus: 'Develop exercise capacity and performance',
    howToProgress: 'Add 1 extra set on main lifts OR +10% weight on compound lifts OR +0.5-1 km run distance.',
    color: '#10F5A0',
  },
  {
    id: 'deload',
    weeksLabel: 'Weeks 4, 8, 12',
    weekNumbers: [4, 8, 12],
    phase: 'Deload / Recovery',
    focus: 'Easier week to allow adaptation',
    howToProgress: 'Reduce volume 40-50% (fewer sets), keep intensity moderate. Walk instead of run on one cardio day.',
    color: '#F59E0B',
  },
];

export const DELOAD_WEEKS = [4, 8, 12] as const;

export const PROGRESSION_GOLDEN_RULE =
  'GOLDEN RULE: Never increase resistance, reps, running duration AND distance in the same week. Change ONE variable, hold 1-2 weeks, then progress. Include easier recovery/deload weeks (after every 4 weeks of build-up).';

export const TWELVE_WEEK_ROADMAP: WeekRoadmapEntry[] = Array.from({ length: 12 }, (_, idx) => {
  const weekNumber = idx + 1;
  const isDeload = (DELOAD_WEEKS as readonly number[]).includes(weekNumber);
  const phaseObj =
    weekNumber <= 4
      ? PROGRESSION_PHASES[0]
      : weekNumber <= 8
      ? PROGRESSION_PHASES[1]
      : PROGRESSION_PHASES[2];
  const deloadPhase = PROGRESSION_PHASES[3];

  return {
    weekNumber,
    phaseId: phaseObj.id as 'foundation' | 'build' | 'performance',
    phaseName: phaseObj.phase as 'Foundation' | 'Build' | 'Performance',
    isDeload,
    label: isDeload ? 'Deload' : phaseObj.phase,
    focus: isDeload ? deloadPhase.focus : phaseObj.focus,
    guidance: isDeload ? deloadPhase.howToProgress : phaseObj.howToProgress,
    color: isDeload ? deloadPhase.color : phaseObj.color,
    sprintNoteAvailable: weekNumber >= 5,
  };
});
