import { DashboardKPIs, FitnessStoreData } from '../types/fitness';
import { ALL_GYM_EXERCISES, DAYS_OF_WEEK } from '../data/workbookData';

export function computeDashboardKPIs(
  data: FitnessStoreData,
  weekNumber = data.preferences.currentWeek
): DashboardKPIs {
  const weekSessions = data.completedSessions.filter((s) => s.weekNumber === weekNumber);
  const cardioCompleted = Math.min(
    4,
    new Set(weekSessions.filter((s) => s.category === 'cardio').map((s) => s.day)).size
  );
  const gymCompleted = Math.min(
    3,
    new Set(weekSessions.filter((s) => s.category === 'gym').map((s) => s.day)).size
  );
  const totalDaysCompleted = Math.min(
    7,
    new Set(weekSessions.map((s) => s.day)).size
  );
  const weeklyConsistencyPct = Math.round((totalDaysCompleted / 7) * 100);

  const weekCardioLogs = data.cardioLogs.filter((c) => c.weekNumber === weekNumber);
  const runningDistanceKm = weekCardioLogs.reduce((sum, log) => sum + log.distanceKm, 0);

  // Latest key lifts across logs
  const liftMap = new Map(ALL_GYM_EXERCISES.map((ex) => [ex.id, ex.isKeyLift]));
  const getLatestKeyLift = (key: 'squat' | 'press' | 'row'): number | null => {
    const matching = data.gymLogs
      .filter((log) => liftMap.get(log.exerciseId) === key && log.weightKg > 0)
      .sort((a, b) => b.date.localeCompare(a.date));
    return matching.length > 0 ? matching[0].weightKg : null;
  };

  const weekRecovery = data.recoveryLogs.filter((r) => r.weekNumber === weekNumber);
  const avg = (arr: number[]) =>
    arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : null;

  // Calculate simple current streak from completedSessions sorted by date
  const sortedDates = Array.from(new Set(data.completedSessions.map((s) => s.date))).sort(
    (a, b) => b.localeCompare(a)
  );
  let streakDays = 0;
  if (sortedDates.length > 0) {
    streakDays = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const prev = new Date(`${sortedDates[i - 1]}T00:00:00`);
      const curr = new Date(`${sortedDates[i]}T00:00:00`);
      const diffDays = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) streakDays++;
      else break;
    }
  }

  return {
    cardioCompleted,
    cardioTarget: 4,
    gymCompleted,
    gymTarget: 3,
    totalDaysCompleted,
    totalDaysTarget: 7,
    weeklyConsistencyPct,
    runningDistanceKm: Number(runningDistanceKm.toFixed(1)),
    runningTargetLabel: '2.5-4 km / session',
    squatWeightKg: getLatestKeyLift('squat'),
    pressBenchWeightKg: getLatestKeyLift('press'),
    rowPullWeightKg: getLatestKeyLift('row'),
    avgSleepQuality: avg(weekRecovery.map((r) => r.sleepQuality)),
    avgMuscleSoreness: avg(weekRecovery.map((r) => r.muscleSoreness)),
    avgEnergyLevel: avg(weekRecovery.map((r) => r.energyLevel)),
    weeklyAchievement: data.weeklyAchievements[weekNumber] || '',
    streakDays,
  };
}

export function getWeeklyCompletionSeries(data: FitnessStoreData) {
  return Array.from({ length: 12 }, (_, idx) => {
    const week = idx + 1;
    const sessions = data.completedSessions.filter((s) => s.weekNumber === week);
    const cardio = new Set(sessions.filter((s) => s.category === 'cardio').map((s) => s.day)).size;
    const gym = new Set(sessions.filter((s) => s.category === 'gym').map((s) => s.day)).size;
    const weekCardio = data.cardioLogs.filter((c) => c.weekNumber === week);
    const distance = weekCardio.reduce((sum, c) => sum + c.distanceKm, 0);
    const durationMin = weekCardio.reduce((sum, c) => sum + c.totalDurationMin, 0);
    return {
      label: `W${week}`,
      week: `W${week}`,
      weekNumber: week,
      cardio,
      gym,
      total: Math.min(7, cardio + gym),
      consistency: Math.round((Math.min(7, cardio + gym) / 7) * 100),
      distanceKm: Number(distance.toFixed(1)),
      durationMin,
    };
  });
}

