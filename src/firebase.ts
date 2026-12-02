import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  DocumentReference,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  BodyMeasurement,
  DailyCheckIn,
  PersonalRecord,
  UserProfile,
  WorkoutMode,
  WorkoutSessionLog,
  WorkoutSplit,
} from './types';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    // Other errors (such as permission-denied on /test/connection) are expected.
  }
}
void testConnection();

export function sanitizeCloudUrl(url?: string): string {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('data:')) return '';
  return url.slice(0, 500);
}

function clamp(val: number, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `id-${Date.now()}`;
}

export async function upsertCloudDoc(
  ref: DocumentReference,
  data: Record<string, unknown>,
  path: string
): Promise<void> {
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existingCreatedAt = snap.data()?.createdAt ?? serverTimestamp();
      await setDoc(ref, {
        ...data,
        createdAt: existingCreatedAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudDoc(ref: DocumentReference, path: string): Promise<void> {
  try {
    await deleteDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function buildUserProfilePayload(
  uid: string,
  profile: UserProfile,
  prefs: {
    workoutMode: WorkoutMode;
    waterLiters: number;
    restTimerDefault: number;
    soundEnabled: boolean;
    scaleConnected: boolean;
  }
): Record<string, unknown> {
  return {
    ownerId: uid,
    fullName: (profile.fullName || 'Atleta PulseFit').slice(0, 120),
    firstName: (profile.firstName || 'Atleta').slice(0, 60),
    email: (profile.email || '').slice(0, 160),
    age: clamp(profile.age, 12, 110, 29),
    sex: ['masculino', 'feminino', 'outro'].includes(profile.sex) ? profile.sex : 'masculino',
    heightCm: clamp(profile.heightCm, 100, 250, 178),
    goal: (profile.goal || 'Recomposição Corporal').slice(0, 80),
    targetWeightKg: clamp(profile.targetWeightKg, 30, 250, 74),
    targetBodyFatPct: clamp(profile.targetBodyFatPct, 3, 60, 12),
    dailyWaterGoalLiters: clamp(profile.dailyWaterGoalLiters, 0.5, 10, 3),
    weeklyWorkoutGoal: clamp(profile.weeklyWorkoutGoal, 1, 7, 5),
    weeklyMinutesGoal: clamp(profile.weeklyMinutesGoal, 30, 1500, 200),
    activityLevel: ['sedentario', 'leve', 'moderado', 'intenso'].includes(profile.activityLevel)
      ? profile.activityLevel
      : 'moderado',
    calorieAdjustmentKcal: clamp(profile.calorieAdjustmentKcal, -1200, 1000, -400),
    proteinPerKg: clamp(profile.proteinPerKg, 1.0, 3.0, 2.0),
    dailyStepsGoal: clamp(profile.dailyStepsGoal, 1000, 40000, 8500),
    avatarUrl: sanitizeCloudUrl(profile.avatarUrl),
    workoutMode: prefs.workoutMode === 'home' ? 'home' : 'gym',
    waterLiters: clamp(prefs.waterLiters, 0, 12, 0),
    restTimerDefault: clamp(prefs.restTimerDefault, 15, 600, 90),
    soundEnabled: Boolean(prefs.soundEnabled),
    scaleConnected: Boolean(prefs.scaleConnected),
  };
}

export function buildMeasurementPayload(
  uid: string,
  m: BodyMeasurement
): Record<string, unknown> {
  const photos: Record<string, string> = {};
  const front = sanitizeCloudUrl(m.photos?.front);
  const side = sanitizeCloudUrl(m.photos?.side);
  const back = sanitizeCloudUrl(m.photos?.back);
  if (front) photos.front = front;
  if (side) photos.side = side;
  if (back) photos.back = back;

  return {
    ownerId: uid,
    id: sanitizeDocId(m.id),
    isoDate: m.isoDate,
    dateLabel: (m.dateLabel || m.shortDate || m.isoDate).slice(0, 60),
    shortDate: (m.shortDate || m.isoDate).slice(0, 30),
    weightKg: clamp(m.weightKg, 20, 350, 75),
    bodyFatPct: clamp(m.bodyFatPct, 2, 70, 18),
    leanMassKg: clamp(m.leanMassKg, 15, 220, 60),
    skeletalMusclePct: clamp(m.skeletalMusclePct, 10, 75, 42),
    waterPct: clamp(m.waterPct, 20, 85, 58),
    visceralFat: clamp(m.visceralFat, 1, 40, 6),
    bmrKcal: clamp(m.bmrKcal, 600, 6000, 1800),
    boneMassKg: clamp(m.boneMassKg, 0.5, 15, 3.1),
    metabolicAge: clamp(m.metabolicAge, 10, 110, 26),
    proteinPct: clamp(m.proteinPct, 5, 45, 19),
    subcutaneousFatPct: clamp(m.subcutaneousFatPct, 2, 65, 14),
    neckCm: clamp(m.neckCm, 15, 80, 38),
    shouldersCm: clamp(m.shouldersCm, 50, 200, 115),
    chestCm: clamp(m.chestCm, 40, 200, 100),
    waistCm: clamp(m.waistCm, 35, 200, 80),
    abdomenCm: clamp(m.abdomenCm, 35, 220, 83),
    hipsCm: clamp(m.hipsCm, 45, 220, 96),
    bicepsRightCm: clamp(m.bicepsRightCm, 15, 80, 36),
    bicepsLeftCm: clamp(m.bicepsLeftCm, 15, 80, 36),
    forearmRightCm: clamp(m.forearmRightCm, 12, 60, 29),
    forearmLeftCm: clamp(m.forearmLeftCm, 12, 60, 29),
    thighRightCm: clamp(m.thighRightCm, 25, 120, 58),
    thighLeftCm: clamp(m.thighLeftCm, 25, 120, 58),
    calfRightCm: clamp(m.calfRightCm, 15, 80, 38),
    calfLeftCm: clamp(m.calfLeftCm, 15, 80, 38),
    extraMeasures: (m.extraMeasures || []).slice(0, 20),
    photos,
    notes: (m.notes || '').slice(0, 1000),
    mood: ['alta', 'moderada', 'cansado'].includes(m.mood) ? m.mood : 'alta',
  };
}

export function buildSessionPayload(
  uid: string,
  s: WorkoutSessionLog
): Record<string, unknown> {
  return {
    ownerId: uid,
    id: sanitizeDocId(s.id),
    workoutId: (s.workoutId || 'custom').slice(0, 100),
    workoutCode: (s.workoutCode || 'Treino').slice(0, 60),
    workoutTitle: (s.workoutTitle || 'Sessão PulseFit').slice(0, 140),
    mode: s.mode === 'home' ? 'home' : 'gym',
    completedAt: (s.completedAt || new Date().toISOString()).slice(0, 40),
    dateLabel: (s.dateLabel || 'Hoje').slice(0, 60),
    durationMinutes: clamp(s.durationMinutes, 0, 600, 30),
    totalVolumeKg: clamp(s.totalVolumeKg, 0, 500000, 0),
    completedSets: clamp(s.completedSets, 0, 300, 0),
    totalSets: clamp(s.totalSets, 0, 300, 0),
    newPrs: (s.newPrs || []).slice(0, 30),
    exercises: (s.exercises || []).slice(0, 40),
  };
}

export function buildDailyCheckInPayload(
  uid: string,
  d: DailyCheckIn
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    isoDate: d.isoDate,
    steps: clamp(d.steps, 0, 100000, 0),
    caloriesConsumed: clamp(d.caloriesConsumed, 0, 15000, 0),
    proteinGrams: clamp(d.proteinGrams, 0, 600, 0),
    sleepHours: clamp(d.sleepHours, 0, 24, 7.5),
    hungerLevel: ['controlada', 'moderada', 'alta'].includes(d.hungerLevel)
      ? d.hungerLevel
      : 'controlada',
  };
  if (typeof d.quickWeightKg === 'number' && Number.isFinite(d.quickWeightKg)) {
    payload.quickWeightKg = clamp(d.quickWeightKg, 20, 350, 75);
  }
  return payload;
}

export function buildWorkoutSplitPayload(
  uid: string,
  w: WorkoutSplit
): Record<string, unknown> {
  const sanitizedExercises = (w.exercises || []).slice(0, 40).map((ex) => ({
    ...ex,
    image: sanitizeCloudUrl(ex.image),
    homeAlternative: {
      ...ex.homeAlternative,
      image: sanitizeCloudUrl(ex.homeAlternative?.image),
    },
  }));
  return {
    ownerId: uid,
    id: sanitizeDocId(w.id),
    code: (w.code || 'Treino').slice(0, 50),
    mode: w.mode === 'home' ? 'home' : 'gym',
    category: w.category === 'cardio' ? 'cardio' : 'forca',
    title: (w.title || 'Treino Personalizado').slice(0, 140),
    shortTitle: (w.shortTitle || w.title || 'Treino').slice(0, 100),
    description: (w.description || '').slice(0, 600),
    focusLabel: (w.focusLabel || 'Personalizado').slice(0, 80),
    badgeLabel: (w.badgeLabel || (w.mode === 'home' ? 'Em Casa' : 'Academia')).slice(0, 80),
    rpe: (w.rpe || 'RPE 8').slice(0, 30),
    durationMin: clamp(w.durationMin, 5, 300, 45),
    calories: clamp(w.calories, 10, 3000, 380),
    periodizationLabel: (w.periodizationLabel || 'Ficha Personalizada').slice(0, 100),
    heroImage: sanitizeCloudUrl(w.heroImage),
    exercises: sanitizedExercises,
  };
}

export function buildPersonalRecordPayload(
  uid: string,
  pr: PersonalRecord
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    id: sanitizeDocId(pr.id),
    exercise: (pr.exercise || 'Exercício').slice(0, 120),
    context: (pr.context || '').slice(0, 120),
    value: clamp(pr.value, 0, 2000, 0),
    unit: (pr.unit || 'kg').slice(0, 20),
    delta: (pr.delta || '').slice(0, 80),
    isNew: Boolean(pr.isNew),
    icon: (pr.icon || 'emoji_events').slice(0, 40),
  };
  if (pr.exerciseId) payload.exerciseId = pr.exerciseId.slice(0, 100);
  if (pr.achievedAt) payload.achievedAt = pr.achievedAt.slice(0, 40);
  return payload;
}
