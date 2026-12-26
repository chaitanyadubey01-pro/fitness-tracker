import { ChecklistFieldSchema } from '../../types/fitness';

/**
 * Source: 7Day_Hybrid_Training_Tracker.xlsx — Sheet 6: "6. Daily Checklist"
 */
export const DAILY_CHECKLIST_SLOT_COUNT = 13;

export const DAILY_CHECKLIST_META_FIELDS: ChecklistFieldSchema[] = [
  { key: 'startTime', label: 'Start Time', type: 'time' },
  { key: 'finishTime', label: 'Finish Time', type: 'time' },
  { key: 'totalDuration', label: 'Total Duration', type: 'text' },
];

export const DAILY_CHECKLIST_TABLE_COLUMNS = [
  'Done',
  'Exercise',
  'Target Sets',
  'Target Reps/Duration',
  'Completed',
  'Notes',
] as const;

export const DAILY_CHECKLIST_REFLECTION_FIELDS: ChecklistFieldSchema[] = [
  { key: 'warmUpCompleted', label: 'Warm-Up Completed (Y/N)', type: 'yn' },
  { key: 'mainWorkoutCompleted', label: 'Main Workout Completed (Y/N)', type: 'yn' },
  { key: 'coolDownCompleted', label: 'Cool-Down Completed (Y/N)', type: 'yn' },
  { key: 'overallEnergy', label: 'Overall Energy Level (1-10)', type: 'scale-10', range: '1-10' },
  { key: 'difficulty', label: 'Workout Difficulty (Easy/Mod/Hard)', type: 'difficulty' },
  { key: 'performanceNotes', label: 'Notes about Performance', type: 'textarea' },
];
