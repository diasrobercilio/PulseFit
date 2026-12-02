export type WorkoutMode = 'gym' | 'home';
export type NavTab = 'inicio' | 'treinos' | 'execucao' | 'progresso' | 'perfil';
export type ActiveView = NavTab | 'como-executar' | 'nova-medicao';
export type GoalProtocolId = 'hypertrophy' | 'endurance' | 'strength';
export type ProgressPeriod = '1m' | '3m' | '6m' | '1a' | 'all';
export type ChartMetricMode = 'weight_lean' | 'weight_fat' | 'waist_abdomen';
export type UserSex = 'masculino' | 'feminino' | 'outro';
export type ActivityLevel = 'sedentario' | 'leve' | 'moderado' | 'intenso';
export type HungerLevel = 'controlada' | 'moderada' | 'alta';
export type WorkoutCategory = 'forca' | 'cardio';

export interface UserProfile {
  fullName: string;
  firstName: string;
  email: string;
  age: number;
  sex: UserSex;
  heightCm: number;
  goal: string;
  targetWeightKg: number;
  targetBodyFatPct: number;
  dailyWaterGoalLiters: number;
  weeklyWorkoutGoal: number;
  weeklyMinutesGoal: number;
  activityLevel: ActivityLevel;
  calorieAdjustmentKcal: number; // Negative = deficit (e.g. -400), Positive = surplus
  proteinPerKg: number; // e.g. 2.0 g/kg
  dailyStepsGoal: number; // e.g. 8500 steps
  avatarUrl: string;
}

export interface DailyCheckIn {
  isoDate: string;
  steps: number;
  caloriesConsumed: number;
  proteinGrams: number;
  quickWeightKg?: number;
  sleepHours: number;
  hungerLevel: HungerLevel;
}

export interface ExerciseSet {
  id: number;
  prevLabel: string;
  weight: number;
  reps: number;
  completed: boolean;
  rpeTarget: string;
}

export interface MuscleActivation {
  name: string;
  activation: number;
  isPrimary?: boolean;
}

export interface CommonMistake {
  title: string;
  fix: string;
}

export interface BiomechanicsSpec {
  angle: string;
  angleNote: string;
  scapula: string;
  scapulaNote: string;
  cadence: string;
  cadenceNote: string;
}

export interface HomeAlternative {
  name: string;
  shortName: string;
  equipment: string;
  description: string;
  equivalenceNote: string;
  setsCount: number;
  repsRange: string;
  currentLoadLabel: string;
  cadence: string;
  rpe: string;
  image: string;
  biomechanics: BiomechanicsSpec;
  mistakes: CommonMistake[];
  videoCues: string[];
}

export interface ExerciseItem {
  id: string;
  order: number;
  name: string;
  shortName: string;
  categoryLabel: string;
  muscleGroup: string;
  equipment: string;
  description: string;
  setsCount: number;
  repsRange: string;
  currentLoadLabel: string;
  cadence: string;
  rpe: string;
  image: string;
  biomechanics: BiomechanicsSpec;
  muscles: MuscleActivation[];
  mistakes: CommonMistake[];
  videoCues: string[];
  sets: ExerciseSet[];
  homeAlternative: HomeAlternative;
  usingHomeVariant?: boolean;
}

export interface WorkoutSplit {
  id: string;
  code: string;
  mode: WorkoutMode;
  category?: WorkoutCategory;
  title: string;
  shortTitle: string;
  description: string;
  focusLabel: string;
  badgeLabel: string;
  rpe: string;
  durationMin: number;
  calories: number;
  periodizationLabel: string;
  heroImage: string;
  exercises: ExerciseItem[];
}

export interface ExtraCircumference {
  id: string;
  label: string;
  valueCm: number;
  previousCm: number;
}

export interface BodyMeasurement {
  id: string;
  isoDate: string; // YYYY-MM-DD for chronological sorting and period filtering
  dateLabel: string;
  shortDate: string;
  // Bioimpedância Completa
  weightKg: number;
  bodyFatPct: number;
  leanMassKg: number;
  skeletalMusclePct: number;
  waterPct: number;
  visceralFat: number;
  bmrKcal: number;
  boneMassKg: number;
  metabolicAge: number;
  proteinPct: number;
  subcutaneousFatPct: number;
  // Circunferências Corporais Completas (cm)
  neckCm: number;
  shouldersCm: number;
  chestCm: number;
  waistCm: number;
  abdomenCm: number;
  hipsCm: number;
  bicepsRightCm: number;
  bicepsLeftCm: number;
  forearmRightCm: number;
  forearmLeftCm: number;
  thighRightCm: number;
  thighLeftCm: number;
  calfRightCm: number;
  calfLeftCm: number;
  extraMeasures: ExtraCircumference[];
  photos: {
    front?: string;
    side?: string;
    back?: string;
  };
  notes: string;
  mood: 'alta' | 'moderada' | 'cansado';
}

export interface ChartPoint {
  id: string;
  label: string;
  isoDate: string;
  weight: number;
  leanMass: number;
  bodyFatPct: number;
  waistCm: number;
  abdomenCm: number;
}

export interface LoggedExerciseSet {
  setId: number;
  weight: number;
  reps: number;
}

export interface LoggedExerciseEntry {
  exerciseId: string;
  exerciseName: string;
  usingHomeVariant: boolean;
  sets: LoggedExerciseSet[];
}

export interface WorkoutSessionLog {
  id: string;
  workoutId: string;
  workoutCode: string;
  workoutTitle: string;
  mode: WorkoutMode;
  completedAt: string; // ISO timestamp
  dateLabel: string;
  durationMinutes: number;
  totalVolumeKg: number;
  completedSets: number;
  totalSets: number;
  newPrs: string[];
  exercises: LoggedExerciseEntry[];
}

export interface PersonalRecord {
  id: string;
  exerciseId?: string;
  exercise: string;
  context: string;
  value: number;
  unit: string;
  delta: string;
  isNew?: boolean;
  achievedAt?: string;
  icon: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
}
