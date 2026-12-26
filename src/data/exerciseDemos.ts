export type DemoRigType =
  | 'squat'
  | 'bench_press'
  | 'lat_pulldown'
  | 'shoulder_press'
  | 'leg_press'
  | 'cable_row'
  | 'bicep_curl'
  | 'triceps_pushdown'
  | 'calf_raise'
  | 'plank'
  | 'dead_bug'
  | 'rdl'
  | 'pull_up'
  | 'incline_press'
  | 'face_pull'
  | 'split_squat'
  | 'leg_curl'
  | 'hammer_curl'
  | 'overhead_triceps'
  | 'hip_thrust'
  | 'hanging_knee_raise'
  | 'bird_dog'
  | 'lunges'
  | 'barbell_squat'
  | 'chest_fly'
  | 'single_arm_row'
  | 'lateral_raise'
  | 'leg_extension'
  | 'cable_curl'
  | 'triceps_dips'
  | 'wrist_curl'
  | 'russian_twist'
  | 'side_plank';

export type DemoEquipment =
  | 'dumbbell'
  | 'barbell'
  | 'cable'
  | 'bench'
  | 'machine'
  | 'bodyweight'
  | 'bar';

export interface ExerciseDemoEntry {
  exerciseId: string;
  rig: DemoRigType;
  view: 'side' | 'front';
  equipment: DemoEquipment;
  cycleDurationSec: number;
  isIsometric?: boolean;
  /** Optional external licensed MP4/GIF URL for future drop-in replacement */
  mediaUrl?: string;
  breathingInstructions: string;
  beginnerTips: string[];
  phases: [
    { label: 'Start'; cue: string },
    { label: 'Lower / Setup'; cue: string },
    { label: 'Drive / Peak'; cue: string },
    { label: 'Finish'; cue: string }
  ];
}

/**
 * Central Exercise Demonstration Database covering all 34 exercises
 * across Workout A (11), Workout B (11), and Workout C (12).
 * Single source of truth referenced by Gym Workouts, Daily Tracker,
 * Exercise Detail Modal, and 3D Muscle Explorer.
 */
