import { CardioRoutine } from '../../types/fitness';

/**
 * Source: 7Day_Hybrid_Training_Tracker.xlsx — Sheet 4: "4. Outdoor Cardio"
 * Enriched with separated Cool-Down & Stretching phases from Sheet 2 ("2. Daily Schedule")
 * so every cardio session preserves warm-up, preparation, main activity, duration,
 * RPE intensity, distance target, cool-down, and stretching cleanly.
 */
export const CARDIO_ROUTINES: CardioRoutine[] = [
  {
    id: 'cardio-mon',
    day: 'Monday',
    session: 'Steady-State Jog/Walk',
    intensity: 'Moderate (RPE 5-6)',
    intensityLevel: 'moderate',
    duration: '60-75 min',
    targetDistanceRange: '2.5-3.5 km',
    targetKmMin: 2.5,
    targetKmMax: 3.5,
    notes: 'Build aerobic base',
    focusMuscles: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'core-deep'],
    phases: {
      warmUp: { activity: 'Brisk walk + arm circles + leg swings', duration: '8 min', intensity: 'RPE 3-4' },
      preparation: { activity: 'Easy jog 2 min / walk 1 min x 2', duration: '6 min', intensity: 'RPE 4-5' },
      mainActivity: { activity: 'Steady jog at conversational pace', duration: '25-35 min', intensity: 'RPE 5-6' },
      coolDown: { activity: 'Walking', duration: '8 min', intensity: 'RPE 3' },
      stretching: { activity: 'Full-body static stretches', duration: '10 min', intensity: 'Relaxed' },
      targetDistance: '2.5-3.5 km',
    },
    steps: [
      { id: 'c-mon-1', stage: 'Warm-up', activity: 'Brisk walk + arm circles + leg swings', duration: '8 min', intensity: 'RPE 3-4', effortGuide: 'Loose, relaxed' },
      { id: 'c-mon-2', stage: 'Prep', activity: 'Easy jog 2 min / walk 1 min x 2', duration: '6 min', intensity: 'RPE 4-5', effortGuide: 'Find rhythm' },
      { id: 'c-mon-3', stage: 'Main', activity: 'Steady jog at conversational pace', duration: '25-35 min', intensity: 'RPE 5-6', effortGuide: '2.5-3.5 km; can talk' },
      { id: 'c-mon-4', stage: 'Cool-down', activity: 'Walking', duration: '8 min', intensity: 'RPE 3', effortGuide: 'Lower heart rate gradually' },
      { id: 'c-mon-5', stage: 'Stretching', activity: 'Full-body static stretches', duration: '10 min', intensity: 'Relaxed', effortGuide: 'Static stretch' },
    ],
  },
  {
    id: 'cardio-wed',
    day: 'Wednesday',
    session: 'Walk-Jog Intervals',
    intensity: 'Moderate (RPE 5-7)',
    intensityLevel: 'moderate',
    duration: '60-75 min',
    targetDistanceRange: '3-4 km',
    targetKmMin: 3.0,
    targetKmMax: 4.0,
    notes: 'Interval tolerance',
    focusMuscles: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'hip-stabilisers', 'core-deep'],
    phases: {
      warmUp: { activity: 'Brisk walk + dynamic mobility', duration: '8 min', intensity: 'RPE 3-4' },
      preparation: { activity: 'Easy walk', duration: '3 min', intensity: 'RPE 3' },
      mainActivity: { activity: 'Walk 2 min / Jog 2 min x 8-10 rounds', duration: '32-40 min', intensity: 'RPE 5-7' },
      coolDown: { activity: 'Walking', duration: '8 min', intensity: 'RPE 3' },
      stretching: { activity: 'Legs, hips, back', duration: '10 min', intensity: 'Relaxed' },
      targetDistance: '3-4 km',
    },
    steps: [
      { id: 'c-wed-1', stage: 'Warm-up', activity: 'Brisk walk + dynamic mobility', duration: '8 min', intensity: 'RPE 3-4', effortGuide: 'Loose' },
      { id: 'c-wed-2', stage: 'Prep', activity: 'Easy walk', duration: '3 min', intensity: 'RPE 3', effortGuide: 'Relaxed' },
      { id: 'c-wed-3', stage: 'Main', activity: 'Walk 2 min / Jog 2 min x 8-10 rounds', duration: '32-40 min', intensity: 'RPE 5-7', effortGuide: '3-4 km; jog RPE 6' },
      { id: 'c-wed-4', stage: 'Cool-down', activity: 'Walking', duration: '8 min', intensity: 'RPE 3', effortGuide: 'Easy recovery walk' },
      { id: 'c-wed-5', stage: 'Stretching', activity: 'Legs, hips, back', duration: '10 min', intensity: 'Relaxed', effortGuide: 'Static stretch' },
    ],
  },
  {
    id: 'cardio-fri',
    day: 'Friday',
    session: 'Progressive Running',
    intensity: 'Moderate (RPE 6-7)',
    intensityLevel: 'moderate',
    duration: '60-75 min',
    targetDistanceRange: '3-4 km',
    targetKmMin: 3.0,
    targetKmMax: 4.0,
    notes: 'Pace control',
    focusMuscles: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'hip-stabilisers', 'core-deep'],
    phases: {
      warmUp: { activity: 'Brisk walk + leg swings + ankle circles', duration: '8 min', intensity: 'RPE 3-4' },
      preparation: { activity: 'Easy jog', duration: '3 min', intensity: 'RPE 4' },
      mainActivity: { activity: 'Progressive run: easy (RPE 5) to moderate (RPE 7)', duration: '20-30 min', intensity: 'RPE 6-7' },
      coolDown: { activity: 'Walking', duration: '8 min', intensity: 'RPE 3' },
      stretching: { activity: 'Full-body', duration: '10 min', intensity: 'Relaxed' },
      targetDistance: '3-4 km',
    },
    steps: [
      { id: 'c-fri-1', stage: 'Warm-up', activity: 'Brisk walk + leg swings + ankle circles', duration: '8 min', intensity: 'RPE 3-4', effortGuide: 'Loose' },
      { id: 'c-fri-2', stage: 'Prep', activity: 'Easy jog', duration: '3 min', intensity: 'RPE 4', effortGuide: 'Relaxed' },
      { id: 'c-fri-3', stage: 'Main', activity: 'Progressive run (easy to moderate)', duration: '20-30 min', intensity: 'RPE 6-7', effortGuide: '3-4 km; never sprint' },
      { id: 'c-fri-4', stage: 'Cool-down', activity: 'Walking', duration: '8 min', intensity: 'RPE 3', effortGuide: 'Gradual cool-down' },
      { id: 'c-fri-5', stage: 'Stretching', activity: 'Full-body', duration: '10 min', intensity: 'Relaxed', effortGuide: 'Static stretch' },
    ],
  },
  {
    id: 'cardio-sun',
    day: 'Sunday',
    session: 'Easy Recovery Walk',
    intensity: 'Low (RPE 3-4)',
    intensityLevel: 'low',
    duration: '45-60 min',
    targetDistanceRange: '2-3 km',
    targetKmMin: 2.0,
    targetKmMax: 3.0,
    notes: 'Active recovery',
    focusMuscles: ['calves', 'quadriceps', 'glutes', 'hip-stabilisers'],
    phases: {
      warmUp: { activity: 'Gentle walking', duration: '5 min', intensity: 'RPE 2-3' },
      mainActivity: { activity: 'Relaxed walk at comfortable pace', duration: '30-40 min', intensity: 'RPE 3-4' },
      coolDown: { activity: 'Slow walking', duration: '5 min', intensity: 'RPE 2' },
      stretching: { activity: 'Gentle full-body mobility', duration: '10 min', intensity: 'Relaxed' },
      targetDistance: '2-3 km',
    },
    steps: [
      { id: 'c-sun-1', stage: 'Warm-up', activity: 'Gentle walking', duration: '5 min', intensity: 'RPE 2-3', effortGuide: 'Very easy' },
      { id: 'c-sun-2', stage: 'Main', activity: 'Relaxed walk at comfortable pace', duration: '30-40 min', intensity: 'RPE 3-4', effortGuide: '2-3 km; chat freely' },
      { id: 'c-sun-3', stage: 'Cool-down', activity: 'Slow walking', duration: '5 min', intensity: 'RPE 2', effortGuide: 'Active recovery' },
      { id: 'c-sun-4', stage: 'Stretching', activity: 'Gentle full-body mobility', duration: '10 min', intensity: 'Relaxed', effortGuide: 'Restore range of motion' },
    ],
  },
];

export const OPTIONAL_SPRINT_INTERVALS_NOTE =
  'SPRINT INTERVALS (OPTIONAL - WEEK 5+): 10 min warm-up -> 6-8 x (20s brisk run RPE 8 / 90s walk) -> 10 min cool-down. Only after 4+ weeks consistent jogging. Not compulsory for beginners.';
