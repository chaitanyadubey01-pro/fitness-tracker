export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type DayShort = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type SessionCategory = 'cardio' | 'gym';

export type GymRoutineId = 'A' | 'B' | 'C';

export type NavPageId =
  | 'dashboard'
  | 'weekly-planner'
  | 'gym-workouts'
  | 'outdoor-cardio'
  | 'muscle-explorer'
  | 'daily-tracker'
  | 'progress-analytics'
  | 'program-12-week'
  | 'warmup-recovery'
  | 'settings';

export type DifficultyRating = 'Easy' | 'Mod' | 'Hard';

export interface WorkbookSheetMeta {
  index: number;
  sheetName: string;
  title: string;
  recordCount: number;
  description: string;
}

export interface WeeklyScheduleItem {
  day: DayOfWeek;
  dayShort: DayShort;
  sessionType: string;
  category: SessionCategory;
  gymRoutineId?: GymRoutineId;
  focus: string;
  intensity: string;
  duration: string;
  notes: string;
  targetDistanceKm?: { min: number; max: number };
  focusMuscles: string[];
}

export interface DailyPhase {
  id: string;
  phase: 'Warm-Up' | 'Preparation' | 'Main Workout' | 'Main' | 'Core' | 'Cool-Down' | 'Stretching' | 'Target';
  activity: string;
  durationTarget: string;
  intensity: string;
}

export interface DayDetailedSchedule {
  day: DayOfWeek;
  title: string;
  category: SessionCategory;
  phases: DailyPhase[];
}

export interface GymExercise {
  id: string;
  routineId: GymRoutineId;
  order: number;
  name: string;
  mainMuscle: string;
  /** Primary muscle IDs from Sheet 5 (5. Muscle Coverage) */
  primaryMuscles: string[];
  /** Secondary / synergistic muscle IDs from Sheet 5 */
  secondaryMuscles: string[];
  /** Combined primary + secondary IDs for quick highlighting */
  muscleIds: string[];
  setsReps: string;
  targetSets: number;
  targetReps: string;
  rest: string;
  restSeconds: number;
  instructions: string;
  commonMistakes: string;
  alternative: string;
  category: 'compound' | 'isolation' | 'core';
  isKeyLift?: 'squat' | 'press' | 'row';
}

export interface GymRoutine {
  id: GymRoutineId;
  name: string;
  subtitle: string;
  day: DayOfWeek;
  duration: string;
  intensity: string;
  focusMuscles: string[];
  exercises: GymExercise[];
}

export interface CardioStep {
  id: string;
  stage: 'Warm-up' | 'Prep' | 'Main' | 'Cool-down' | 'Stretching';
  activity: string;
  duration: string;
  intensity: string;
  effortGuide: string;
}

export interface CardioPhaseBreakdown {
  warmUp: { activity: string; duration: string; intensity: string };
  preparation?: { activity: string; duration: string; intensity: string };
  mainActivity: { activity: string; duration: string; intensity: string };
  coolDown: { activity: string; duration: string; intensity: string };
  stretching: { activity: string; duration: string; intensity: string };
  targetDistance: string;
}

export interface CardioRoutine {
  id: string;
  day: DayOfWeek;
  session: string;
  intensity: string;
  intensityLevel: 'low' | 'moderate';
  duration: string;
  targetDistanceRange: string;
  targetKmMin: number;
  targetKmMax: number;
  notes: string;
  phases: CardioPhaseBreakdown;
  steps: CardioStep[];
  focusMuscles: string[];
}

export interface MuscleCoverageEntry {
  id: string;
  name: string;
  region: 'Lower Body' | 'Back' | 'Chest' | 'Shoulders' | 'Arms' | 'Core';
  viewSide: 'front' | 'back' | 'both';
  exercisesAssigned: string[];
  trainingDays: DayShort[];
  role: 'Primary' | 'Secondary';
  description: string;
}

export interface ProgressionPhase {
  id: 'foundation' | 'build' | 'performance' | 'deload';
  weeksLabel: string;
  weekNumbers: number[];
  phase: 'Foundation' | 'Build' | 'Performance' | 'Deload / Recovery';
  focus: string;
  howToProgress: string;
  color: string;
}

export interface WeekRoadmapEntry {
  weekNumber: number;
  phaseId: 'foundation' | 'build' | 'performance';
  phaseName: 'Foundation' | 'Build' | 'Performance';
  isDeload: boolean;
  label: string;
  focus: string;
  guidance: string;
  color: string;
  sprintNoteAvailable: boolean;
}

export interface RecoveryDrill {
  id: string;
  category:
    | 'GENERAL WARM-UP'
    | 'DYNAMIC MOBILITY'
    | 'EXERCISE-SPECIFIC'
    | 'COOL-DOWN'
    | 'STRETCH - LEGS'
    | 'STRETCH - HIPS'
    | 'STRETCH - BACK'
    | 'STRETCH - SHOULDERS'
    | 'STRETCH - CHEST'
    | 'RECOVERY';
  drill: string;
  durationDose: string;
  durationSeconds?: number;
}

