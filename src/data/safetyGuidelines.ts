import { SafetyGuideline } from '../types/fitness';

/**
 * Beginner training safety principles (aligned with workbook guidance & safety policy).
 */
export const BEGINNER_SAFETY_GUIDELINES: SafetyGuideline[] = [
  {
    id: 'no-max-lifting',
    title: 'No Maximal Lifting',
    description:
      'Use moderate, controllable weights with crisp technique. Never test 1-rep maxes during this beginner 12-week hybrid program.',
    severity: 'critical',
    appliesTo: ['gym', 'progression'],
  },
  {
    id: 'stop-on-pain',
    title: 'Never Train Through Pain',
    description:
      'Stop immediately if you feel sharp pain, dizziness, chest discomfort, or unusual symptoms. Mild muscle effort is normal; joint pain is not.',
    severity: 'critical',
    appliesTo: ['gym', 'cardio', 'recovery'],
  },
  {
    id: 'optional-sprints',
    title: 'Sprinting Is Optional (Not Compulsory)',
    description:
      'Optional sprint intervals are only introduced from Week 5+ after 4+ weeks of consistent jogging—and only with proper preparation and supervision.',
    severity: 'caution',
    appliesTo: ['cardio', 'progression'],
  },
  {
    id: 'no-high-impact',
    title: 'Low-to-Moderate Impact Foundation',
    description:
      'High-impact plyometrics and all-out sprints are excluded from the initial beginner phase to protect joints, tendons, and recovery capacity.',
    severity: 'caution',
    appliesTo: ['gym', 'cardio'],
  },
  {
    id: 'single-variable-progression',
    title: 'Single-Variable Progression',
    description:
      'Never increase resistance, reps, running duration, AND distance in the same week. Change one variable, hold 1-2 weeks, then progress.',
    severity: 'caution',
    appliesTo: ['progression'],
  },
  {
    id: 'active-recovery',
    title: 'Prioritize Low-Intensity Active Recovery',
    description:
      'Keep Sunday walks easy (RPE 3-4), honor Weeks 4, 8, and 12 deloads (40-50% less volume), sleep 7-9 h, hydrate 2-3 L/day, and eat protein at every meal.',
    severity: 'recovery',
    appliesTo: ['cardio', 'recovery', 'progression'],
  },
];