export const EXERCISE_DEMOS: Record<string, ExerciseDemoEntry> = {
  // ── WORKOUT A: Squat + Push Focus ─────────────────────────
  'gym-a-1': {
    exerciseId: 'gym-a-1',
    rig: 'squat',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 4.0,
    breathingInstructions: 'Inhale deeply and brace your core before sitting down; exhale steadily as you drive up through your heels.',
    beginnerTips: [
      'Start with a light dumbbell held vertically tight against your sternum.',
      'Push knees slightly outward so they track cleanly over your toes.',
      'Go only as deep as your heels stay flat and lower back stays neutral.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand tall, feet shoulder-width, DB hugged to chest.' },
      { label: 'Lower / Setup', cue: 'Sit hips back and down between knees, chest lifted.' },
      { label: 'Drive / Peak', cue: 'Reach comfortable bottom (~parallel), keep heels down.' },
      { label: 'Finish', cue: 'Press through mid-foot and heels to stand tall.' },
    ],
  },
  'gym-a-2': {
    exerciseId: 'gym-a-2',
    rig: 'bench_press',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 4.0,
    breathingInstructions: 'Inhale as you lower dumbbells slowly toward your chest; exhale smoothly while pressing overhead.',
    beginnerTips: [
      'Tuck elbows roughly 45 degrees from your ribs to protect shoulders.',
      'Keep shoulder blades gently pinched into the bench throughout.',
      'Plant feet firmly on the floor for stable balance.',
    ],
    phases: [
      { label: 'Start', cue: 'Lie flat on bench, DBs pressed straight above chest.' },
      { label: 'Lower / Setup', cue: 'Lower DBs under control with straight wrists.' },
      { label: 'Drive / Peak', cue: 'Pause briefly when elbows reach torso level.' },
      { label: 'Finish', cue: 'Press DBs up and slightly inward without banging them.' },
    ],
  },
  'gym-a-3': {
    exerciseId: 'gym-a-3',
    rig: 'lat_pulldown',
    view: 'front',
    equipment: 'cable',
    cycleDurationSec: 4.0,
    breathingInstructions: 'Exhale as you pull the bar smoothly to your upper chest; inhale as you control it back overhead.',
    beginnerTips: [
      'Lead the pull by driving your elbows downward toward your back pockets.',
      'Keep your torso tall with only a very slight lean back.',
      'Never pull the bar behind your neck.',
    ],
    phases: [
      { label: 'Start', cue: 'Grip bar wider than shoulders, arms extended overhead.' },
      { label: 'Lower / Setup', cue: 'Depress shoulders down and draw elbows vertically.' },
      { label: 'Drive / Peak', cue: 'Pull bar to upper chest, squeeze shoulder blades.' },
      { label: 'Finish', cue: 'Extend arms slowly back to a full overhead stretch.' },
    ],
  },
  'gym-a-4': {
    exerciseId: 'gym-a-4',
    rig: 'shoulder_press',
    view: 'front',
    equipment: 'dumbbell',
    cycleDurationSec: 4.0,
    breathingInstructions: 'Exhale smoothly as you press dumbbells overhead; inhale on the controlled descent to shoulder height.',
    beginnerTips: [
      'Brace abs and glutes so your lower back does not arch.',
      'Press slightly in front of your ears rather than behind your head.',
      'Use a seated bench with back support if you are still learning stability.',
    ],
    phases: [
      { label: 'Start', cue: 'Hold DBs at shoulder height, elbows slightly forward.' },
      { label: 'Lower / Setup', cue: 'Engage core and align wrists directly over elbows.' },
      { label: 'Drive / Peak', cue: 'Press overhead smoothly until arms are straight.' },
      { label: 'Finish', cue: 'Lower DBs under control back to shoulder level.' },
    ],
  },
  'gym-a-5': {
    exerciseId: 'gym-a-5',
    rig: 'leg_press',
    view: 'side',
    equipment: 'machine',
    cycleDurationSec: 4.2,
    breathingInstructions: 'Inhale as the sled lowers toward your chest; exhale steadily as you push the platform away.',
    beginnerTips: [
      'Never snap or lock your knees straight at the top.',
      'Stop lowering before your hips or lower back lift off the seat pad.',
      'Keep knees aligned with your second toe throughout.',
    ],
    phases: [
      { label: 'Start', cue: 'Feet shoulder-width on sled, slight bend in knees.' },
      { label: 'Lower / Setup', cue: 'Bend knees slowly bringing sled toward torso.' },
      { label: 'Drive / Peak', cue: 'Reach ~90 deg knee angle with hips glued to pad.' },
      { label: 'Finish', cue: 'Push evenly through heels, stopping shy of lockout.' },
    ],
  },
  'gym-a-6': {
    exerciseId: 'gym-a-6',
    rig: 'cable_row',
    view: 'side',
    equipment: 'cable',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Exhale as you pull the handle to your lower chest; inhale as you return forward with control.',
    beginnerTips: [
      'Sit upright with a proud chest—do not swing your lower back for momentum.',
      'Imagine pinching a pencil between your shoulder blades at the peak.',
      'Keep shoulders relaxed away from your ears.',
    ],
    phases: [
      { label: 'Start', cue: 'Sit tall with arms extended forward holding handle.' },
      { label: 'Lower / Setup', cue: 'Initiate pull by retracting shoulder blades.' },
      { label: 'Drive / Peak', cue: 'Draw handle to lower chest/ribs, pause 1 second.' },
      { label: 'Finish', cue: 'Extend arms smoothly back to starting posture.' },
    ],
  },
  'gym-a-7': {
    exerciseId: 'gym-a-7',
    rig: 'bicep_curl',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 3.6,
    breathingInstructions: 'Exhale as you curl the dumbbells upward; inhale slowly while lowering them back down.',
    beginnerTips: [
      'Pin your elbows gently alongside your ribs—avoid swinging them forward.',
      'Use a weight that keeps your torso completely still.',
      'Take 2 full seconds on the lowering phase for best control.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand tall, DBs at sides with palms facing forward.' },
      { label: 'Lower / Setup', cue: 'Lock elbows at sides and bend forearms upward.' },
      { label: 'Drive / Peak', cue: 'Squeeze biceps firmly near shoulder height.' },
      { label: 'Finish', cue: 'Lower DBs smoothly to full arm extension.' },
    ],
  },
  'gym-a-8': {
    exerciseId: 'gym-a-8',
    rig: 'triceps_pushdown',
    view: 'side',
    equipment: 'cable',
    cycleDurationSec: 3.6,
    breathingInstructions: 'Exhale as you press the rope down and spread the ends; inhale as elbows return to 90 degrees.',
    beginnerTips: [
      'Keep upper arms glued quietly beside your torso.',
      'Only your forearms should move—avoid leaning body weight onto the rope.',
      'Pause briefly at full elbow extension.',
    ],
    phases: [
      { label: 'Start', cue: 'Grip rope at chest height, elbows bent ~90 deg.' },
      { label: 'Lower / Setup', cue: 'Fix elbows at sides and push rope downward.' },
      { label: 'Drive / Peak', cue: 'Straighten arms cleanly, separating rope ends.' },
      { label: 'Finish', cue: 'Return slowly under control to 90 deg.' },
    ],
  },
  'gym-a-9': {
    exerciseId: 'gym-a-9',
    rig: 'calf_raise',
    view: 'side',
    equipment: 'bodyweight',
    cycleDurationSec: 3.4,
    breathingInstructions: 'Exhale smoothly as you rise onto the balls of your feet; inhale while lowering into a stretch.',
    beginnerTips: [
      'Pause 1 second at the top and 1 second at the bottom to stop bouncing.',
      'Keep a soft micro-bend in your knees rather than locking them hard.',
      'Hold a wall or bench lightly if working on balance.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand upright, feet hip-width, weight evenly balanced.' },
      { label: 'Lower / Setup', cue: 'Drive smoothly upward through balls of feet.' },
      { label: 'Drive / Peak', cue: 'Hold high tip-toe peak and squeeze calves.' },
      { label: 'Finish', cue: 'Lower heels gently down for a full calf stretch.' },
    ],
  },
  'gym-a-10': {
    exerciseId: 'gym-a-10',
    rig: 'plank',
    view: 'side',
    equipment: 'bodyweight',
    cycleDurationSec: 4.5,
    isIsometric: true,
    breathingInstructions: 'Breathe steadily through your nose and mouth—never hold your breath while bracing your core.',
    beginnerTips: [
      'Imagine pulling your elbows slightly back toward your toes to engage deep abs.',
      'Drop to your knees whenever your hips begin to sag.',
      'Look gently at the floor between your forearms to keep neck neutral.',
    ],
    phases: [
      { label: 'Start', cue: 'Elbows directly under shoulders, forearms flat.' },
      { label: 'Lower / Setup', cue: 'Step feet back, squeeze glutes and thighs.' },
      { label: 'Drive / Peak', cue: 'Hold straight head-to-heel line, core braced.' },
      { label: 'Finish', cue: 'Keep breathing rhythmically for full hold time.' },
    ],
  },
  'gym-a-11': {
    exerciseId: 'gym-a-11',
    rig: 'dead_bug',
    view: 'side',
    equipment: 'bodyweight',
    cycleDurationSec: 4.4,
    breathingInstructions: 'Exhale slowly as opposite arm and leg lower; inhale as they smoothly return to center.',
    beginnerTips: [
      'Press your lower back lightly into the floor the entire time.',
      'If your back lifts, shorten how far your leg reaches down.',
      'Move deliberately—slow control beats fast reps.',
    ],
    phases: [
      { label: 'Start', cue: 'On back, knees over hips (90 deg), arms straight up.' },
      { label: 'Lower / Setup', cue: 'Brace core and press lower back flat to floor.' },
      { label: 'Drive / Peak', cue: 'Extend opposite arm and leg close to floor.' },
      { label: 'Finish', cue: 'Draw limbs back to start and switch sides.' },
    ],
  },

  // ── WORKOUT B: Hinge + Pull Focus ─────────────────────────
  'gym-b-1': {
    exerciseId: 'gym-b-1',
    rig: 'rdl',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 4.2,
    breathingInstructions: 'Inhale while hinging hips back with dumbbells close to legs; exhale as you drive hips forward to stand.',
    beginnerTips: [
      'Think "push your hips back to touch a wall behind you" rather than bending forward.',
      'Keep dumbbells grazing close to your thighs and shins.',
      'Maintain a soft knee bend and completely flat spine.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand tall holding DBs in front of thighs.' },
      { label: 'Lower / Setup', cue: 'Push hips straight back while sliding DBs down legs.' },
      { label: 'Drive / Peak', cue: 'Stop around mid-shin when hamstring stretch peaks.' },
      { label: 'Finish', cue: 'Squeeze glutes and drive hips through to stand tall.' },
    ],
  },
  'gym-b-2': {
    exerciseId: 'gym-b-2',
    rig: 'pull_up',
    view: 'front',
    equipment: 'bar',
    cycleDurationSec: 4.2,
    breathingInstructions: 'Exhale as you pull your chest toward the bar; inhale while lowering smoothly to full arm length.',
    beginnerTips: [
      'Use an assisted machine or lat pulldown to keep reps smooth and controlled.',
      'Pull elbows downward and avoid kicking or swinging legs.',
      'Reset shoulder blades down away from ears at the start of every rep.',
    ],
    phases: [
      { label: 'Start', cue: 'Full dead hang with hands slightly outside shoulders.' },
      { label: 'Lower / Setup', cue: 'Draw shoulder blades down and bend elbows.' },
      { label: 'Drive / Peak', cue: 'Pull chin smoothly over bar / bar to upper chest.' },
      { label: 'Finish', cue: 'Lower under control back to straight arms.' },
    ],
  },
  'gym-b-3': {
    exerciseId: 'gym-b-3',
    rig: 'incline_press',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 4.0,
    breathingInstructions: 'Inhale while lowering dumbbells to your upper chest; exhale as you press them upward smoothly.',
    beginnerTips: [
      'Keep bench angle around 30–45 degrees (steeper turns it into a shoulder press).',
      'Lower dumbbells with elbows tucked ~45 degrees from your torso.',
      'Keep wrists stacked cleanly over your elbows.',
    ],
    phases: [
      { label: 'Start', cue: 'Sit on 30-45° incline bench, DBs pressed overhead.' },
      { label: 'Lower / Setup', cue: 'Lower DBs smoothly toward collarbone/upper chest.' },
      { label: 'Drive / Peak', cue: 'Pause lightly with elbows just below shoulder plane.' },
      { label: 'Finish', cue: 'Press straight up with controlled lockout.' },
    ],
  },
  'gym-b-4': {
    exerciseId: 'gym-b-4',
    rig: 'face_pull',
    view: 'side',
    equipment: 'cable',
    cycleDurationSec: 3.6,
    breathingInstructions: 'Exhale as you pull the rope toward your forehead/ears; inhale slowly while arms return forward.',
    beginnerTips: [
      'Keep weight light—this is a posture and shoulder-health movement.',
      'Pull thumbs slightly behind your ears with elbows high and wide.',
      'Keep your ribs stacked down so you do not lean back.',
    ],
    phases: [
      { label: 'Start', cue: 'Set cable at face height, hold rope with arms out.' },
      { label: 'Lower / Setup', cue: 'Draw rope apart as elbows flare high and wide.' },
      { label: 'Drive / Peak', cue: 'Hands frame ears, squeeze rear delts & upper back.' },
      { label: 'Finish', cue: 'Return slowly forward with shoulders protracted.' },
    ],
  },
  'gym-b-5': {
    exerciseId: 'gym-b-5',
    rig: 'split_squat',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 4.2,
    breathingInstructions: 'Inhale as your back knee lowers toward the floor; exhale strongly driving through your front heel.',
    beginnerTips: [
      'Start with bodyweight only until balance feels completely rock-solid.',
      'Keep most of your weight on the front foot—the back foot is just for balance.',
      'Slight forward torso lean emphasizes glutes while keeping spine flat.',
    ],
    phases: [
      { label: 'Start', cue: 'Front foot planted flat, rear laces resting on bench.' },
      { label: 'Lower / Setup', cue: 'Bend front knee smoothly, lowering back knee down.' },
      { label: 'Drive / Peak', cue: 'Hold balanced bottom position with front heel flat.' },
      { label: 'Finish', cue: 'Drive upward through front foot to tall stance.' },
    ],
  },
  'gym-b-6': {
    exerciseId: 'gym-b-6',
    rig: 'leg_curl',
    view: 'side',
    equipment: 'machine',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Exhale while curling heels under the seat; inhale slowly returning legs to near-straight.',
    beginnerTips: [
      'Lock the lap pad snugly so hips never rise off the seat.',
      'Avoid using momentum—take 2 full seconds extending legs back.',
      'Adjust the ankle roller pad just above your Achilles tendon.',
    ],
    phases: [
      { label: 'Start', cue: 'Seated upright with pad resting behind lower calves.' },
      { label: 'Lower / Setup', cue: 'Brace thighs firmly and pull heels downward/back.' },
      { label: 'Drive / Peak', cue: 'Squeeze hamstrings fully at bottom of curl.' },
      { label: 'Finish', cue: 'Extend knees slowly back to controlled start.' },
    ],
  },
  'gym-b-7': {
    exerciseId: 'gym-b-7',
    rig: 'hammer_curl',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 3.6,
    breathingInstructions: 'Exhale while curling thumbs up toward shoulders; inhale as dumbbells lower calmly.',
    beginnerTips: [
      'Keep wrists strictly neutral (thumbs pointing up) throughout the entire rep.',
      'Pin elbows softly next to your ribs with zero torso swing.',
      'Lower all the way down to build full forearm and bicep control.',
    ],
    phases: [
      { label: 'Start', cue: 'Hold DBs at sides with neutral palms-in grip.' },
      { label: 'Lower / Setup', cue: 'Keep elbows tucked and flex forearms upward.' },
      { label: 'Drive / Peak', cue: 'Bring thumbs up to front shoulder height.' },
      { label: 'Finish', cue: 'Lower DBs smoothly without rotating wrists.' },
    ],
  },
  'gym-b-8': {
    exerciseId: 'gym-b-8',
    rig: 'overhead_triceps',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Inhale gently as the dumbbell lowers behind your head; exhale while extending overhead.',
    beginnerTips: [
      'Keep elbows pointed mostly forward rather than flaring wide out.',
      'Brace your core so your lower back stays flat and neutral.',
      'Use a light weight to prioritize full stretch and elbow comfort.',
    ],
    phases: [
      { label: 'Start', cue: 'Hold DB overhead with both hands, elbows tall.' },
      { label: 'Lower / Setup', cue: 'Bend elbows slowly lowering DB behind head.' },
      { label: 'Drive / Peak', cue: 'Feel controlled triceps stretch without arching back.' },
      { label: 'Finish', cue: 'Extend forearms straight overhead cleanly.' },
    ],
  },
  'gym-b-9': {
    exerciseId: 'gym-b-9',
    rig: 'hip_thrust',
    view: 'side',
    equipment: 'bench',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Exhale sharply as you drive hips to the top and squeeze glutes; inhale as hips lower with control.',
    beginnerTips: [
      'Tuck your chin slightly and keep ribs down at the top to avoid arching your lower back.',
      'Aim for vertical shins (90° knee bend) at peak lockout.',
      'Master bodyweight glute bridges before adding dumbbell or bar load.',
    ],
    phases: [
      { label: 'Start', cue: 'Upper back on bench, knees bent, feet planted flat.' },
      { label: 'Lower / Setup', cue: 'Lower hips smoothly toward the floor.' },
      { label: 'Drive / Peak', cue: 'Drive through heels to flat torso line, squeeze glutes.' },
      { label: 'Finish', cue: 'Hold 1s at peak before lowering under control.' },
    ],
  },
  'gym-b-10': {
    exerciseId: 'gym-b-10',
    rig: 'hanging_knee_raise',
    view: 'side',
    equipment: 'bar',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Exhale as you curl knees upward toward your chest; inhale as you lower legs slowly without swinging.',
    beginnerTips: [
      'Start from a calm, dead-still hang—never swing your legs for momentum.',
      'Gently curl your tailbone upward at the top to truly work lower abs.',
      'Swap to lying leg raises if grip fatigues before abs.',
    ],
    phases: [
      { label: 'Start', cue: 'Hang calmly from bar with legs straight and quiet.' },
      { label: 'Lower / Setup', cue: 'Brace core and tuck pelvis slightly upward.' },
      { label: 'Drive / Peak', cue: 'Raise knees smoothly toward chest height.' },
      { label: 'Finish', cue: 'Lower legs slowly down without swinging.' },
    ],
  },
  'gym-b-11': {
    exerciseId: 'gym-b-11',
    rig: 'bird_dog',
    view: 'side',
    equipment: 'bodyweight',
    cycleDurationSec: 4.5,
    breathingInstructions: 'Exhale as you reach opposite arm and leg long; breathe calmly during the 2-second hold.',
    beginnerTips: [
      'Imagine balancing a glass of water flat across your lower back.',
      'Focus on reaching LONG (forward and back) rather than kicking your leg high.',
      'Keep eyes looking gently down at the floor to align your neck.',
    ],
    phases: [
      { label: 'Start', cue: 'Hands under shoulders, knees under hips on mat.' },
      { label: 'Lower / Setup', cue: 'Brace abs gently and level your pelvis.' },
      { label: 'Drive / Peak', cue: 'Extend opposite arm & leg straight, hold 2 seconds.' },
      { label: 'Finish', cue: 'Return slowly and alternate sides.' },
    ],
  },

  // ── WORKOUT C: Mixed + Core Focus ─────────────────────────
  'gym-c-1': {
    exerciseId: 'gym-c-1',
    rig: 'lunges',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 4.2,
    breathingInstructions: 'Inhale as you step forward and lower your back knee; exhale pressing strongly back to standing.',
    beginnerTips: [
      'Take a comfortable stride length so your torso stays tall and balanced.',
      'Keep front heel firmly glued to the floor throughout each lunge.',
      'Try reverse lunges if forward lunges bother your knees.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand tall holding DBs softly at sides.' },
      { label: 'Lower / Setup', cue: 'Step forward smoothly and drop back knee down.' },
      { label: 'Drive / Peak', cue: 'Both knees roughly 90°, torso upright and balanced.' },
      { label: 'Finish', cue: 'Drive through front heel to step back and alternate.' },
    ],
  },
  'gym-c-2': {
    exerciseId: 'gym-c-2',
    rig: 'barbell_squat',
    view: 'side',
    equipment: 'barbell',
    cycleDurationSec: 4.4,
    breathingInstructions: 'Inhale and brace core tightly before descending; exhale steadily once past the sticking point standing up.',
    beginnerTips: [
      'Use a light bar or Smith machine until squat posture feels automatic.',
      'Keep chest proud and bar path straight vertically over mid-foot.',
      'Stop immediately if your lower back rounds or heels rise.',
    ],
    phases: [
      { label: 'Start', cue: 'Bar resting firmly on upper back, feet shoulder-width.' },
      { label: 'Lower / Setup', cue: 'Break at hips and knees together with tight brace.' },
      { label: 'Drive / Peak', cue: 'Reach comfortable parallel depth with flat back.' },
      { label: 'Finish', cue: 'Stand up smoothly driving evenly through feet.' },
    ],
  },
  'gym-c-3': {
    exerciseId: 'gym-c-3',
    rig: 'chest_fly',
    view: 'front',
    equipment: 'cable',
    cycleDurationSec: 4.0,
    breathingInstructions: 'Exhale while bringing handles together in front of your chest; inhale slowly as arms open wide.',
    beginnerTips: [
      'Maintain a soft, fixed slight bend in your elbows—like hugging a large tree.',
      'Stop opening arms once elbows align with your torso to protect shoulder fronts.',
      'Use smooth, light resistance with a deliberate squeeze at the middle.',
    ],
    phases: [
      { label: 'Start', cue: 'Arms open wide with gentle elbow bend.' },
      { label: 'Lower / Setup', cue: 'Sweep arms inward in a wide controlled arc.' },
      { label: 'Drive / Peak', cue: 'Bring handles together at chest height and squeeze.' },
      { label: 'Finish', cue: 'Open slowly back until chest feels a light stretch.' },
    ],
  },
  'gym-c-4': {
    exerciseId: 'gym-c-4',
    rig: 'single_arm_row',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Exhale as you drive the dumbbell toward your hip; inhale lowering slowly to full stretch.',
    beginnerTips: [
      'Keep your back completely flat and hips square—avoid twisting your torso.',
      'Pull the elbow toward your hip rather than straight up to your shoulder.',
      'Brace cleanly through the supporting hand and knee on the bench.',
    ],
    phases: [
      { label: 'Start', cue: 'Knee and hand supported on bench, DB hanging straight.' },
      { label: 'Lower / Setup', cue: 'Keep spine long and start pulling elbow back.' },
      { label: 'Drive / Peak', cue: 'Row DB smoothly toward hip pocket, squeeze lat.' },
      { label: 'Finish', cue: 'Lower arm cleanly back down before next rep.' },
    ],
  },
  'gym-c-5': {
    exerciseId: 'gym-c-5',
    rig: 'lateral_raise',
    view: 'front',
    equipment: 'dumbbell',
    cycleDurationSec: 3.6,
    breathingInstructions: 'Exhale smoothly as arms lift to shoulder height; inhale calmly while lowering back down.',
    beginnerTips: [
      'Keep dumbbells very light so you never shrug your traps or swing hips.',
      'Lead with your elbows and raise slightly forward (~15–30° plane).',
      'Stop cleanly at shoulder height—higher is unnecessary.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand tall, DBs at sides with soft elbow bend.' },
      { label: 'Lower / Setup', cue: 'Lift arms outward in a smooth wide arc.' },
      { label: 'Drive / Peak', cue: 'Pause lightly at shoulder height, shoulders down.' },
      { label: 'Finish', cue: 'Lower slowly under control over 2 seconds.' },
    ],
  },
  'gym-c-6': {
    exerciseId: 'gym-c-6',
    rig: 'leg_extension',
    view: 'side',
    equipment: 'machine',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Exhale as you extend legs forward; inhale slowly while lowering the roller back down.',
    beginnerTips: [
      'Align your knee joint directly with the pivot axis of the machine.',
      'Extend smoothly without snapping knees violently straight.',
      'Squeeze quads firmly for 1 full second at the top.',
    ],
    phases: [
      { label: 'Start', cue: 'Seated upright, pad resting cleanly on lower shins.' },
      { label: 'Lower / Setup', cue: 'Grip side handles and extend knees forward.' },
      { label: 'Drive / Peak', cue: 'Hold straight leg peak with strong quad squeeze.' },
      { label: 'Finish', cue: 'Lower weight slowly back to starting bent angle.' },
    ],
  },
  'gym-c-7': {
    exerciseId: 'gym-c-7',
    rig: 'cable_curl',
    view: 'side',
    equipment: 'cable',
    cycleDurationSec: 3.6,
    breathingInstructions: 'Exhale curling the cable bar upward; inhale smoothly on the controlled lower.',
    beginnerTips: [
      'Cable tension stays constant at the bottom—stand tall and control every inch.',
      'Keep elbows pinned beside your ribs rather than drifting forward.',
      'Avoid leaning backward to heave heavy weight.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand upright holding cable bar with arms extended.' },
      { label: 'Lower / Setup', cue: 'Lock elbows at sides and bend arms upward.' },
      { label: 'Drive / Peak', cue: 'Curl smoothly to chest height and squeeze biceps.' },
      { label: 'Finish', cue: 'Lower slowly under constant cable tension.' },
    ],
  },
  'gym-c-8': {
    exerciseId: 'gym-c-8',
    rig: 'triceps_dips',
    view: 'side',
    equipment: 'bench',
    cycleDurationSec: 3.8,
    breathingInstructions: 'Inhale gently lowering toward 90 degrees; exhale smoothly pressing yourself back up.',
    beginnerTips: [
      'Bend your knees closer to the bench to reduce load while learning control.',
      'Keep elbows pointing straight backward, never flaring sideways.',
      'Do not drop past 90 degrees to keep shoulder fronts comfortable.',
    ],
    phases: [
      { label: 'Start', cue: 'Hands gripping bench edge behind, shoulders down.' },
      { label: 'Lower / Setup', cue: 'Lower hips close to bench by bending elbows back.' },
      { label: 'Drive / Peak', cue: 'Stop cleanly at ~90 deg elbow bend.' },
      { label: 'Finish', cue: 'Press evenly through palms back to tall lockout.' },
    ],
  },
  'gym-c-9': {
    exerciseId: 'gym-c-9',
    rig: 'wrist_curl',
    view: 'side',
    equipment: 'dumbbell',
    cycleDurationSec: 3.2,
    breathingInstructions: 'Breathe steadily—exhale lightly curling wrists up, inhale lowering gently.',
    beginnerTips: [
      'Keep forearms completely glued down against your thighs.',
      'Start with a very light dumbbell to protect wrist tendons.',
      'Focus purely on smooth wrist movement, never arm lifting.',
    ],
    phases: [
      { label: 'Start', cue: 'Forearms resting on thighs, wrists over knees.' },
      { label: 'Lower / Setup', cue: 'Let wrists lower calmly into a light stretch.' },
      { label: 'Drive / Peak', cue: 'Curl DBs upward purely with wrist flexors.' },
      { label: 'Finish', cue: 'Lower gently back to neutral/extended start.' },
    ],
  },
  'gym-c-10': {
    exerciseId: 'gym-c-10',
    rig: 'russian_twist',
    view: 'front',
    equipment: 'bodyweight',
    cycleDurationSec: 4.0,
    breathingInstructions: 'Exhale gently on each torso twist; keep breathing rhythmically instead of holding breath.',
    beginnerTips: [
      'Keep feet planted firmly on the floor first for clean lower-back safety.',
      'Rotate your actual ribcage and shoulders—do not just wave your hands side to side.',
      'Keep your chest lifted rather than slouching backward.',
    ],
    phases: [
      { label: 'Start', cue: 'Seated with knees bent, slight lean back, tall spine.' },
      { label: 'Lower / Setup', cue: 'Rotate torso smoothly toward right side.' },
      { label: 'Drive / Peak', cue: 'Touch side gently, brace obliques, pivot center.' },
      { label: 'Finish', cue: 'Rotate smoothly toward left side with control.' },
    ],
  },
  'gym-c-11': {
    exerciseId: 'gym-c-11',
    rig: 'side_plank',
    view: 'front',
    equipment: 'bodyweight',
    cycleDurationSec: 4.5,
    isIsometric: true,
    breathingInstructions: 'Take calm, steady breaths through your nose and mouth throughout the entire hold.',
    beginnerTips: [
      'Bend your bottom knee on the floor if a straight-leg side plank feels too tough.',
      'Stack your supporting elbow directly beneath your shoulder.',
      'Keep hips lifted high so your body forms a straight diagonal plank line.',
    ],
    phases: [
      { label: 'Start', cue: 'On side, bottom forearm flat directly under shoulder.' },
      { label: 'Lower / Setup', cue: 'Stack feet/knees and lift hips cleanly off floor.' },
      { label: 'Drive / Peak', cue: 'Hold straight diagonal line with obliques braced.' },
      { label: 'Finish', cue: 'Maintain steady breathing, then switch sides.' },
    ],
  },
  'gym-c-12': {
    exerciseId: 'gym-c-12',
    rig: 'calf_raise',
    view: 'front',
    equipment: 'bodyweight',
    cycleDurationSec: 3.4,
    breathingInstructions: 'Exhale smoothly rising onto toes; inhale slowly lowering heels down.',
    beginnerTips: [
      'Pause 1 second at peak squeeze to prevent bouncing.',
      'Keep ankles straight—do not roll outward onto your pinky toes.',
      'Keep soft knees for joint comfort.',
    ],
    phases: [
      { label: 'Start', cue: 'Stand tall, feet hip-width apart.' },
      { label: 'Lower / Setup', cue: 'Press smoothly upward onto balls of feet.' },
      { label: 'Drive / Peak', cue: 'Squeeze calves cleanly at highest point.' },
      { label: 'Finish', cue: 'Lower heels down calmly for full stretch.' },
    ],
  },
};