export function getMonthlySeries(data: FitnessStoreData) {
  const months = [
    { label: 'Month 1', weeks: [1, 2, 3, 4] },
    { label: 'Month 2', weeks: [5, 6, 7, 8] },
    { label: 'Month 3', weeks: [9, 10, 11, 12] },
  ];

  return months.map((m) => {
    const sessions = data.completedSessions.filter((s) => m.weeks.includes(s.weekNumber));
    const cardio = sessions.filter((s) => s.category === 'cardio').length;
    const gym = sessions.filter((s) => s.category === 'gym').length;
    const cardioLogs = data.cardioLogs.filter((c) => m.weeks.includes(c.weekNumber));
    const distanceKm = cardioLogs.reduce((s, c) => s + c.distanceKm, 0);
    const durationMin = cardioLogs.reduce((s, c) => s + c.totalDurationMin, 0);
    const recLogs = data.recoveryLogs.filter((r) => m.weeks.includes(r.weekNumber));
    const avg = (arr: number[]) =>
      arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : 0;

    return {
      label: m.label,
      cardio,
      gym,
      total: cardio + gym,
      consistency: Math.round((Math.min(28, cardio + gym) / 28) * 100),
      distanceKm: Number(distanceKm.toFixed(1)),
      durationMin,
      sleep: avg(recLogs.map((r) => r.sleepQuality)),
      energy: avg(recLogs.map((r) => r.energyLevel)),
      soreness: avg(recLogs.map((r) => r.muscleSoreness)),
    };
  });
}

export function getDailyActivitySeries(data: FitnessStoreData, weekNumber: number) {
  return DAYS_OF_WEEK.map((day) => {
    const sessionDone = data.completedSessions.some(
      (s) => s.weekNumber === weekNumber && s.day === day
    );
    const cardioLog = data.cardioLogs.find(
      (c) => c.weekNumber === weekNumber && c.day === day
    );
    const recoveryLog = data.recoveryLogs.find(
      (r) => r.weekNumber === weekNumber && r.day === day
    );
    return {
      day: day.slice(0, 3),
      label: day.slice(0, 3),
      fullDay: day,
      completed: sessionDone ? 1 : 0,
      distanceKm: cardioLog?.distanceKm ?? 0,
      durationMin: cardioLog?.totalDurationMin ?? 0,
      rpe: cardioLog?.avgRpe ?? 0,
      sleep: recoveryLog?.sleepQuality ?? 0,
      soreness: recoveryLog?.muscleSoreness ?? 0,
      energy: recoveryLog?.energyLevel ?? 0,
    };
  });
}

export function getExerciseProgressionSeries(data: FitnessStoreData, exerciseId: string) {
  return data.gymLogs
    .filter((l) => l.exerciseId === exerciseId)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      date: l.date.slice(5), // MM-DD
      label: `W${l.weekNumber} (${l.date.slice(5)})`,
      weightKg: l.weightKg,
      setsDone: l.setsDone,
      formRating: l.formRating,
    }));
}

export function getStrengthVolumeSummary(data: FitnessStoreData, weekNumber: number) {
  const logs = data.gymLogs.filter((l) => l.weekNumber === weekNumber);
  const totalSets = logs.reduce((s, l) => s + l.setsDone, 0);
  const avgForm = logs.length
    ? Number((logs.reduce((s, l) => s + l.formRating, 0) / logs.length).toFixed(1))
    : null;
  const totalVolumeKg = logs.reduce((sum, l) => {
    const repNum = parseFloat(l.repsDone.split('-')[0].split('/')[0]) || 0;
    return sum + l.weightKg * l.setsDone * repNum;
  }, 0);
  return {
    exercisesLogged: logs.length,
    totalSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    avgForm,
  };
}
