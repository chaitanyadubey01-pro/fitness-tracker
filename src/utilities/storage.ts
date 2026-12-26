import {
  ChecklistItemState,
  DailyChecklistEntry,
  DayOfWeek,
  FitnessStoreData,
} from '../types/fitness';
import {
  ALL_GYM_EXERCISES,
  DAILY_SCHEDULES,
  GYM_ROUTINES,
  WEEKLY_CALENDAR,
} from '../data/workbookData';
import { toISODate } from './dateUtils';

const STORAGE_KEY = 'fitness_tracker_state_v1';

/**
 * Storage adapter interface designed so localStorage can be swapped
 * cleanly with a cloud backend (e.g. Supabase / Firebase / REST API)
 * without refactoring UI components.
 */
export interface PersistenceAdapter {
  load(): FitnessStoreData | null;
  save(data: FitnessStoreData): void;
  clear(): void;
}

class LocalStorageAdapter implements PersistenceAdapter {
  load(): FitnessStoreData | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as FitnessStoreData;
    } catch {
      return null;
    }
  }

  save(data: FitnessStoreData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

export const storageAdapter: PersistenceAdapter = new LocalStorageAdapter();

export function buildDefaultChecklistForDay(
  day: DayOfWeek,
  weekNumber: number,
  date = toISODate()
): DailyChecklistEntry {
  const calendarItem = WEEKLY_CALENDAR.find((c) => c.day === day);
  let items: ChecklistItemState[] = [];

  if (calendarItem?.category === 'gym' && calendarItem.gymRoutineId) {
    const routine = GYM_ROUTINES.find((r) => r.id === calendarItem.gymRoutineId);
    if (routine) {
      items = routine.exercises.map((ex) => ({
        id: ex.id,
        label: ex.name,
        targetSets: String(ex.targetSets),
        targetRepsDuration: ex.targetReps,
        done: false,
        completed: false,
        notes: '',
      }));
    }
  } else {
    const detail = DAILY_SCHEDULES[day];
    items = detail.phases.map((p) => ({
      id: p.id,
      label: `${p.phase}: ${p.activity}`,
      targetSets: '1',
      targetRepsDuration: p.durationTarget,
      done: false,
      completed: false,
      notes: '',
    }));
  }

  return {
    date,
    day,
    weekNumber,
    startTime: '',
    finishTime: '',
    totalDuration: '',
    items,
    warmUpCompleted: null,
    mainWorkoutCompleted: null,
    coolDownCompleted: null,
    overallEnergy: 7,
    difficulty: '',
    performanceNotes: '',
    sessionCompleted: false,
  };
}

export function createEmptyStoreData(): FitnessStoreData {
  return {
    version: 1,
    lastUpdated: new Date().toISOString(),
    isDemoDataActive: false,
    preferences: {
      athleteName: 'Athlete',
      weightUnit: 'kg',
      distanceUnit: 'km',
      currentWeek: 1,
      programStartDate: toISODate(),
      dailyHydrationTargetL: 2.5,
      sleepTargetHours: 8,
      cloudSyncPlaceholderUrl: '',
      autoStartRestTimer: true,
    },
    completedSessions: [],
    gymLogs: [],
    cardioLogs: [],
    recoveryLogs: [],
    dailyChecklists: {},
    recoveryDrillsDone: {},
    weeklyAchievements: {},
  };
}

/**
 * Optional explicit sample data generator (only triggered if user clicks
 * "Load Sample Preview Logs" in Settings or Analytics). Never loaded by default
 * so initial state respects exact workbook data without invented logs.
 */
export function createOptionalSampleData(current: FitnessStoreData): FitnessStoreData {
  const today = new Date();
  const daysAgo = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return toISODate(d);
  };

  const w = current.preferences.currentWeek;

  const findEx = (id: string) => ALL_GYM_EXERCISES.find((e) => e.id === id)!;

  return {
    ...current,
    isDemoDataActive: true,
    lastUpdated: new Date().toISOString(),
    completedSessions: [
      { id: 'demo-s1', date: daysAgo(4), day: 'Monday', weekNumber: w, sessionType: 'Outdoor Cardio', category: 'cardio', durationMin: 64, distanceKm: 3.1, notes: 'Steady conversational pace' },
      { id: 'demo-s2', date: daysAgo(3), day: 'Tuesday', weekNumber: w, sessionType: 'Gym - Full Body A', category: 'gym', durationMin: 82, notes: 'Clean depth on goblet squats' },
      { id: 'demo-s3', date: daysAgo(2), day: 'Wednesday', weekNumber: w, sessionType: 'Outdoor Cardio', category: 'cardio', durationMin: 68, distanceKm: 3.5, notes: '8 rounds walk/jog completed' },
      { id: 'demo-s4', date: daysAgo(1), day: 'Thursday', weekNumber: w, sessionType: 'Gym - Full Body B', category: 'gym', durationMin: 80, notes: 'Strong hamstring stretch on RDL' },
    ],
    cardioLogs: [
      { id: 'demo-c1', date: daysAgo(4), weekNumber: w, day: 'Monday', sessionName: 'Steady-State Jog/Walk', distanceKm: 3.1, totalDurationMin: 64, runningTimeMin: 30, walkingTimeMin: 34, avgRpe: 5.5, improvementNote: 'Controlled breathing throughout' },
      { id: 'demo-c2', date: daysAgo(2), weekNumber: w, day: 'Wednesday', sessionName: 'Walk-Jog Intervals', distanceKm: 3.5, totalDurationMin: 68, runningTimeMin: 18, walkingTimeMin: 50, avgRpe: 6, improvementNote: 'Completed 9 rounds cleanly' },
      { id: 'demo-c3', date: daysAgo(9), weekNumber: Math.max(1, w - 1), day: 'Friday', sessionName: 'Progressive Running', distanceKm: 3.2, totalDurationMin: 62, runningTimeMin: 24, walkingTimeMin: 38, avgRpe: 6.5, improvementNote: 'Even negative split' },
      { id: 'demo-c4', date: daysAgo(7), weekNumber: Math.max(1, w - 1), day: 'Sunday', sessionName: 'Easy Recovery Walk', distanceKm: 2.6, totalDurationMin: 52, runningTimeMin: 0, walkingTimeMin: 52, avgRpe: 3, improvementNote: 'Legs felt refreshed' },
    ],
    gymLogs: [
      { id: 'demo-g1', date: daysAgo(3), weekNumber: w, exerciseId: 'gym-a-1', exerciseName: findEx('gym-a-1').name, weightKg: 24, setsDone: 3, repsDone: '10', formRating: 5, techniqueNotes: 'Chest tall, heels grounded', improvementNote: '+2 kg vs baseline' },
      { id: 'demo-g2', date: daysAgo(3), weekNumber: w, exerciseId: 'gym-a-2', exerciseName: findEx('gym-a-2').name, weightKg: 32, setsDone: 3, repsDone: '10', formRating: 4, techniqueNotes: 'Smooth eccentric tempo', improvementNote: 'Stable lockout' },
      { id: 'demo-g3', date: daysAgo(3), weekNumber: w, exerciseId: 'gym-a-3', exerciseName: findEx('gym-a-3').name, weightKg: 45, setsDone: 3, repsDone: '10', formRating: 4, techniqueNotes: 'Full scapular depression', improvementNote: 'Better mind-muscle control' },
      { id: 'demo-g4', date: daysAgo(1), weekNumber: w, exerciseId: 'gym-b-1', exerciseName: findEx('gym-b-1').name, weightKg: 36, setsDone: 3, repsDone: '10', formRating: 5, techniqueNotes: 'Neutral spine, deep hinge', improvementNote: 'Solid tension' },
      { id: 'demo-g5', date: daysAgo(1), weekNumber: w, exerciseId: 'gym-b-3', exerciseName: findEx('gym-b-3').name, weightKg: 28, setsDone: 3, repsDone: '10', formRating: 4, techniqueNotes: '30-deg bench angle', improvementNote: 'Steady reps' },
      { id: 'demo-g6', date: daysAgo(1), weekNumber: w, exerciseId: 'gym-b-5', exerciseName: findEx('gym-b-5').name, weightKg: 20, setsDone: 3, repsDone: '8/leg', formRating: 4, techniqueNotes: 'Controlled knee tracking', improvementNote: 'Improved balance' },
    ],
    recoveryLogs: [
      { id: 'demo-r1', date: daysAgo(4), weekNumber: w, day: 'Monday', sleepQuality: 4, muscleSoreness: 2, energyLevel: 4, notes: 'Felt fresh starting the week' },
      { id: 'demo-r2', date: daysAgo(3), weekNumber: w, day: 'Tuesday', sleepQuality: 4, muscleSoreness: 2, energyLevel: 5, notes: 'Great energy for Full Body A' },
      { id: 'demo-r3', date: daysAgo(2), weekNumber: w, day: 'Wednesday', sleepQuality: 5, muscleSoreness: 3, energyLevel: 4, notes: 'Mild quad tightness after squats' },
      { id: 'demo-r4', date: daysAgo(1), weekNumber: w, day: 'Thursday', sleepQuality: 4, muscleSoreness: 2, energyLevel: 4, notes: 'Consistent hydration paid off' },
    ],
    weeklyAchievements: {
      ...current.weeklyAchievements,
      [w]: '4 consecutive sessions logged with steady form and controlled RPE.',
    },
  };
}
