import {
  CardioRoutine,
  DayOfWeek,
  GymExercise,
  GymRoutine,
  GymRoutineId,
  MuscleCoverageEntry,
  SafetyGuideline,
  WeekRoadmapEntry,
  WeeklyScheduleItem,
  WorkbookSheetMeta,
} from '../types/fitness';
import { WEEKLY_CALENDAR } from './workbook/sheet01WeeklyCalendar';
import { DAILY_SCHEDULES } from './workbook/sheet02DailySchedule';
import { ALL_GYM_EXERCISES, GYM_ROUTINES } from './workbook/sheet03GymWorkouts';
import { CARDIO_ROUTINES } from './workbook/sheet04OutdoorCardio';
import { MUSCLE_COVERAGE } from './workbook/sheet05MuscleCoverage';
import { DAILY_CHECKLIST_SLOT_COUNT } from './workbook/sheet06DailyChecklist';
import { WEEKLY_PROGRESS_SECTIONS } from './workbook/sheet07WeeklyProgress';
import { TWELVE_WEEK_ROADMAP } from './workbook/sheet08Progression';
import { RECOVERY_DRILLS } from './workbook/sheet09WarmupRecovery';
import { DASHBOARD_METRICS_CONFIG } from './workbook/sheet10Dashboard';
import { BEGINNER_SAFETY_GUIDELINES } from './safetyGuidelines';
import { EXERCISE_DEMOS, ExerciseDemoEntry } from './exerciseDemos';

export const WORKBOOK_SOURCE_FILE = '7Day_Hybrid_Training_Tracker.xlsx';

export const WORKBOOK_SHEETS_CATALOG: WorkbookSheetMeta[] = [
  { index: 1, sheetName: '1. Weekly Calendar', title: 'Weekly Calendar', recordCount: WEEKLY_CALENDAR.length, description: '7-day hybrid split (4 cardio + 3 gym days)' },
  { index: 2, sheetName: '2. Daily Schedule', title: 'Daily Schedule', recordCount: Object.values(DAILY_SCHEDULES).reduce((s, d) => s + d.phases.length, 0), description: 'Detailed phase-by-phase breakdown for Mon–Sun' },
  { index: 3, sheetName: '3. Gym Workouts', title: 'Gym Workouts', recordCount: ALL_GYM_EXERCISES.length, description: '3 full-body routines (A: 11, B: 11, C: 12 exercises)' },
  { index: 4, sheetName: '4. Outdoor Cardio', title: 'Outdoor Cardio', recordCount: CARDIO_ROUTINES.length, description: '4 structured outdoor sessions + optional sprint note' },
  { index: 5, sheetName: '5. Muscle Coverage', title: 'Muscle Coverage', recordCount: MUSCLE_COVERAGE.length, description: '22 full-body muscle groups mapped primary & secondary' },
  { index: 6, sheetName: '6. Daily Checklist', title: 'Daily Checklist', recordCount: DAILY_CHECKLIST_SLOT_COUNT, description: 'Session checklist template with times, energy & notes' },
  { index: 7, sheetName: '7. Weekly Progress', title: 'Weekly Progress', recordCount: WEEKLY_PROGRESS_SECTIONS.length, description: 'Gym, Cardio & Recovery weekly progress tracking tables' },
  { index: 8, sheetName: '8. 12-Week Progression', title: '12-Week Progression', recordCount: TWELVE_WEEK_ROADMAP.length, description: 'Foundation, Build, Performance & Deload weeks (4, 8, 12)' },
  { index: 9, sheetName: '9. Warmup & Recovery', title: 'Warmup & Recovery', recordCount: RECOVERY_DRILLS.length, description: '24 warm-up, mobility, cool-down, stretch & recovery drills' },
  { index: 10, sheetName: '10. Dashboard', title: 'Dashboard', recordCount: DASHBOARD_METRICS_CONFIG.length, description: '12 weekly & monthly performance target metrics' },
];

export function getCalendarItemByDay(day: DayOfWeek): WeeklyScheduleItem {
  return WEEKLY_CALENDAR.find((item) => item.day === day) ?? WEEKLY_CALENDAR[0];
}

export function getRoutineById(id: GymRoutineId): GymRoutine {
  return GYM_ROUTINES.find((r) => r.id === id) ?? GYM_ROUTINES[0];
}

export function getCardioRoutineByDay(day?: DayOfWeek): CardioRoutine | undefined {
  if (!day) return undefined;
  return CARDIO_ROUTINES.find((c) => c.day === day);
}

export function getWeekPlan(weekNumber: number): WeekRoadmapEntry {
  const safe = Math.max(1, Math.min(12, Math.round(weekNumber)));
  return TWELVE_WEEK_ROADMAP[safe - 1];
}

export function getMuscleById(muscleId: string): MuscleCoverageEntry | undefined {
  return MUSCLE_COVERAGE.find((m) => m.id === muscleId);
}

/**
 * Dynamically resolves all gym exercises that target a given muscle ID,
 * separated into Primary and Secondary stimulation.
 */
export function getExercisesForMuscle(muscleId: string): {
  primary: GymExercise[];
  secondary: GymExercise[];
} {
  return {
    primary: ALL_GYM_EXERCISES.filter((ex) => ex.primaryMuscles.includes(muscleId)),
    secondary: ALL_GYM_EXERCISES.filter((ex) => ex.secondaryMuscles.includes(muscleId)),
  };
}

/**
 * Dynamically resolves readable primary and secondary muscle names for an exercise.
 */
export function getMusclesForExercise(exercise: GymExercise): {
  primary: MuscleCoverageEntry[];
  secondary: MuscleCoverageEntry[];
} {
  const lookup = (ids: string[]) =>
    ids
      .map((id) => getMuscleById(id))
      .filter((m): m is MuscleCoverageEntry => Boolean(m));

  return {
    primary: lookup(exercise.primaryMuscles),
    secondary: lookup(exercise.secondaryMuscles),
  };
}

export function getSafetyGuidelinesFor(
  context: 'gym' | 'cardio' | 'progression' | 'recovery'
): SafetyGuideline[] {
  return BEGINNER_SAFETY_GUIDELINES.filter((g) => g.appliesTo.includes(context));
}

export function getExerciseDemo(exerciseId: string): ExerciseDemoEntry | undefined {
  return EXERCISE_DEMOS[exerciseId];
}

export function getMuscleCoverageStats() {
  const primaryGroups = MUSCLE_COVERAGE.filter((m) => m.role === 'Primary').length;
  const secondaryGroups = MUSCLE_COVERAGE.filter((m) => m.role === 'Secondary').length;
  return {
    totalMuscleGroups: MUSCLE_COVERAGE.length,
    primaryGroups,
    secondaryGroups,
    totalExercises: ALL_GYM_EXERCISES.length,
    totalCardioRoutines: CARDIO_ROUTINES.length,
    totalRecoveryDrills: RECOVERY_DRILLS.length,
  };
}
