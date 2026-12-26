import { WeeklyProgressSectionSchema } from '../../types/fitness';

/**
 * Source: 7Day_Hybrid_Training_Tracker.xlsx — Sheet 7: "7. Weekly Progress"
 */
export const WEEKLY_PROGRESS_SECTIONS: WeeklyProgressSectionSchema[] = [
  {
    id: 'gym',
    title: 'Gym Progress',
    columns: [
      'Exercise',
      'Weight Used',
      'Sets Done',
      'Reps Done',
      'Form (1-5)',
      'Technique Notes',
      'Improvement vs Last Week',
    ],
    guidance: 'Log controllable weights and rate form honestly. Progress one variable only when technique is solid.',
  },
  {
    id: 'cardio',
    title: 'Cardio Progress',
    columns: [
      'Session',
      'Distance (km)',
      'Total Duration',
      'Running Time',
      'Walking Time',
      'Avg Perceived Effort (RPE)',
      'Improvement vs Last Session',
    ],
    guidance: 'Track running vs walking splits and keep effort conversational on aerobic and recovery days.',
  },
  {
    id: 'recovery',
    title: 'Recovery',
    columns: [
      'Day',
      'Sleep Quality (1-5)',
      'Muscle Soreness (1-5)',
      'Energy Level (1-5)',
      'General Recovery Notes',
    ],
    guidance: 'Target sleep 4-5, soreness 1-2 (mild), and energy 4-5. Adjust volume if fatigue accumulates.',
  },
];
