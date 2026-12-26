import { RecoveryDrill } from '../../types/fitness';

/**
 * Source: 7Day_Hybrid_Training_Tracker.xlsx — Sheet 9: "9. Warmup & Recovery"
 */
export const RECOVERY_DRILLS: RecoveryDrill[] = [
  { id: 'rec-1', category: 'GENERAL WARM-UP', drill: 'Brisk walk / light cycle / easy jog', durationDose: '5-10 min (RPE 3-4)', durationSeconds: 300 },
  { id: 'rec-2', category: 'GENERAL WARM-UP', drill: 'Arm circles (fwd/back)', durationDose: '10 each direction' },
  { id: 'rec-3', category: 'GENERAL WARM-UP', drill: 'Hip circles + leg swings (fwd/back, side)', durationDose: '10/side' },
  { id: 'rec-4', category: 'GENERAL WARM-UP', drill: 'Ankle circles + torso twists', durationDose: '10/side' },
  { id: 'rec-5', category: 'DYNAMIC MOBILITY', drill: "World's Greatest Stretch (lunge + reach)", durationDose: '5/side' },
  { id: 'rec-6', category: 'DYNAMIC MOBILITY', drill: 'Cat-Cow', durationDose: '8-10 reps' },
  { id: 'rec-7', category: 'DYNAMIC MOBILITY', drill: 'Glute bridges (bodyweight)', durationDose: '10 reps' },
  { id: 'rec-8', category: 'DYNAMIC MOBILITY', drill: 'Band pull-aparts / wall slides', durationDose: '10-15 reps' },
  { id: 'rec-9', category: 'EXERCISE-SPECIFIC', drill: 'Leg day: bodyweight squats + walking lunges', durationDose: '2x10 each' },
  { id: 'rec-10', category: 'EXERCISE-SPECIFIC', drill: 'Push day: push-ups + shoulder dislocates', durationDose: '10 + 10' },
  { id: 'rec-11', category: 'EXERCISE-SPECIFIC', drill: 'Pull day: band rows + scapular pulls', durationDose: '2x12' },
  { id: 'rec-12', category: 'COOL-DOWN', drill: 'Walk / easy cycle to lower heart rate', durationDose: '3-5 min', durationSeconds: 240 },
  { id: 'rec-13', category: 'STRETCH - LEGS', drill: 'Standing quad stretch', durationDose: '30s/side', durationSeconds: 30 },
  { id: 'rec-14', category: 'STRETCH - LEGS', drill: 'Seated / standing hamstring stretch', durationDose: '30s/side', durationSeconds: 30 },
  { id: 'rec-15', category: 'STRETCH - LEGS', drill: 'Wall calf stretch', durationDose: '30s/side', durationSeconds: 30 },
  { id: 'rec-16', category: 'STRETCH - HIPS', drill: 'Kneeling hip flexor stretch', durationDose: '30s/side', durationSeconds: 30 },
  { id: 'rec-17', category: 'STRETCH - HIPS', drill: 'Figure-4 glute stretch (seated or lying)', durationDose: '30s/side', durationSeconds: 30 },
  { id: 'rec-18', category: 'STRETCH - BACK', drill: "Child's pose", durationDose: '30-45s', durationSeconds: 40 },
  { id: 'rec-19', category: 'STRETCH - BACK', drill: 'Cat-Cow', durationDose: '8-10 slow reps' },
  { id: 'rec-20', category: 'STRETCH - SHOULDERS', drill: 'Cross-body shoulder stretch', durationDose: '30s/side', durationSeconds: 30 },
  { id: 'rec-21', category: 'STRETCH - CHEST', drill: 'Doorway chest stretch', durationDose: '30s/side', durationSeconds: 30 },
  { id: 'rec-22', category: 'RECOVERY', drill: 'Sleep 7-9 h; hydrate 2-3 L/day; protein at each meal', durationDose: 'Daily' },
  { id: 'rec-23', category: 'RECOVERY', drill: 'Foam roll / gentle mobility on rest-activity days', durationDose: '10 min', durationSeconds: 600 },
  { id: 'rec-24', category: 'RECOVERY', drill: 'Stop if sharp pain, dizziness or unusual symptoms', durationDose: 'Immediately' },
];