export interface ChecklistFieldSchema {
  key: string;
  label: string;
  type: 'text' | 'time' | 'yn' | 'scale-10' | 'difficulty' | 'textarea';
  range?: string;
}

export interface WeeklyProgressSectionSchema {
  id: 'gym' | 'cardio' | 'recovery';
  title: string;
  columns: string[];
  guidance: string;
}

export interface DashboardMetricDefinition {
  id:
    | 'cardio-sessions'
    | 'gym-sessions'
    | 'total-days'
    | 'weekly-consistency'
    | 'running-distance'
    | 'squat-weight'
    | 'press-weight'
    | 'row-weight'
    | 'sleep-quality'
    | 'muscle-soreness'
    | 'energy-level'
    | 'weekly-achievement';
  label: string;
  target: string;
  unit?: string;
  category: 'volume' | 'cardio' | 'strength' | 'recovery' | 'milestone';
}

export interface SafetyGuideline {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'caution' | 'recovery';
  appliesTo: Array<'gym' | 'cardio' | 'progression' | 'recovery'>;
}

// Persistent User Tracking State

export interface GymExerciseLog {
  id: string;
  date: string; // YYYY-MM-DD
  weekNumber: number;
  exerciseId: string;
  exerciseName: string;
  weightKg: number;
  setsDone: number;
  repsDone: string;
  formRating: number; // 1-5
  techniqueNotes: string;
  improvementNote: string;
}

export interface CardioSessionLog {
  id: string;
  date: string;
  weekNumber: number;
  day: DayOfWeek;
  sessionName: string;
  distanceKm: number;
  totalDurationMin: number;
  runningTimeMin: number;
  walkingTimeMin: number;
  avgRpe: number; // 1-10
  improvementNote: string;
}

export interface RecoveryLog {
  id: string;
  date: string;
  weekNumber: number;
  day: DayOfWeek;
  sleepQuality: number; // 1-5
  muscleSoreness: number; // 1-5
  energyLevel: number; // 1-5
  notes: string;
}

export interface ChecklistItemState {
  id: string;
  label: string;
  targetSets: string;
  targetRepsDuration: string;
  done: boolean;
  completed: boolean;
  notes: string;
}

export interface DailyChecklistEntry {
  date: string; // YYYY-MM-DD
  day: DayOfWeek;
  weekNumber: number;
  startTime: string;
  finishTime: string;
  totalDuration: string;
  items: ChecklistItemState[];
  warmUpCompleted: boolean | null;
  mainWorkoutCompleted: boolean | null;
  coolDownCompleted: boolean | null;
  overallEnergy: number; // 1-10
  difficulty: DifficultyRating | '';
  performanceNotes: string;
  sessionCompleted: boolean;
}

export interface CompletedSessionRecord {
  id: string;
  date: string;
  day: DayOfWeek;
  weekNumber: number;
  sessionType: string;
  category: SessionCategory;
  durationMin?: number;
  distanceKm?: number;
  notes?: string;
}

export interface WeeklyAchievementNote {
  weekNumber: number;
  achievement: string;
}

export interface UserPreferences {
  athleteName: string;
  weightUnit: 'kg' | 'lb';
  distanceUnit: 'km' | 'mi';
  currentWeek: number; // 1-12
  programStartDate: string; // YYYY-MM-DD
  dailyHydrationTargetL: number;
  sleepTargetHours: number;
  cloudSyncPlaceholderUrl: string;
  autoStartRestTimer: boolean;
}

export interface FitnessStoreData {
  version: number;
  lastUpdated: string;
  isDemoDataActive: boolean;
  preferences: UserPreferences;
  completedSessions: CompletedSessionRecord[];
  gymLogs: GymExerciseLog[];
  cardioLogs: CardioSessionLog[];
  recoveryLogs: RecoveryLog[];
  dailyChecklists: Record<string, DailyChecklistEntry>; // keyed by `${weekNumber}-${day}` or date
  recoveryDrillsDone: Record<string, string[]>; // keyed by YYYY-MM-DD -> drill IDs
  weeklyAchievements: Record<number, string>; // weekNumber -> text
}

export interface DashboardKPIs {
  cardioCompleted: number;
  cardioTarget: number;
  gymCompleted: number;
  gymTarget: number;
  totalDaysCompleted: number;
  totalDaysTarget: number;
  weeklyConsistencyPct: number;
  runningDistanceKm: number;
  runningTargetLabel: string;
  squatWeightKg: number | null;
  pressBenchWeightKg: number | null;
  rowPullWeightKg: number | null;
  avgSleepQuality: number | null;
  avgMuscleSoreness: number | null;
  avgEnergyLevel: number | null;
  weeklyAchievement: string;
  streakDays: number;
}
