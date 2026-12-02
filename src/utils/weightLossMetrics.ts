import { ActivityLevel, BodyMeasurement, DailyCheckIn, UserProfile } from '../types';

export const ACTIVITY_LEVEL_META: Record<
  ActivityLevel,
  { label: string; factor: number; description: string }
> = {
  sedentario: {
    label: 'Sedentário (1.2×)',
    factor: 1.2,
    description: 'Rotina majoritariamente sentada, pouco movimento diário',
  },
  leve: {
    label: 'Levemente Ativo (1.375×)',
    factor: 1.375,
    description: '1 a 3 treinos leves ou caminhadas por semana',
  },
  moderado: {
    label: 'Moderadamente Ativo (1.55×)',
    factor: 1.55,
    description: '3 a 5 treinos estruturados/semana + NEAT regular',
  },
  intenso: {
    label: 'Muito Ativo (1.725×)',
    factor: 1.725,
    description: '6 a 7 treinos intensos/semana ou rotina física ativa',
  },
};

export interface MetabolicSummary {
  tmbKcal: number;
  getKcal: number;
  targetCaloriesKcal: number;
  effectiveAdjustmentKcal: number;
  safetyFloorApplied: boolean;
  proteinTargetGrams: number;
  projectedWeeklyDeltaKg: number;
  waistToHeightRatio: number;
  waistIdealMaxCm: number;
  rceStatus: 'ideal' | 'atencao' | 'prioridade';
  rceLabel: string;
}

/**
 * Computes TMB (Mifflin-St Jeor), TDEE/GET, safe daily caloric target, protein target,
 * and Waist-to-Height Ratio (RCE) for evidence-based fat loss & recomposition.
 */
export function calculateMetabolicSummary(
  profile: UserProfile,
  latest: BodyMeasurement
): MetabolicSummary {
  const weight = Math.max(30, latest.weightKg || 70);
  const height = Math.max(100, profile.heightCm || 175);
  const age = Math.max(14, profile.age || 28);

  const sexOffset =
    profile.sex === 'masculino' ? 5 : profile.sex === 'feminino' ? -161 : -78;
  const tmbKcal = Math.round(10 * weight + 6.25 * height - 5 * age + sexOffset);

  const factor = ACTIVITY_LEVEL_META[profile.activityLevel ?? 'moderado']?.factor ?? 1.55;
  const getKcal = Math.round(tmbKcal * factor);

  const rawTarget = getKcal + (profile.calorieAdjustmentKcal ?? -400);
  const safetyFloor = profile.sex === 'feminino' ? 1200 : 1500;
  const safetyFloorApplied = rawTarget < safetyFloor;
  const targetCaloriesKcal = Math.max(safetyFloor, Math.round(rawTarget));
  const effectiveAdjustmentKcal = targetCaloriesKcal - getKcal;

  // ~7700 kcal per kg of adipose tissue
  const projectedWeeklyDeltaKg = +((effectiveAdjustmentKcal * 7) / 7700).toFixed(2);

  // Protein anchored on lean mass when body fat is high, or total weight at leaner ranges
  const referenceWeightForProtein =
    latest.bodyFatPct > 28 && latest.leanMassKg > 30
      ? latest.leanMassKg * 1.18
      : weight;
  const proteinPerKg = Math.max(1.2, Math.min(2.6, profile.proteinPerKg || 2.0));
  const proteinTargetGrams = Math.round(referenceWeightForProtein * proteinPerKg);

  // Waist-to-Height Ratio (RCE)
  const waistToHeightRatio = +(latest.waistCm / height).toFixed(2);
  const waistIdealMaxCm = +(height * 0.49).toFixed(1);

  let rceStatus: 'ideal' | 'atencao' | 'prioridade' = 'ideal';
  let rceLabel = 'Faixa Ideal (< 0.50)';
  if (waistToHeightRatio >= 0.55) {
    rceStatus = 'prioridade';
    rceLabel = 'Prioridade Redução Abdominal';
  } else if (waistToHeightRatio >= 0.5) {
    rceStatus = 'atencao';
    rceLabel = 'Zona de Atenção (0.50–0.54)';
  }

  return {
    tmbKcal,
    getKcal,
    targetCaloriesKcal,
    effectiveAdjustmentKcal,
    safetyFloorApplied,
    proteinTargetGrams,
    projectedWeeklyDeltaKg,
    waistToHeightRatio,
    waistIdealMaxCm,
    rceStatus,
    rceLabel,
  };
}

