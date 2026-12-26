import { DashboardMetricDefinition } from '../../types/fitness';

/**
 * Source: 7Day_Hybrid_Training_Tracker.xlsx — Sheet 10: "10. Dashboard"
 */
export const DASHBOARD_METRICS_CONFIG: DashboardMetricDefinition[] = [
  { id: 'cardio-sessions', label: 'Cardio sessions completed', target: '4 / 4', category: 'volume' },
  { id: 'gym-sessions', label: 'Gym sessions completed', target: '3 / 3', category: 'volume' },
  { id: 'total-days', label: 'Total training days', target: '7 / 7', category: 'volume' },
  { id: 'weekly-consistency', label: 'Weekly consistency %', target: '100 %', unit: '%', category: 'volume' },
  { id: 'running-distance', label: 'Running distance (km)', target: '2.5-4 km / session', unit: 'km', category: 'cardio' },
  { id: 'squat-weight', label: 'Squat weight (kg)', target: 'Progressive', unit: 'kg', category: 'strength' },
  { id: 'press-weight', label: 'Press / Bench weight (kg)', target: 'Progressive', unit: 'kg', category: 'strength' },
  { id: 'row-weight', label: 'Row / Pull weight (kg)', target: 'Progressive', unit: 'kg', category: 'strength' },
  { id: 'sleep-quality', label: 'Sleep quality (1-5)', target: '4-5', category: 'recovery' },
  { id: 'muscle-soreness', label: 'Muscle soreness (1-5)', target: '1-2 (mild)', category: 'recovery' },
  { id: 'energy-level', label: 'Energy level (1-5)', target: '4-5', category: 'recovery' },
  { id: 'weekly-achievement', label: 'Weekly achievement', target: '-', category: 'milestone' },
];
