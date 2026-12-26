import { DayDetailedSchedule, DayOfWeek } from '../../types/fitness';

/**
 * Source: 7Day_Hybrid_Training_Tracker.xlsx — Sheet 2: "2. Daily Schedule"
 */
export const DAILY_SCHEDULES: Record<DayOfWeek, DayDetailedSchedule> = {
  Monday: {
    day: 'Monday',
    title: 'Outdoor Cardio: Steady-State Jog/Walk',
    category: 'cardio',
    phases: [
      { id: 'mon-1', phase: 'Warm-Up', activity: 'Brisk walk + arm circles + leg swings', durationTarget: '8 min', intensity: 'RPE 3-4' },
      { id: 'mon-2', phase: 'Preparation', activity: 'Easy jog 2 min / walk 1 min x 2', durationTarget: '6 min', intensity: 'RPE 4-5' },
      { id: 'mon-3', phase: 'Main Workout', activity: 'Steady jog at conversational pace', durationTarget: '25-35 min', intensity: 'RPE 5-6' },
      { id: 'mon-4', phase: 'Cool-Down', activity: 'Walking', durationTarget: '8 min', intensity: 'RPE 3' },
      { id: 'mon-5', phase: 'Stretching', activity: 'Full-body static stretches', durationTarget: '10 min', intensity: 'Relaxed' },
      { id: 'mon-6', phase: 'Target', activity: 'Distance 2.5-3.5 km', durationTarget: '-', intensity: '-' },
    ],
  },
  Tuesday: {
    day: 'Tuesday',
    title: 'Gym: Full Body Strength A (Squat + Push)',
    category: 'gym',
    phases: [
      { id: 'tue-1', phase: 'Warm-Up', activity: 'Dynamic mobility + light cardio', durationTarget: '10 min', intensity: 'Easy' },
      { id: 'tue-2', phase: 'Main', activity: 'Goblet Squat 3x10 - DB Bench Press 3x10 - Lat Pulldown 3x10', durationTarget: '45 min', intensity: 'Moderate' },
      { id: 'tue-3', phase: 'Main', activity: 'DB Shoulder Press 3x10 - Leg Press 3x12 - Seated Cable Row 3x10', durationTarget: '20 min', intensity: 'Moderate' },
      { id: 'tue-4', phase: 'Main', activity: 'DB Bicep Curl 2x12 - Triceps Rope Pushdown 2x12 - Calf Raise 3x15', durationTarget: '15 min', intensity: 'Moderate' },
      { id: 'tue-5', phase: 'Core', activity: 'Plank 3x30s - Dead Bug 3x10/side', durationTarget: '10 min', intensity: 'Controlled' },
      { id: 'tue-6', phase: 'Cool-Down', activity: 'Static stretching', durationTarget: '5-10 min', intensity: 'Relaxed' },
    ],
  },
  Wednesday: {
    day: 'Wednesday',
    title: 'Outdoor Cardio: Walk-Jog Intervals',
    category: 'cardio',
    phases: [
      { id: 'wed-1', phase: 'Warm-Up', activity: 'Brisk walk + dynamic mobility', durationTarget: '8 min', intensity: 'RPE 3-4' },
      { id: 'wed-2', phase: 'Preparation', activity: 'Easy walk', durationTarget: '3 min', intensity: 'RPE 3' },
      { id: 'wed-3', phase: 'Main Workout', activity: 'Walk 2 min / Jog 2 min x 8-10 rounds', durationTarget: '32-40 min', intensity: 'RPE 5-7' },
      { id: 'wed-4', phase: 'Cool-Down', activity: 'Walking', durationTarget: '8 min', intensity: 'RPE 3' },
      { id: 'wed-5', phase: 'Stretching', activity: 'Legs, hips, back', durationTarget: '10 min', intensity: 'Relaxed' },
      { id: 'wed-6', phase: 'Target', activity: 'Distance 3-4 km', durationTarget: '-', intensity: '-' },
    ],
  },
  Thursday: {
    day: 'Thursday',
    title: 'Gym: Full Body Strength B (Hinge + Pull)',
    category: 'gym',
    phases: [
      { id: 'thu-1', phase: 'Warm-Up', activity: 'Dynamic mobility + light cardio', durationTarget: '10 min', intensity: 'Easy' },
      { id: 'thu-2', phase: 'Main', activity: 'Romanian Deadlift 3x10 - Assisted Pull-Up or Lat Pulldown 3x8-10', durationTarget: '25 min', intensity: 'Moderate' },
      { id: 'thu-3', phase: 'Main', activity: 'Incline DB Press 3x10 - Cable Face Pull 3x12 - Bulgarian Split Squat 3x8/leg', durationTarget: '25 min', intensity: 'Moderate' },
      { id: 'thu-4', phase: 'Main', activity: 'Seated Leg Curl 3x12 - Hammer Curl 2x12 - Overhead Triceps Ext 2x12', durationTarget: '15 min', intensity: 'Moderate' },
      { id: 'thu-5', phase: 'Main', activity: 'Hip Thrust 3x12 - Hanging Knee Raise 3x10 - Bird Dog 3x8/side', durationTarget: '15 min', intensity: 'Controlled' },
      { id: 'thu-6', phase: 'Cool-Down', activity: 'Static stretching', durationTarget: '5-10 min', intensity: 'Relaxed' },
    ],
  },
  Friday: {
    day: 'Friday',
    title: 'Outdoor Cardio: Progressive Running',
    category: 'cardio',
    phases: [
      { id: 'fri-1', phase: 'Warm-Up', activity: 'Brisk walk + leg swings + ankle circles', durationTarget: '8 min', intensity: 'RPE 3-4' },
      { id: 'fri-2', phase: 'Preparation', activity: 'Easy jog', durationTarget: '3 min', intensity: 'RPE 4' },
      { id: 'fri-3', phase: 'Main Workout', activity: 'Progressive run: easy (RPE 5) to moderate (RPE 7)', durationTarget: '20-30 min', intensity: 'RPE 6-7' },
      { id: 'fri-4', phase: 'Cool-Down', activity: 'Walking', durationTarget: '8 min', intensity: 'RPE 3' },
      { id: 'fri-5', phase: 'Stretching', activity: 'Full-body', durationTarget: '10 min', intensity: 'Relaxed' },
      { id: 'fri-6', phase: 'Target', activity: 'Distance 3-4 km', durationTarget: '-', intensity: '-' },
    ],
  },
  Saturday: {
    day: 'Saturday',
    title: 'Gym: Full Body Strength C (Mixed + Core)',
    category: 'gym',
    phases: [
      { id: 'sat-1', phase: 'Warm-Up', activity: 'Dynamic mobility + light cardio', durationTarget: '10 min', intensity: 'Easy' },
      { id: 'sat-2', phase: 'Main', activity: 'DB Lunges 3x10/leg - Barbell/Smith Squat 3x8-10 - Chest Fly 3x12', durationTarget: '25 min', intensity: 'Moderate' },
      { id: 'sat-3', phase: 'Main', activity: 'Single-Arm DB Row 3x10/arm - Lateral Raise 3x12 - Leg Extension 3x12', durationTarget: '20 min', intensity: 'Moderate' },
      { id: 'sat-4', phase: 'Main', activity: 'Cable Curl 2x12 - Triceps Dips 2x10 - Wrist Curl 2x15', durationTarget: '12 min', intensity: 'Moderate' },
      { id: 'sat-5', phase: 'Core', activity: 'Russian Twist 3x12/side - Side Plank 3x20s/side - Calf Raise 3x15', durationTarget: '13 min', intensity: 'Controlled' },
      { id: 'sat-6', phase: 'Cool-Down', activity: 'Static stretching', durationTarget: '5-10 min', intensity: 'Relaxed' },
    ],
  },
  Sunday: {
    day: 'Sunday',
    title: 'Outdoor Cardio: Easy Recovery Walk',
    category: 'cardio',
    phases: [
      { id: 'sun-1', phase: 'Warm-Up', activity: 'Gentle walking', durationTarget: '5 min', intensity: 'RPE 2-3' },
      { id: 'sun-2', phase: 'Main Workout', activity: 'Relaxed walk at comfortable pace', durationTarget: '30-40 min', intensity: 'RPE 3-4' },
      { id: 'sun-3', phase: 'Cool-Down', activity: 'Slow walking', durationTarget: '5 min', intensity: 'RPE 2' },
      { id: 'sun-4', phase: 'Stretching', activity: 'Gentle full-body mobility', durationTarget: '10 min', intensity: 'Relaxed' },
      { id: 'sun-5', phase: 'Target', activity: 'Distance 2-3 km', durationTarget: '-', intensity: '-' },
    ],
  },
};
