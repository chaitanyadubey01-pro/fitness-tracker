/**
 * Central barrel export for the complete 10-worksheet Excel database
 * sourced from 7Day_Hybrid_Training_Tracker.xlsx.
 */
export { DAYS_OF_WEEK, WEEKLY_CALENDAR } from './workbook/sheet01WeeklyCalendar';
export { DAILY_SCHEDULES } from './workbook/sheet02DailySchedule';
export { GYM_ROUTINES, ALL_GYM_EXERCISES } from './workbook/sheet03GymWorkouts';
export {
  CARDIO_ROUTINES,
  OPTIONAL_SPRINT_INTERVALS_NOTE,
} from './workbook/sheet04OutdoorCardio';
export { MUSCLE_COVERAGE } from './workbook/sheet05MuscleCoverage';
export {
  DAILY_CHECKLIST_SLOT_COUNT,
  DAILY_CHECKLIST_META_FIELDS,
  DAILY_CHECKLIST_TABLE_COLUMNS,
  DAILY_CHECKLIST_REFLECTION_FIELDS,
} from './workbook/sheet06DailyChecklist';
export { WEEKLY_PROGRESS_SECTIONS } from './workbook/sheet07WeeklyProgress';
export {
  PROGRESSION_PHASES,
  DELOAD_WEEKS,
  PROGRESSION_GOLDEN_RULE,
  TWELVE_WEEK_ROADMAP,
} from './workbook/sheet08Progression';
export { RECOVERY_DRILLS } from './workbook/sheet09WarmupRecovery';
export { DASHBOARD_METRICS_CONFIG } from './workbook/sheet10Dashboard';
export { BEGINNER_SAFETY_GUIDELINES } from './safetyGuidelines';
export { EXERCISE_DEMOS } from './exerciseDemos';
export type { ExerciseDemoEntry, DemoRigType, DemoEquipment } from './exerciseDemos';
export {
  WORKBOOK_SOURCE_FILE,
  WORKBOOK_SHEETS_CATALOG,
  getCalendarItemByDay,
  getRoutineById,
  getCardioRoutineByDay,
  getWeekPlan,
  getMuscleById,
  getExercisesForMuscle,
  getMusclesForExercise,
  getExerciseDemo,
  getSafetyGuidelinesFor,
  getMuscleCoverageStats,
} from './selectors';