export interface WeeklyWeightTrend {
  rolling7DayAvgKg: number;
  previous7DayAvgKg: number | null;
  weeklyTrendDeltaKg: number | null;
  sampleCount7d: number;
  diagnosis: string;
}

/**
 * Computes a 7-day rolling weight average combining quick morning weigh-ins and body assessments
 * to filter out daily water-retention noise.
 */
export function calculateWeeklyWeightTrend(
  measurements: BodyMeasurement[],
  dailyLogs: Record<string, DailyCheckIn>
): WeeklyWeightTrend {
  // Merge weights by isoDate (prefer formal measurement if both exist on same date)
  const weightByDate = new Map<string, number>();

  Object.values(dailyLogs).forEach((log) => {
    if (typeof log.quickWeightKg === 'number' && log.quickWeightKg > 25) {
      weightByDate.set(log.isoDate, log.quickWeightKg);
    }
  });

  measurements.forEach((m) => {
    if (m.isoDate && m.weightKg > 25) {
      weightByDate.set(m.isoDate, m.weightKg);
    }
  });

  const now = new Date();
  now.setHours(23, 59, 59, 999);
  const msDay = 86400000;

  const last7: number[] = [];
  const prev7: number[] = [];

  weightByDate.forEach((kg, iso) => {
    const parsed = new Date(`${iso}T12:00:00`);
    const diffDays = Math.floor((now.getTime() - parsed.getTime()) / msDay);
    if (diffDays >= 0 && diffDays <= 6) {
      last7.push(kg);
    } else if (diffDays >= 7 && diffDays <= 13) {
      prev7.push(kg);
    }
  });

  const fallbackLatest = measurements[0]?.weightKg ?? 76.4;
  const rolling7DayAvgKg = last7.length
    ? +(last7.reduce((a, b) => a + b, 0) / last7.length).toFixed(2)
    : fallbackLatest;

  // If no prev7 check-ins exist, compare with the nearest older formal measurement
  let previous7DayAvgKg: number | null = null;
  if (prev7.length) {
    previous7DayAvgKg = +(prev7.reduce((a, b) => a + b, 0) / prev7.length).toFixed(2);
  } else if (measurements.length >= 2) {
    previous7DayAvgKg = measurements[1].weightKg;
  }

  const weeklyTrendDeltaKg =
    previous7DayAvgKg !== null
      ? +(rolling7DayAvgKg - previous7DayAvgKg).toFixed(2)
      : null;

  let diagnosis = 'Registre pesagens rápidas na semana para calibrar o déficit.';
  if (weeklyTrendDeltaKg !== null) {
    if (weeklyTrendDeltaKg <= -0.8) {
      diagnosis = 'Queda acelerada: garanta proteína alta para preservar massa magra.';
    } else if (weeklyTrendDeltaKg <= -0.2) {
      diagnosis = 'Ritmo ideal de perda de gordura com preservação muscular.';
    } else if (weeklyTrendDeltaKg < 0.2) {
      diagnosis = 'Peso estável na média móvel — avalie passos (NEAT) e medidas de cintura.';
    } else {
      diagnosis = 'Tendência de alta na semana — útil para ganho ou hora de revisar calorias.';
    }
  }

  return {
    rolling7DayAvgKg,
    previous7DayAvgKg,
    weeklyTrendDeltaKg,
    sampleCount7d: last7.length,
    diagnosis,
  };
}
