import { FitnessStoreData } from '../types/fitness';

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number; // current numeric progress
  target: number; // target numeric value
  unitLabel: string;
  badgeColor: string;
}

export interface RecoveryRecommendation {
  status: 'optimal' | 'moderate' | 'low' | 'unlogged';
  title: string;
  message: string;
  actionTip: string;
}

export function computeAchievements(data: FitnessStoreData): AchievementItem[] {
  const totalCompletedSessions = data.completedSessions.length;

  // Weeks with 7/7 distinct training days completed
  const daysByWeek = new Map<number, Set<string>>();
  data.completedSessions.forEach((s) => {
    const set = daysByWeek.get(s.weekNumber) ?? new Set<string>();
    set.add(s.day);
    daysByWeek.set(s.weekNumber, set);
  });

  const fullWeeksCompleted = Array.from(daysByWeek.values()).filter((s) => s.size >= 7).length;

  // Distinct cardio & gym sessions completed
  const cardioCount = Math.max(
    data.completedSessions.filter((s) => s.category === 'cardio').length,
    data.cardioLogs.length
  );
  const gymCount = data.completedSessions.filter((s) => s.category === 'gym').length;

  // Total recorded running distance
  const totalRunningKm = Number(
    data.cardioLogs.reduce((sum, c) => sum + c.distanceKm, 0).toFixed(1)
  );

  // Max consecutive weeks with strong consistency (>= 4 sessions/week)
  let maxConsecutiveConsistentWeeks = 0;
  let runningStreak = 0;
  for (let w = 1; w <= 12; w++) {
    const count = daysByWeek.get(w)?.size ?? 0;
    if (count >= 4) {
      runningStreak++;
      if (runningStreak > maxConsecutiveConsistentWeeks) {
        maxConsecutiveConsistentWeeks = runningStreak;
      }
    } else {
      runningStreak = 0;
    }
  }

  // Active weeks across 12-week program (at least 1 completed session)
  const activeWeeksCount = Array.from(daysByWeek.values()).filter((s) => s.size >= 1).length;

  return [
    {
      id: 'first-workout',
      title: 'First Workout Completed',
      description: 'Complete and record your very first hybrid training session.',
      unlocked: totalCompletedSessions >= 1,
      progress: Math.min(1, totalCompletedSessions),
      target: 1,
      unitLabel: 'session',
      badgeColor: '#2F80FF',
    },
    {
      id: 'first-week',
      title: 'First Week Completed',
      description: 'Complete all 7 planned training days in a single week.',
      unlocked: fullWeeksCompleted >= 1,
      progress: Math.min(1, fullWeeksCompleted),
      target: 1,
      unitLabel: 'week',
      badgeColor: '#10F5A0',
    },
    {
      id: 'four-cardio',
      title: 'Four Cardio Sessions Completed',
      description: 'Log or complete 4 outdoor cardio sessions.',
      unlocked: cardioCount >= 4,
      progress: Math.min(4, cardioCount),
      target: 4,
      unitLabel: 'sessions',
      badgeColor: '#38BDF8',
    },
    {
      id: 'three-gym',
      title: 'Three Gym Sessions Completed',
      description: 'Complete 3 full-body gym strength sessions.',
      unlocked: gymCount >= 3,
      progress: Math.min(3, gymCount),
      target: 3,
      unitLabel: 'sessions',
      badgeColor: '#60A5FA',
    },
    {
      id: 'first-10km',
      title: 'First 10 km of Recorded Running',
      description: 'Accumulate 10 km of logged outdoor cardio distance.',
      unlocked: totalRunningKm >= 10,
      progress: Math.min(10, totalRunningKm),
      target: 10,
      unitLabel: 'km',
      badgeColor: '#10F5A0',
    },
    {
      id: 'four-consecutive-weeks',
      title: 'Four Consecutive Weeks of Consistency',
      description: 'Train 4+ days per week for 4 consecutive program weeks.',
      unlocked: maxConsecutiveConsistentWeeks >= 4,
      progress: Math.min(4, maxConsecutiveConsistentWeeks),
      target: 4,
      unitLabel: 'weeks',
      badgeColor: '#F59E0B',
    },
    {
      id: 'twelve-week-complete',
      title: '12-Week Program Completed',
      description: 'Stay active across all 12 weeks of the progressive training roadmap.',
      unlocked: activeWeeksCount >= 12,
      progress: Math.min(12, activeWeeksCount),
      target: 12,
      unitLabel: 'weeks',
      badgeColor: '#10F5A0',
    },
  ];
}

export function getRecoveryRecommendation(
  data: FitnessStoreData,
  weekNumber = data.preferences.currentWeek
): RecoveryRecommendation {
  const recentLogs = [...data.recoveryLogs]
    .filter((r) => r.weekNumber === weekNumber)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (recentLogs.length === 0) {
    return {
      status: 'unlogged',
      title: 'No recovery check-in yet',
      message: 'Log your sleep quality, soreness, and energy to get tailored session guidance.',
      actionTip: 'Keep intensity conversational and stop immediately if you feel sharp pain.',
    };
  }

  const latest = recentLogs[0];
  const poorSleep = latest.sleepQuality <= 2;
  const lowEnergy = latest.energyLevel <= 2;
  const highSoreness = latest.muscleSoreness >= 4;

  if (poorSleep || lowEnergy || highSoreness) {
    const reasons: string[] = [];
    if (poorSleep) reasons.push(`low sleep (${latest.sleepQuality}/5)`);
    if (lowEnergy) reasons.push(`low energy (${latest.energyLevel}/5)`);
    if (highSoreness) reasons.push(`high soreness (${latest.muscleSoreness}/5)`);

    return {
      status: 'low',
      title: 'Lighter Session or Recovery Recommended',
      message: `Your latest check-in shows ${reasons.join(', ')}. Do not increase training load today.`,
      actionTip:
        'Reduce gym volume by 30-50% (fewer sets, moderate weight) OR swap to an easy 20-30 min walk + 10 min mobility.',
    };
  }

  if (latest.sleepQuality === 3 || latest.energyLevel === 3 || latest.muscleSoreness === 3) {
    return {
      status: 'moderate',
      title: 'Moderate Recovery Readiness',
      message: 'Recovery is steady but not peaked. Focus on crisp technique over pushing harder.',
      actionTip: 'Maintain planned weights and reps—save progression increases for a well-rested day.',
    };
  }

  return {
    status: 'optimal',
    title: 'Strong Recovery Readiness',
    message: `Great recovery markers (Sleep ${latest.sleepQuality}/5, Energy ${latest.energyLevel}/5, Soreness ${latest.muscleSoreness}/5).`,
    actionTip: 'Proceed with today’s scheduled workout. Remember: change at most ONE variable per week.',
  };
}
