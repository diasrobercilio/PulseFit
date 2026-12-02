import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore';
import {
  ASSETS,
  formatShortPtDate,
  GOAL_PROTOCOLS,
  INITIAL_MEASUREMENT,
  INITIAL_WORKOUTS,
  toIsoDate,
} from '../data/pulseData';
import {
  auth,
  buildDailyCheckInPayload,
  buildMeasurementPayload,
  buildPersonalRecordPayload,
  buildSessionPayload,
  buildUserProfilePayload,
  buildWorkoutSplitPayload,
  db,
  deleteCloudDoc,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeDocId,
  upsertCloudDoc,
} from '../firebase';
import {
  ActiveView,
  BodyMeasurement,
  DailyCheckIn,
  ExerciseItem,
  GoalProtocolId,
  LoggedExerciseEntry,
  NavTab,
  NotificationItem,
  PersonalRecord,
  UserProfile,
  WorkoutMode,
  WorkoutSessionLog,
  WorkoutSplit,
} from '../types';
import { playWorkoutSound } from '../utils/workoutFeedback';
import {
  calculateMetabolicSummary,
  calculateWeeklyWeightTrend,
  MetabolicSummary,
  WeeklyWeightTrend,
} from '../utils/weightLossMetrics';

export type CloudSyncStatus = 'offline' | 'syncing' | 'synced' | 'error';

interface PersistedState {
  userProfile: UserProfile;
  workoutMode: WorkoutMode;
  waterLiters: number;
  workouts: WorkoutSplit[];
  activeWorkoutId: string;
  activeExerciseIndex: number;
  selectedProtocolByExercise: Record<string, GoalProtocolId>;
  measurements: BodyMeasurement[];
  workoutHistory: WorkoutSessionLog[];
  dailyLogs: Record<string, DailyCheckIn>;
  prs: PersonalRecord[];
  notifications: NotificationItem[];
  restTimerDefault: number;
  soundEnabled: boolean;
  scaleConnected: boolean;
}

const LEGACY_SHARED_STORAGE_KEY = 'pulsefit_state_v5';

function getUserStorageKey(uid: string): string {
  return `pulsefit_state_u_${uid}`;
}

function createCleanWorkoutsTemplate(): WorkoutSplit[] {
  return INITIAL_WORKOUTS.map((split) => ({
    ...split,
    exercises: split.exercises.map((ex) => ({
      ...ex,
      usingHomeVariant: false,
      sets: ex.sets.map((s) => ({
        ...s,
        prevLabel: '—',
        completed: false,
      })),
    })),
  }));
}

function createBlankInitialMeasurement(): BodyMeasurement {
  const todayIso = toIsoDate(new Date());
  const shortDate = formatShortPtDate(todayIso);
  return {
    id: 'med-inicial',
    isoDate: todayIso,
    dateLabel: `${shortDate} · Inicial`,
    shortDate,
    weightKg: 75.0,
    bodyFatPct: 20.0,
    leanMassKg: 60.0,
    skeletalMusclePct: 40.0,
    waterPct: 58.0,
    visceralFat: 6,
    bmrKcal: 1750,
    boneMassKg: 3.0,
    metabolicAge: 30,
    proteinPct: 18.0,
    subcutaneousFatPct: 16.0,
    neckCm: 38.0,
    shouldersCm: 112.0,
    chestCm: 98.0,
    waistCm: 84.0,
    abdomenCm: 86.0,
    hipsCm: 98.0,
    bicepsRightCm: 34.0,
    bicepsLeftCm: 34.0,
    forearmRightCm: 28.0,
    forearmLeftCm: 28.0,
    thighRightCm: 56.0,
    thighLeftCm: 56.0,
    calfRightCm: 37.0,
    calfLeftCm: 37.0,
    extraMeasures: [],
    photos: {},
    notes: 'Avaliação inicial — toque em Editar Atual para preencher suas medidas reais.',
    mood: 'alta',
  };
}

function createFreshUserState(user?: User | null): PersistedState {
  const fullName = user?.displayName?.trim() || 'Atleta PulseFit';
  const firstName = fullName.split(/\s+/)[0] || 'Atleta';
  return {
    userProfile: {
      fullName,
      firstName,
      email: user?.email || '',
      age: 30,
      sex: 'masculino',
      heightCm: 175,
      goal: 'Emagrecimento',
      targetWeightKg: 70,
      targetBodyFatPct: 15,
      dailyWaterGoalLiters: 2.5,
      weeklyWorkoutGoal: 4,
      weeklyMinutesGoal: 180,
      activityLevel: 'moderado',
      calorieAdjustmentKcal: -400,
      proteinPerKg: 2.0,
      dailyStepsGoal: 8000,
      avatarUrl: user?.photoURL || '',
    },
    workoutMode: 'gym',
    waterLiters: 0,
    workouts: createCleanWorkoutsTemplate(),
    activeWorkoutId: 'treino-a-gym',
    activeExerciseIndex: 0,
    selectedProtocolByExercise: {},
    measurements: [createBlankInitialMeasurement()],
    workoutHistory: [],
    dailyLogs: {},
    prs: [],
    notifications: [
      {
        id: 'n-welcome',
        title: 'Bem-vindo ao seu espaço privado PulseFit',
        body: 'Atualize seus dados no Perfil e sua primeira medição em Progresso para calibrar seu motor metabólico.',
        time: 'Hoje',
        read: false,
      },
    ],
    restTimerDefault: 90,
    soundEnabled: true,
    scaleConnected: false,
  };
}

function sortMeasurementsDesc(list: BodyMeasurement[]): BodyMeasurement[] {
  return [...list].sort((a, b) => {
    const cmp = (b.isoDate || '').localeCompare(a.isoDate || '');
    if (cmp !== 0) return cmp;
    return b.id.localeCompare(a.id);
  });
}

function normalizeMeasurement(m: Partial<BodyMeasurement>): BodyMeasurement {
  const isoDate = m.isoDate || toIsoDate(new Date());
  const shortDate = m.shortDate || formatShortPtDate(isoDate);
  const blank = createBlankInitialMeasurement();
  return {
    ...blank,
    ...m,
    isoDate,
    shortDate,
    dateLabel: m.dateLabel || `${shortDate} · 08:30`,
    extraMeasures: m.extraMeasures ?? [],
    photos: {
      ...(m.photos ?? {}),
    },
  };
}

function computeStreakDays(history: WorkoutSessionLog[]): number {
  if (!history.length) return 0;
  const uniqueDays = new Set(history.map((h) => toIsoDate(new Date(h.completedAt))));

  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  if (!uniqueDays.has(toIsoDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (uniqueDays.has(toIsoDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function loadUserCachedState(uid: string, user: User): PersistedState | null {
  try {
    const raw = localStorage.getItem(getUserStorageKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const fresh = createFreshUserState(user);
    return {
      ...fresh,
      ...parsed,
      userProfile: {
        ...fresh.userProfile,
        ...(parsed.userProfile ?? {}),
      },
      workouts: parsed.workouts?.length ? parsed.workouts : fresh.workouts,
      measurements: parsed.measurements?.length
        ? sortMeasurementsDesc(parsed.measurements.map(normalizeMeasurement))
        : fresh.measurements,
      workoutHistory: Array.isArray(parsed.workoutHistory) ? parsed.workoutHistory : [],
      dailyLogs: parsed.dailyLogs ?? {},
      prs: Array.isArray(parsed.prs) ? parsed.prs : [],
      notifications: parsed.notifications?.length ? parsed.notifications : fresh.notifications,
    };
  } catch {
    return null;
  }
}

interface PulseFitContextValue {
  // Cloud Auth & Sync
  authUser: User | null;
  authReady: boolean;
  cloudInitialized: boolean;
  cloudSyncStatus: CloudSyncStatus;
  lastCloudSyncAt: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  syncNowToCloud: () => Promise<void>;
  // Profile
  userProfile: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  // Navigation
  activeView: ActiveView;
  activeTab: NavTab;
  navigateTo: (
    view: ActiveView,
    options?: {
      exerciseId?: string;
      workoutId?: string;
      guideMode?: WorkoutMode;
      measurementId?: string | null;
    }
  ) => void;
  goBack: () => void;
  selectedExerciseId: string;
  setSelectedExerciseId: (id: string) => void;
  selectedGuideMode: WorkoutMode;
  setSelectedGuideMode: (mode: WorkoutMode) => void;
  editingMeasurementId: string | null;
  openNewMeasurement: () => void;
  openEditMeasurement: (id: string) => void;
  workoutMode: WorkoutMode;
  setWorkoutMode: (mode: WorkoutMode) => void;
  waterLiters: number;
  addWater: (liters?: number) => void;
  resetWater: () => void;
  // Workouts & Custom Workout CRUD
  workouts: WorkoutSplit[];
  createWorkoutSplit: (split: Omit<WorkoutSplit, 'id'>) => WorkoutSplit;
  updateWorkoutSplit: (id: string, split: Omit<WorkoutSplit, 'id'>) => void;
  duplicateWorkoutSplit: (id: string) => WorkoutSplit | null;
  deleteWorkoutSplit: (id: string) => void;
  todayWorkout: WorkoutSplit;
  activeWorkout: WorkoutSplit;
  activeExercise: ExerciseItem;
  activeExerciseIndex: number;
  setActiveExerciseIndex: (idx: number) => void;
  startWorkout: (workoutId: string) => void;
  finishWorkoutSession: () => WorkoutSessionLog | null;
  workoutHistory: WorkoutSessionLog[];
  deleteWorkoutSession: (id: string) => void;
  streakDays: number;
  weeklyActiveDays: number;
  weeklyActiveMinutes: number;
  weeklyCompletionRate: number;
  reorderTodayExercise: (index: number, direction: -1 | 1) => void;
  adjustActiveSetValue: (
    exerciseId: string,
    setId: number,
    field: 'weight' | 'reps',
    delta: number
  ) => void;
  completeActiveSet: (exerciseId: string, setId: number) => void;
  swapExerciseToHomeAlt: (exerciseId: string) => void;
  selectedProtocolByExercise: Record<string, GoalProtocolId>;
  selectExerciseProtocol: (exerciseId: string, protocol: GoalProtocolId) => void;
  addExerciseToTodayWorkout: (exerciseId: string, protocol: GoalProtocolId) => void;
  // Measurements & Daily Check-ins
  measurements: BodyMeasurement[];
  latestMeasurement: BodyMeasurement;
  previousMeasurement: BodyMeasurement;
  saveNewMeasurement: (measurement: Omit<BodyMeasurement, 'id'>) => void;
  updateMeasurement: (id: string, measurement: Omit<BodyMeasurement, 'id'>) => void;
  deleteMeasurement: (id: string) => void;
  dailyLogs: Record<string, DailyCheckIn>;
  todayCheckIn: DailyCheckIn;
  updateTodayCheckIn: (updates: Partial<DailyCheckIn>, silent?: boolean) => void;
  metabolicSummary: MetabolicSummary;
  weeklyWeightTrend: WeeklyWeightTrend;
  prs: PersonalRecord[];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  unreadCount: number;
  restTimerDefault: number;
  setRestTimerDefault: (seconds: number) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  scaleConnected: boolean;
  setScaleConnected: (connected: boolean) => void;
  resetAllData: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  sessionSeconds: number;
  sessionRunning: boolean;
  toggleSessionRunning: () => void;
  restSeconds: number;
  restTotalSeconds: number;
  addRestSeconds: (sec: number) => void;
  skipRest: () => void;
  beforePhoto: string;
}

const PulseFitContext = createContext<PulseFitContextValue | null>(null);

export const PulseFitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => createFreshUserState(null));
  const [viewHistory, setViewHistory] = useState<ActiveView[]>(['inicio']);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('supino-halteres');
  const [selectedGuideMode, setSelectedGuideMode] = useState<WorkoutMode>('gym');
  const [editingMeasurementId, setEditingMeasurementId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth & Cloud Sync State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [cloudInitialized, setCloudInitialized] = useState<boolean>(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('offline');
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<string | null>(null);

  const stateRef = useRef<PersistedState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [sessionRunning, setSessionRunning] = useState<boolean>(false);
  const [restSeconds, setRestSeconds] = useState<number>(0);
  const [restTotalSeconds, setRestTotalSeconds] = useState<number>(90);

  const soundEnabledRef = useRef(state.soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = state.soundEnabled;
  }, [state.soundEnabled]);

  // Remove any legacy shared storage key on boot so demo/other-user data never persists
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_SHARED_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Persist locally strictly namespaced by signed-in user UID
  useEffect(() => {
    if (!authUser || !authUser.emailVerified || !cloudInitialized) return;
    try {
      localStorage.setItem(getUserStorageKey(authUser.uid), JSON.stringify(state));
    } catch {
      showToast('Armazenamento local cheio. Remova fotos antigas para liberar espaço.');
    }
  }, [state, authUser, cloudInitialized]);

  const runCloudWrite = (task: (uid: string) => Promise<void>) => {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) return;
    setCloudSyncStatus('syncing');
    task(user.uid)
      .then(() => {
        setCloudSyncStatus('synced');
        setLastCloudSyncAt(
          new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        );
      })
      .catch((err) => {
        console.error('PulseFit cloud sync write failed:', err);
        setCloudSyncStatus('error');
      });
  };

  const pushAllLocalStateToCloud = async (uid: string, snapshot: PersistedState) => {
    await upsertCloudDoc(
      doc(db, 'users', uid),
      buildUserProfilePayload(uid, snapshot.userProfile, {
        workoutMode: snapshot.workoutMode,
        waterLiters: snapshot.waterLiters,
        restTimerDefault: snapshot.restTimerDefault,
        soundEnabled: snapshot.soundEnabled,
        scaleConnected: snapshot.scaleConnected,
      }),
      `users/${uid}`
    );

    await Promise.all([
      ...snapshot.measurements.map((m) => {
        const docId = sanitizeDocId(m.id);
        return upsertCloudDoc(
          doc(db, 'users', uid, 'measurements', docId),
          buildMeasurementPayload(uid, { ...m, id: docId }),
          `users/${uid}/measurements/${docId}`
        );
      }),
      ...snapshot.workoutHistory.map((s) => {
        const docId = sanitizeDocId(s.id);
        return upsertCloudDoc(
          doc(db, 'users', uid, 'sessions', docId),
          buildSessionPayload(uid, { ...s, id: docId }),
          `users/${uid}/sessions/${docId}`
        );
      }),
      ...Object.values(snapshot.dailyLogs).map((d) =>
        upsertCloudDoc(
          doc(db, 'users', uid, 'dailyLogs', d.isoDate),
          buildDailyCheckInPayload(uid, d),
          `users/${uid}/dailyLogs/${d.isoDate}`
        )
      ),
      ...snapshot.workouts.map((w) => {
        const docId = sanitizeDocId(w.id);
        return upsertCloudDoc(
          doc(db, 'users', uid, 'workouts', docId),
          buildWorkoutSplitPayload(uid, { ...w, id: docId }),
          `users/${uid}/workouts/${docId}`
        );
      }),
      ...snapshot.prs.map((pr) => {
        const docId = sanitizeDocId(pr.id);
        return upsertCloudDoc(
          doc(db, 'users', uid, 'prs', docId),
          buildPersonalRecordPayload(uid, { ...pr, id: docId }),
          `users/${uid}/prs/${docId}`
        );
      }),
    ]);
  };

  // Observe Firebase Authentication state and wipe state cleanly on logout/switch
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user || !user.emailVerified) {
        setState(createFreshUserState(null));
        setCloudInitialized(false);
        setCloudSyncStatus('offline');
        setLastCloudSyncAt(null);
        setSessionRunning(false);
        setSessionSeconds(0);
        setRestSeconds(0);
        setViewHistory(['inicio']);
      }
    });
    return () => unsub();
  }, []);

  // Strict per-user Firestore real-time sync
  useEffect(() => {
    if (!authReady || !authUser || !authUser.emailVerified) {
      return;
    }

    const uid = authUser.uid;
    let cancelled = false;
    const unsubscribers: (() => void)[] = [];

    const startSync = async () => {
      setCloudInitialized(false);
      setCloudSyncStatus('syncing');

      // Load ONLY this user's private local cache (primarily to retain local device photos)
      const userLocalCache = loadUserCachedState(uid, authUser);
      const freshForUser = createFreshUserState(authUser);
      const localPhotosMap = new Map<string, BodyMeasurement['photos']>(
        (userLocalCache?.measurements ?? []).map((m) => [m.id, m.photos])
      );
      const localBase64Avatar = userLocalCache?.userProfile?.avatarUrl?.startsWith('data:')
        ? userLocalCache.userProfile.avatarUrl
        : '';

      // Start from clean user-specific state immediately (never another user's memory!)
      setState(userLocalCache ?? freshForUser);

      try {
        const userDocRef = doc(db, 'users', uid);
        const existingUserSnap = await getDoc(userDocRef);

        if (cancelled) return;

        if (!existingUserSnap.exists()) {
          // Brand-new account: create clean private cloud data exclusively for this user
          setState(freshForUser);
          await pushAllLocalStateToCloud(uid, freshForUser);
        }

        if (cancelled) return;

        // 1. User Profile & Preferences listener
        unsubscribers.push(
          onSnapshot(
            userDocRef,
            (snap) => {
              if (!snap.exists()) return;
              const d = snap.data();
              setState((prev) => ({
                ...prev,
                workoutMode: d.workoutMode === 'home' ? 'home' : 'gym',
                waterLiters: typeof d.waterLiters === 'number' ? d.waterLiters : 0,
                restTimerDefault:
                  typeof d.restTimerDefault === 'number' ? d.restTimerDefault : 90,
                soundEnabled:
                  typeof d.soundEnabled === 'boolean' ? d.soundEnabled : true,
                scaleConnected:
                  typeof d.scaleConnected === 'boolean' ? d.scaleConnected : false,
                userProfile: {
                  ...freshForUser.userProfile,
                  fullName: d.fullName ?? freshForUser.userProfile.fullName,
                  firstName: d.firstName ?? freshForUser.userProfile.firstName,
                  email: d.email ?? freshForUser.userProfile.email,
                  age: d.age ?? freshForUser.userProfile.age,
                  sex: d.sex ?? freshForUser.userProfile.sex,
                  heightCm: d.heightCm ?? freshForUser.userProfile.heightCm,
                  goal: d.goal ?? freshForUser.userProfile.goal,
                  targetWeightKg: d.targetWeightKg ?? freshForUser.userProfile.targetWeightKg,
                  targetBodyFatPct:
                    d.targetBodyFatPct ?? freshForUser.userProfile.targetBodyFatPct,
                  dailyWaterGoalLiters:
                    d.dailyWaterGoalLiters ?? freshForUser.userProfile.dailyWaterGoalLiters,
                  weeklyWorkoutGoal:
                    d.weeklyWorkoutGoal ?? freshForUser.userProfile.weeklyWorkoutGoal,
                  weeklyMinutesGoal:
                    d.weeklyMinutesGoal ?? freshForUser.userProfile.weeklyMinutesGoal,
                  activityLevel: d.activityLevel ?? freshForUser.userProfile.activityLevel,
                  calorieAdjustmentKcal:
                    d.calorieAdjustmentKcal ?? freshForUser.userProfile.calorieAdjustmentKcal,
                  proteinPerKg: d.proteinPerKg ?? freshForUser.userProfile.proteinPerKg,
                  dailyStepsGoal: d.dailyStepsGoal ?? freshForUser.userProfile.dailyStepsGoal,
                  avatarUrl:
                    localBase64Avatar ||
                    (prev.userProfile.avatarUrl?.startsWith('data:')
                      ? prev.userProfile.avatarUrl
                      : '') ||
                    d.avatarUrl ||
                    authUser.photoURL ||
                    '',
                },
              }));
              setCloudInitialized(true);
              setCloudSyncStatus('synced');
              setLastCloudSyncAt(
                new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
              );
            },
            (err) => {
              setCloudSyncStatus('error');
              setCloudInitialized(true);
              try {
                handleFirestoreError(err, OperationType.GET, `users/${uid}`);
              } catch {
                // Logged in JSON format by handleFirestoreError
              }
            }
          )
        );

        // 2. Measurements listener
        const measurementsQ = query(
          collection(db, 'users', uid, 'measurements'),
          where('ownerId', '==', uid)
        );
        unsubscribers.push(
          onSnapshot(
            measurementsQ,
            (snap) => {
              if (snap.empty) {
                setState((prev) => ({
                  ...prev,
                  measurements: [createBlankInitialMeasurement()],
                }));
                return;
              }
              const cloudList: BodyMeasurement[] = snap.docs.map((docSnap) => {
                const raw = docSnap.data() as Partial<BodyMeasurement>;
                return normalizeMeasurement({ ...raw, id: docSnap.id });
              });
              setState((prev) => {
                const currentPhotosById = new Map(prev.measurements.map((m) => [m.id, m.photos]));
                const merged = cloudList.map((cm) => {
                  const lp = currentPhotosById.get(cm.id) ?? localPhotosMap.get(cm.id);
                  return {
                    ...cm,
                    photos: {
                      front: cm.photos?.front || lp?.front,
                      side: cm.photos?.side || lp?.side,
                      back: cm.photos?.back || lp?.back,
                    },
                  };
                });
                return {
                  ...prev,
                  measurements: sortMeasurementsDesc(merged),
                };
              });
            },
            (err) => {
              setCloudSyncStatus('error');
              try {
                handleFirestoreError(err, OperationType.LIST, `users/${uid}/measurements`);
              } catch {
                // Logged by handleFirestoreError
              }
            }
          )
        );

        // 3. Completed Sessions listener
        const sessionsQ = query(
          collection(db, 'users', uid, 'sessions'),
          where('ownerId', '==', uid)
        );
        unsubscribers.push(
          onSnapshot(
            sessionsQ,
            (snap) => {
              const cloudSessions: WorkoutSessionLog[] = snap.docs
                .map((docSnap) => {
                  const d = docSnap.data();
                  return {
                    id: docSnap.id,
                    workoutId: d.workoutId,
                    workoutCode: d.workoutCode,
                    workoutTitle: d.workoutTitle,
                    mode: d.mode,
                    completedAt: d.completedAt,
                    dateLabel: d.dateLabel,
                    durationMinutes: d.durationMinutes,
                    totalVolumeKg: d.totalVolumeKg,
                    completedSets: d.completedSets,
                    totalSets: d.totalSets,
                    newPrs: d.newPrs ?? [],
                    exercises: d.exercises ?? [],
                  };
                })
                .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
              setState((prev) => ({
                ...prev,
                workoutHistory: cloudSessions,
              }));
            },
            (err) => {
              setCloudSyncStatus('error');
              try {
                handleFirestoreError(err, OperationType.LIST, `users/${uid}/sessions`);
              } catch {
                // Logged by handleFirestoreError
              }
            }
          )
        );

        // 4. Daily Check-Ins listener
        const dailyLogsQ = query(
          collection(db, 'users', uid, 'dailyLogs'),
          where('ownerId', '==', uid)
        );
        unsubscribers.push(
          onSnapshot(
            dailyLogsQ,
            (snap) => {
              const map: Record<string, DailyCheckIn> = {};
              snap.docs.forEach((docSnap) => {
                const d = docSnap.data();
                map[docSnap.id] = {
                  isoDate: d.isoDate || docSnap.id,
                  steps: d.steps ?? 0,
                  caloriesConsumed: d.caloriesConsumed ?? 0,
                  proteinGrams: d.proteinGrams ?? 0,
                  quickWeightKg: typeof d.quickWeightKg === 'number' ? d.quickWeightKg : undefined,
                  sleepHours: d.sleepHours ?? 7.5,
                  hungerLevel: d.hungerLevel ?? 'controlada',
                };
              });
              setState((prev) => ({
                ...prev,
                dailyLogs: map,
              }));
            },
            (err) => {
              setCloudSyncStatus('error');
              try {
                handleFirestoreError(err, OperationType.LIST, `users/${uid}/dailyLogs`);
              } catch {
                // Logged by handleFirestoreError
              }
            }
          )
        );

        // 5. Workouts listener
        const workoutsQ = query(
          collection(db, 'users', uid, 'workouts'),
          where('ownerId', '==', uid)
        );
        unsubscribers.push(
          onSnapshot(
            workoutsQ,
            (snap) => {
              if (snap.empty) return;
              const defaultOrder = new Map(INITIAL_WORKOUTS.map((w, idx) => [w.id, idx]));
              const cloudWorkouts: WorkoutSplit[] = snap.docs
                .map((docSnap) => {
                  const d = docSnap.data();
                  return {
                    id: docSnap.id,
                    code: d.code,
                    mode: d.mode,
                    category: d.category ?? 'forca',
                    title: d.title,
                    shortTitle: d.shortTitle,
                    description: d.description ?? '',
                    focusLabel: d.focusLabel,
                    badgeLabel: d.badgeLabel,
                    rpe: d.rpe,
                    durationMin: d.durationMin,
                    calories: d.calories,
                    periodizationLabel: d.periodizationLabel ?? '',
                    heroImage: d.heroImage || ASSETS.workoutHeroBench,
                    exercises: d.exercises ?? [],
                  };
                })
                .sort((a, b) => {
                  const idxA = defaultOrder.has(a.id) ? defaultOrder.get(a.id)! : 999;
                  const idxB = defaultOrder.has(b.id) ? defaultOrder.get(b.id)! : 999;
                  if (idxA !== idxB) return idxA - idxB;
                  return a.title.localeCompare(b.title);
                });
              setState((prev) => ({
                ...prev,
                workouts: cloudWorkouts,
              }));
            },
            (err) => {
              setCloudSyncStatus('error');
              try {
                handleFirestoreError(err, OperationType.LIST, `users/${uid}/workouts`);
              } catch {
                // Logged by handleFirestoreError
              }
            }
          )
        );

        // 6. Personal Records listener
        const prsQ = query(collection(db, 'users', uid, 'prs'), where('ownerId', '==', uid));
        unsubscribers.push(
          onSnapshot(
            prsQ,
            (snap) => {
              const cloudPrs: PersonalRecord[] = snap.docs.map((docSnap) => {
                const d = docSnap.data();
                return {
                  id: docSnap.id,
                  exerciseId: d.exerciseId,
                  exercise: d.exercise,
                  context: d.context,
                  value: d.value,
                  unit: d.unit,
                  delta: d.delta,
                  isNew: Boolean(d.isNew),
                  achievedAt: d.achievedAt,
                  icon: d.icon || 'emoji_events',
                };
              });
              setState((prev) => ({
                ...prev,
                prs: cloudPrs,
              }));
            },
            (err) => {
              setCloudSyncStatus('error');
              try {
                handleFirestoreError(err, OperationType.LIST, `users/${uid}/prs`);
              } catch {
                // Logged by handleFirestoreError
              }
            }
          )
        );

        setCloudInitialized(true);
      } catch (err) {
        setCloudSyncStatus('error');
        setCloudInitialized(true);
        console.error('Failed to initialize Firestore sync:', err);
      }
    };

    void startSync();

    return () => {
      cancelled = true;
      unsubscribers.forEach((fn) => fn());
    };
  }, [authReady, authUser]);

  const signInWithGoogle = async () => {
    try {
      setCloudSyncStatus('syncing');
      const result = await signInWithPopup(auth, googleProvider);
      showToast(`Bem-vindo, ${result.user.displayName || result.user.email}!`);
    } catch (err) {
      setCloudSyncStatus('offline');
      const message = err instanceof Error ? err.message : '';
      if (message.includes('popup-closed-by-user')) {
        showToast('Login cancelado.');
      } else {
        showToast('Não foi possível conectar com o Google. Tente novamente.');
      }
    }
  };

  const signOutUser = async () => {
    try {
      setCloudInitialized(false);
      setState(createFreshUserState(null));
      setSessionRunning(false);
      setSessionSeconds(0);
      setRestSeconds(0);
      setViewHistory(['inicio']);
      await signOut(auth);
      setCloudSyncStatus('offline');
      setLastCloudSyncAt(null);
      showToast('Você saiu da sua conta com segurança.');
    } catch {
      showToast('Erro ao desconectar da conta.');
    }
  };

  const syncNowToCloud = async () => {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) {
      showToast('Faça login com o Google para sincronizar na nuvem.');
      return;
    }
    try {
      setCloudSyncStatus('syncing');
      await pushAllLocalStateToCloud(user.uid, stateRef.current);
      setCloudSyncStatus('synced');
      setLastCloudSyncAt(
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
      showToast('Todos os dados foram sincronizados com a nuvem!');
    } catch {
      setCloudSyncStatus('error');
      showToast('Falha ao sincronizar com a nuvem. Verifique sua conexão.');
    }
  };

  // Live session timer + rest countdown with Web Audio cues
  useEffect(() => {
    if (!sessionRunning) return;
    const interval = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
      setRestSeconds((prevRest) => {
        if (prevRest <= 0) return 0;
        const next = prevRest - 1;
        if (soundEnabledRef.current) {
          if (next === 3 || next === 2 || next === 1) {
            playWorkoutSound('tick');
          } else if (next === 0) {
            playWorkoutSound('restDone');
          }
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sessionRunning]);

  const prevRestRef = useRef<number>(restSeconds);
  useEffect(() => {
    if (prevRestRef.current === 1 && restSeconds === 0 && sessionRunning) {
      showToast('Descanso concluído! Hora da próxima série.');
    }
    prevRestRef.current = restSeconds;
  }, [restSeconds, sessionRunning]);

  const syncUserRootDoc = (nextState: PersistedState) => {
    runCloudWrite((uid) =>
      upsertCloudDoc(
        doc(db, 'users', uid),
        buildUserProfilePayload(uid, nextState.userProfile, {
          workoutMode: nextState.workoutMode,
          waterLiters: nextState.waterLiters,
          restTimerDefault: nextState.restTimerDefault,
          soundEnabled: nextState.soundEnabled,
          scaleConnected: nextState.scaleConnected,
        }),
        `users/${uid}`
      )
    );
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    let nextSnapshot: PersistedState | null = null;
    setState((prev) => {
      const merged = { ...prev.userProfile, ...updates };
      if (updates.fullName && !updates.firstName) {
        const extractedFirst = updates.fullName.trim().split(/\s+/)[0];
        if (extractedFirst) merged.firstName = extractedFirst;
      }
      nextSnapshot = {
        ...prev,
        userProfile: merged,
      };
      return nextSnapshot;
    });
    if (nextSnapshot) syncUserRootDoc(nextSnapshot);
    showToast('Dados do usuário atualizados com sucesso!');
  };

  const activeView = viewHistory[viewHistory.length - 1] ?? 'inicio';
  const activeTab: NavTab = useMemo(() => {
    if (activeView === 'como-executar') return 'treinos';
    if (activeView === 'nova-medicao') return 'progresso';
    return activeView;
  }, [activeView]);

  const navigateTo = (
    view: ActiveView,
    options?: {
      exerciseId?: string;
      workoutId?: string;
      guideMode?: WorkoutMode;
      measurementId?: string | null;
    }
  ) => {
    if (options?.exerciseId) {
      setSelectedExerciseId(options.exerciseId);
    }
    if (options?.guideMode) {
      setSelectedGuideMode(options.guideMode);
    }
    if (options && 'measurementId' in options) {
      setEditingMeasurementId(options.measurementId ?? null);
    } else if (view === 'nova-medicao') {
      setEditingMeasurementId(null);
    }
    if (options?.workoutId) {
      setState((prev) => ({
        ...prev,
        activeWorkoutId: options.workoutId!,
        activeExerciseIndex: 0,
      }));
    }
    setViewHistory((prev) => {
      if (prev[prev.length - 1] === view) return prev;
      if (['inicio', 'treinos', 'execucao', 'progresso', 'perfil'].includes(view)) {
        return [view];
      }
      return [...prev, view];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNewMeasurement = () => {
    navigateTo('nova-medicao', { measurementId: null });
  };

  const openEditMeasurement = (id: string) => {
    navigateTo('nova-medicao', { measurementId: id });
  };

  const goBack = () => {
    setViewHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['inicio']));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setWorkoutMode = (mode: WorkoutMode) => {
    let nextSnapshot: PersistedState | null = null;
    setState((prev) => {
      const preferredId = mode === 'gym' ? 'treino-a-gym' : 'treino-a-home';
      const fallbackSplit =
        prev.workouts.find((w) => w.id === preferredId) ??
        prev.workouts.find((w) => w.mode === mode) ??
        prev.workouts[0];
      nextSnapshot = {
        ...prev,
        workoutMode: mode,
        activeWorkoutId: fallbackSplit?.id ?? prev.activeWorkoutId,
        activeExerciseIndex: 0,
      };
      return nextSnapshot;
    });
    if (nextSnapshot) syncUserRootDoc(nextSnapshot);
  };

  const addWater = (liters = 0.25) => {
    let nextSnapshot: PersistedState | null = null;
    setState((prev) => {
      nextSnapshot = {
        ...prev,
        waterLiters: Math.min(8.0, +(prev.waterLiters + liters).toFixed(2)),
      };
      return nextSnapshot;
    });
    if (nextSnapshot) syncUserRootDoc(nextSnapshot);
  };

  const resetWater = () => {
    let nextSnapshot: PersistedState | null = null;
    setState((prev) => {
      nextSnapshot = { ...prev, waterLiters: 0 };
      return nextSnapshot;
    });
    if (nextSnapshot) syncUserRootDoc(nextSnapshot);
    showToast('Hidratação diária zerada.');
  };

  // Custom Workout CRUD
  const createWorkoutSplit = (split: Omit<WorkoutSplit, 'id'>): WorkoutSplit => {
    const newId = sanitizeDocId(`treino-custom-${Date.now()}`);
    const newSplit: WorkoutSplit = {
      ...split,
      id: newId,
      category: split.category ?? 'forca',
      exercises: split.exercises.map((ex, i) => ({ ...ex, order: i + 1 })),
    };
    setState((prev) => ({
      ...prev,
      workouts: [newSplit, ...prev.workouts],
    }));
    runCloudWrite((uid) =>
      upsertCloudDoc(
        doc(db, 'users', uid, 'workouts', newId),
        buildWorkoutSplitPayload(uid, newSplit),
        `users/${uid}/workouts/${newId}`
      )
    );
    showToast(`Treino "${newSplit.title}" criado com sucesso!`);
    return newSplit;
  };

  const updateWorkoutSplit = (id: string, split: Omit<WorkoutSplit, 'id'>) => {
    const updatedSplit: WorkoutSplit = {
      ...split,
      id,
      category: split.category ?? 'forca',
      exercises: split.exercises.map((ex, i) => ({ ...ex, order: i + 1 })),
    };
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => (w.id === id ? updatedSplit : w)),
    }));
    runCloudWrite((uid) =>
      upsertCloudDoc(
        doc(db, 'users', uid, 'workouts', sanitizeDocId(id)),
        buildWorkoutSplitPayload(uid, updatedSplit),
        `users/${uid}/workouts/${sanitizeDocId(id)}`
      )
    );
    showToast(`Treino "${updatedSplit.title}" atualizado!`);
  };

  const duplicateWorkoutSplit = (id: string): WorkoutSplit | null => {
    const original = state.workouts.find((w) => w.id === id);
    if (!original) return null;
    const copyId = sanitizeDocId(`treino-copy-${Date.now()}`);
    const duplicated: WorkoutSplit = {
      ...original,
      id: copyId,
      code: `${original.code} (Cópia)`,
      title: `${original.title} (Cópia)`,
      shortTitle: `${original.shortTitle} (Cópia)`,
      exercises: original.exercises.map((ex, idx) => ({
        ...ex,
        id: sanitizeDocId(`${ex.id}-c${Date.now().toString().slice(-4)}-${idx}`),
        sets: ex.sets.map((s) => ({ ...s, completed: false })),
      })),
    };
    setState((prev) => ({
      ...prev,
      workouts: [duplicated, ...prev.workouts],
    }));
    runCloudWrite((uid) =>
      upsertCloudDoc(
        doc(db, 'users', uid, 'workouts', copyId),
        buildWorkoutSplitPayload(uid, duplicated),
        `users/${uid}/workouts/${copyId}`
      )
    );
    showToast(`Ficha "${original.code}" duplicada!`);
    return duplicated;
  };

  const deleteWorkoutSplit = (id: string) => {
    if (state.workouts.length <= 1) {
      showToast('Mantenha pelo menos uma ficha de treino cadastrada.');
      return;
    }
    const target = state.workouts.find((w) => w.id === id);
    setState((prev) => {
      const remaining = prev.workouts.filter((w) => w.id !== id);
      const nextActiveId =
        prev.activeWorkoutId === id
          ? remaining[0]?.id ?? prev.activeWorkoutId
          : prev.activeWorkoutId;
      return {
        ...prev,
        workouts: remaining,
        activeWorkoutId: nextActiveId,
        activeExerciseIndex: 0,
      };
    });
    runCloudWrite((uid) =>
      deleteCloudDoc(
        doc(db, 'users', uid, 'workouts', sanitizeDocId(id)),
        `users/${uid}/workouts/${sanitizeDocId(id)}`
      )
    );
    showToast(`Treino "${target?.code ?? 'selecionado'}" removido.`);
  };

  const todayWorkout = useMemo(() => {
    const targetId = state.workoutMode === 'gym' ? 'treino-a-gym' : 'treino-a-home';
    return (
      state.workouts.find((w) => w.id === targetId) ??
      state.workouts.find((w) => w.mode === state.workoutMode) ??
      state.workouts[0]
    );
  }, [state.workouts, state.workoutMode]);

  const activeWorkout = useMemo(() => {
    return state.workouts.find((w) => w.id === state.activeWorkoutId) ?? todayWorkout;
  }, [state.workouts, state.activeWorkoutId, todayWorkout]);

  const activeExercise = useMemo(() => {
    return activeWorkout.exercises[state.activeExerciseIndex] ?? activeWorkout.exercises[0];
  }, [activeWorkout, state.activeExerciseIndex]);

  const { streakDays, weeklyActiveDays, weeklyActiveMinutes, weeklyCompletionRate } = useMemo(() => {
    const streak = computeStreakDays(state.workoutHistory);
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 6);

    const recentSessions = state.workoutHistory.filter(
      (s) => new Date(s.completedAt).getTime() >= cutoff.getTime()
    );
    const uniqueRecentDays = new Set(
      recentSessions.map((s) => toIsoDate(new Date(s.completedAt)))
    );
    const totalMin = recentSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const completionRatio = recentSessions.length
      ? Math.round(
          (recentSessions.reduce(
            (acc, s) => acc + s.completedSets / Math.max(1, s.totalSets),
            0
          ) /
            recentSessions.length) *
            100
        )
      : 0;

    return {
      streakDays: streak,
      weeklyActiveDays: uniqueRecentDays.size,
      weeklyActiveMinutes: totalMin,
      weeklyCompletionRate: completionRatio,
    };
  }, [state.workoutHistory]);

  const setActiveExerciseIndex = (idx: number) => {
    setState((prev) => ({
      ...prev,
      activeExerciseIndex: Math.max(0, Math.min(activeWorkout.exercises.length - 1, idx)),
    }));
  };

  const startWorkout = (workoutId: string) => {
    const found = state.workouts.find((w) => w.id === workoutId);
    const hasCompletedSets = found?.exercises.some((ex) => ex.sets.some((s) => s.completed));
    setState((prev) => ({
      ...prev,
      activeWorkoutId: workoutId,
      workoutMode: found?.mode ?? prev.workoutMode,
      activeExerciseIndex: 0,
    }));
    if (!hasCompletedSets) {
      setSessionSeconds(0);
      setRestSeconds(0);
    }
    setSessionRunning(true);
    navigateTo('execucao');
  };

  const finishWorkoutSession = (): WorkoutSessionLog | null => {
    const completedSetsCount = activeWorkout.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
      0
    );
    const totalSetsCount = activeWorkout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);

    if (completedSetsCount === 0) {
      showToast('Conclua pelo menos 1 série antes de finalizar a sessão.');
      return null;
    }

    const totalVolumeKg = activeWorkout.exercises.reduce(
      (sum, ex) =>
        sum +
        ex.sets
          .filter((s) => s.completed)
          .reduce((acc, s) => acc + s.weight * s.reps, 0),
      0
    );

    const loggedExercises: LoggedExerciseEntry[] = activeWorkout.exercises
      .map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.usingHomeVariant ? ex.homeAlternative.shortName : ex.shortName,
        usingHomeVariant: Boolean(ex.usingHomeVariant),
        sets: ex.sets
          .filter((s) => s.completed)
          .map((s) => ({ setId: s.id, weight: s.weight, reps: s.reps })),
      }))
      .filter((entry) => entry.sets.length > 0);

    const now = new Date();
    const shortDate = formatShortPtDate(toIsoDate(now));
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const durationMinutes = Math.max(1, Math.round(sessionSeconds / 60));

    const updatedPrs = [...state.prs];
    const changedPrs: PersonalRecord[] = [];
    const brokenPrLabels: string[] = [];

    loggedExercises.forEach((entry) => {
      if (!entry.sets.length) return;
      const bestSet = entry.sets.reduce((best, cur) =>
        cur.weight > best.weight || (cur.weight === best.weight && cur.reps > best.reps)
          ? cur
          : best
      );

      const existingIdx = updatedPrs.findIndex(
        (pr) =>
          (pr.exerciseId && pr.exerciseId === entry.exerciseId) ||
          pr.exercise.toLowerCase() === entry.exerciseName.toLowerCase()
      );

      if (existingIdx >= 0) {
        const existing = updatedPrs[existingIdx];
        if (existing.unit === 'kg' && bestSet.weight > existing.value) {
          const diff = +(bestSet.weight - existing.value).toFixed(1);
          const nextPr: PersonalRecord = {
            ...existing,
            value: bestSet.weight,
            context: `Série Pesada (${bestSet.reps} reps)`,
            delta: `+${diff} kg · Novo PR`,
            isNew: true,
            achievedAt: now.toISOString(),
          };
          updatedPrs[existingIdx] = nextPr;
          changedPrs.push(nextPr);
          brokenPrLabels.push(`${entry.exerciseName} · ${bestSet.weight} kg`);
        }
      } else if (bestSet.weight >= 10) {
        const newPr: PersonalRecord = {
          id: sanitizeDocId(`pr-${entry.exerciseId}-${Date.now()}`),
          exerciseId: entry.exerciseId,
          exercise: entry.exerciseName,
          context: `Série Pesada (${bestSet.reps} reps)`,
          value: bestSet.weight,
          unit: 'kg',
          delta: 'Novo PR',
          isNew: true,
          achievedAt: now.toISOString(),
          icon: 'emoji_events',
        };
        updatedPrs.unshift(newPr);
        changedPrs.push(newPr);
        brokenPrLabels.push(`${entry.exerciseName} · ${bestSet.weight} kg`);
      }
    });

    const newLogId = sanitizeDocId(`sess-${Date.now()}`);
    const newLog: WorkoutSessionLog = {
      id: newLogId,
      workoutId: activeWorkout.id,
      workoutCode: activeWorkout.code,
      workoutTitle: activeWorkout.title,
      mode: activeWorkout.mode,
      completedAt: now.toISOString(),
      dateLabel: `${shortDate} · ${timeStr}`,
      durationMinutes,
      totalVolumeKg,
      completedSets: completedSetsCount,
      totalSets: totalSetsCount,
      newPrs: brokenPrLabels,
      exercises: loggedExercises,
    };

    const completedByExerciseId = new Map<string, LoggedExerciseEntry>();
    loggedExercises.forEach((e) => completedByExerciseId.set(e.exerciseId, e));

    const touchedWorkouts: WorkoutSplit[] = [];

    setState((prev) => {
      const nextWorkouts = prev.workouts.map((w) => {
        const hasMatch = w.exercises.some((ex) => completedByExerciseId.has(ex.id));
        const isCurrentWorkout = w.id === activeWorkout.id;
        if (!hasMatch && !isCurrentWorkout) return w;

        const updatedW: WorkoutSplit = {
          ...w,
          exercises: w.exercises.map((ex) => {
            const logged = completedByExerciseId.get(ex.id);
            if (!logged && !isCurrentWorkout) return ex;
            return {
              ...ex,
              sets: ex.sets.map((s) => {
                const matchedSet = logged?.sets.find((ls) => ls.setId === s.id);
                return {
                  ...s,
                  prevLabel: matchedSet
                    ? `${matchedSet.weight}kg × ${matchedSet.reps}`
                    : s.prevLabel,
                  completed: isCurrentWorkout ? false : s.completed,
                };
              }),
            };
          }),
        };
        touchedWorkouts.push(updatedW);
        return updatedW;
      });

      const nextNotifications = [...prev.notifications];
      if (brokenPrLabels.length > 0) {
        nextNotifications.unshift({
          id: `n-pr-${Date.now()}`,
          title: `${
            brokenPrLabels.length === 1
              ? 'Novo Recorde Pessoal!'
              : `${brokenPrLabels.length} Novos Recordes Pessoais!`
          }`,
          body: `Conquistado em ${activeWorkout.code}: ${brokenPrLabels.join(', ')}.`,
          time: 'Agora',
          read: false,
        });
      }

      return {
        ...prev,
        workouts: nextWorkouts,
        activeExerciseIndex: 0,
        workoutHistory: [newLog, ...prev.workoutHistory],
        prs: updatedPrs,
        notifications: nextNotifications,
      };
    });

    runCloudWrite(async (uid) => {
      await Promise.all([
        upsertCloudDoc(
          doc(db, 'users', uid, 'sessions', newLogId),
          buildSessionPayload(uid, newLog),
          `users/${uid}/sessions/${newLogId}`
        ),
        ...changedPrs.map((pr) =>
          upsertCloudDoc(
            doc(db, 'users', uid, 'prs', sanitizeDocId(pr.id)),
            buildPersonalRecordPayload(uid, pr),
            `users/${uid}/prs/${sanitizeDocId(pr.id)}`
          )
        ),
        ...touchedWorkouts.map((w) =>
          upsertCloudDoc(
            doc(db, 'users', uid, 'workouts', sanitizeDocId(w.id)),
            buildWorkoutSplitPayload(uid, w),
            `users/${uid}/workouts/${sanitizeDocId(w.id)}`
          )
        ),
      ]);
    });

    setSessionRunning(false);
    setSessionSeconds(0);
    setRestSeconds(0);

    if (state.soundEnabled) {
      playWorkoutSound('workoutDone');
    }

    showToast(
      brokenPrLabels.length > 0
        ? `Treino salvo! ${brokenPrLabels.length} novo(s) PR registrado(s).`
        : `Treino salvo! ${totalVolumeKg.toLocaleString('pt-BR')} kg registrados no histórico.`
    );

    return newLog;
  };

  const deleteWorkoutSession = (id: string) => {
    setState((prev) => ({
      ...prev,
      workoutHistory: prev.workoutHistory.filter((s) => s.id !== id),
    }));
    runCloudWrite((uid) =>
      deleteCloudDoc(
        doc(db, 'users', uid, 'sessions', sanitizeDocId(id)),
        `users/${uid}/sessions/${sanitizeDocId(id)}`
      )
    );
    showToast('Sessão removida do histórico.');
  };

  const reorderTodayExercise = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= todayWorkout.exercises.length) return;
    let updatedWorkout: WorkoutSplit | null = null;
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => {
        if (w.id !== todayWorkout.id) return w;
        const copy = [...w.exercises];
        const [moved] = copy.splice(index, 1);
        copy.splice(nextIdx, 0, moved);
        updatedWorkout = {
          ...w,
          exercises: copy.map((ex, i) => ({ ...ex, order: i + 1 })),
        };
        return updatedWorkout;
      }),
    }));
    if (updatedWorkout) {
      const wToSave = updatedWorkout as WorkoutSplit;
      runCloudWrite((uid) =>
        upsertCloudDoc(
          doc(db, 'users', uid, 'workouts', sanitizeDocId(wToSave.id)),
          buildWorkoutSplitPayload(uid, wToSave),
          `users/${uid}/workouts/${sanitizeDocId(wToSave.id)}`
        )
      );
    }
  };

  const adjustActiveSetValue = (
    exerciseId: string,
    setId: number,
    field: 'weight' | 'reps',
    delta: number
  ) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => {
        if (w.id !== activeWorkout.id) return w;
        return {
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            return {
              ...ex,
              sets: ex.sets.map((s) => {
                if (s.id !== setId) return s;
                const minVal = field === 'weight' ? 2 : 1;
                return {
                  ...s,
                  [field]: Math.max(minVal, s[field] + delta),
                };
              }),
            };
          }),
        };
      }),
    }));
  };

  const completeActiveSet = (exerciseId: string, setId: number) => {
    let advancedToNextExercise = false;

    setState((prev) => {
      const updatedWorkouts = prev.workouts.map((w) => {
        if (w.id !== activeWorkout.id) return w;
        return {
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            return {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? { ...s, completed: true } : s)),
            };
          }),
        };
      });

      const currW = updatedWorkouts.find((w) => w.id === activeWorkout.id);
      const currEx = currW?.exercises[prev.activeExerciseIndex];
      const allDone = currEx?.sets.every((s) => s.completed);
      let nextExIndex = prev.activeExerciseIndex;
      if (allDone && currW && prev.activeExerciseIndex < currW.exercises.length - 1) {
        nextExIndex = prev.activeExerciseIndex + 1;
        advancedToNextExercise = true;
      }

      return {
        ...prev,
        workouts: updatedWorkouts,
        activeExerciseIndex: nextExIndex,
      };
    });

    if (state.soundEnabled) {
      playWorkoutSound('setDone');
    }

    const protocolId = state.selectedProtocolByExercise[exerciseId] ?? 'hypertrophy';
    const restTarget = GOAL_PROTOCOLS[protocolId]?.restSeconds ?? state.restTimerDefault;
    setRestTotalSeconds(restTarget);
    setRestSeconds(restTarget);

    if (advancedToNextExercise) {
      showToast('Exercício concluído! Avançando para o próximo.');
    } else {
      showToast(`Série ${setId} registrada. Descanso de ${restTarget}s iniciado.`);
    }
  };

  const swapExerciseToHomeAlt = (exerciseId: string) => {
    let switchedToHome = true;
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => {
        if (w.id !== activeWorkout.id) return w;
        return {
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            switchedToHome = !ex.usingHomeVariant;
            return {
              ...ex,
              usingHomeVariant: switchedToHome,
            };
          }),
        };
      }),
    }));
    showToast(
      switchedToHome
        ? 'Alternado para o equivalente de mesma intensidade em casa.'
        : 'Alternado de volta para a versão de academia.'
    );
  };

  const selectExerciseProtocol = (exerciseId: string, protocol: GoalProtocolId) => {
    setState((prev) => ({
      ...prev,
      selectedProtocolByExercise: {
        ...prev.selectedProtocolByExercise,
        [exerciseId]: protocol,
      },
    }));
  };

  const addExerciseToTodayWorkout = (exerciseId: string, protocol: GoalProtocolId) => {
    selectExerciseProtocol(exerciseId, protocol);
    const proto = GOAL_PROTOCOLS[protocol];
    showToast(`Protocolo ${proto.title} (${proto.setsReps}) aplicado ao treino!`);
  };

  const latestMeasurement = state.measurements[0] ?? INITIAL_MEASUREMENT;
  const previousMeasurement = state.measurements[1] ?? latestMeasurement;

  const todayIso = toIsoDate(new Date());
  const todayCheckIn: DailyCheckIn = useMemo(() => {
    const existing = state.dailyLogs[todayIso];
    if (existing) return existing;
    return {
      isoDate: todayIso,
      steps: 0,
      caloriesConsumed: 0,
      proteinGrams: 0,
      quickWeightKg: undefined,
      sleepHours: 7.5,
      hungerLevel: 'controlada',
    };
  }, [state.dailyLogs, todayIso]);

  const updateTodayCheckIn = (updates: Partial<DailyCheckIn>, silent = true) => {
    let savedLog: DailyCheckIn | null = null;
    setState((prev) => {
      const current: DailyCheckIn = prev.dailyLogs[todayIso] ?? {
        isoDate: todayIso,
        steps: 0,
        caloriesConsumed: 0,
        proteinGrams: 0,
        quickWeightKg: undefined,
        sleepHours: 7.5,
        hungerLevel: 'controlada',
      };
      const merged: DailyCheckIn = {
        ...current,
        ...updates,
        isoDate: todayIso,
        steps: Math.max(0, Math.min(100000, updates.steps ?? current.steps)),
        caloriesConsumed: Math.max(
          0,
          Math.min(15000, updates.caloriesConsumed ?? current.caloriesConsumed)
        ),
        proteinGrams: Math.max(0, Math.min(600, updates.proteinGrams ?? current.proteinGrams)),
        sleepHours: Math.max(0, Math.min(24, updates.sleepHours ?? current.sleepHours)),
      };
      savedLog = merged;
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [todayIso]: merged,
        },
      };
    });
    if (savedLog) {
      const logToSave = savedLog as DailyCheckIn;
      runCloudWrite((uid) =>
        upsertCloudDoc(
          doc(db, 'users', uid, 'dailyLogs', logToSave.isoDate),
          buildDailyCheckInPayload(uid, logToSave),
          `users/${uid}/dailyLogs/${logToSave.isoDate}`
        )
      );
    }
    if (!silent) {
      showToast('Check-in diário atualizado!');
    }
  };

  const metabolicSummary = useMemo(
    () => calculateMetabolicSummary(state.userProfile, latestMeasurement),
    [state.userProfile, latestMeasurement]
  );

  const weeklyWeightTrend = useMemo(
    () => calculateWeeklyWeightTrend(state.measurements, state.dailyLogs),
    [state.measurements, state.dailyLogs]
  );

  const saveNewMeasurement = (measurement: Omit<BodyMeasurement, 'id'>) => {
    const docId = sanitizeDocId(`med-${Date.now()}`);
    const newEntry: BodyMeasurement = normalizeMeasurement({
      ...measurement,
      id: docId,
    });
    setState((prev) => ({
      ...prev,
      measurements: sortMeasurementsDesc([newEntry, ...prev.measurements]),
    }));
    runCloudWrite((uid) =>
      upsertCloudDoc(
        doc(db, 'users', uid, 'measurements', docId),
        buildMeasurementPayload(uid, newEntry),
        `users/${uid}/measurements/${docId}`
      )
    );
    setEditingMeasurementId(null);
    showToast('Nova medição corporal salva com sucesso!');
    navigateTo('progresso');
  };

  const updateMeasurement = (id: string, measurement: Omit<BodyMeasurement, 'id'>) => {
    const normalized = normalizeMeasurement({ ...measurement, id });
    setState((prev) => ({
      ...prev,
      measurements: sortMeasurementsDesc(prev.measurements.map((m) => (m.id === id ? normalized : m))),
    }));
    runCloudWrite((uid) =>
      upsertCloudDoc(
        doc(db, 'users', uid, 'measurements', sanitizeDocId(id)),
        buildMeasurementPayload(uid, normalized),
        `users/${uid}/measurements/${sanitizeDocId(id)}`
      )
    );
    setEditingMeasurementId(null);
    showToast('Medição e bioimpedância atualizadas!');
    navigateTo('progresso');
  };

  const deleteMeasurement = (id: string) => {
    if (state.measurements.length <= 1) {
      showToast('Mantenha pelo menos um registro de avaliação.');
      return;
    }
    setState((prev) => ({
      ...prev,
      measurements: prev.measurements.filter((m) => m.id !== id),
    }));
    runCloudWrite((uid) =>
      deleteCloudDoc(
        doc(db, 'users', uid, 'measurements', sanitizeDocId(id)),
        `users/${uid}/measurements/${sanitizeDocId(id)}`
      )
    );
    showToast('Registro de medição removido.');
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const setRestTimerDefault = (seconds: number) => {
    let nextSnapshot: PersistedState | null = null;
    setState((prev) => {
      nextSnapshot = { ...prev, restTimerDefault: seconds };
      return nextSnapshot;
    });
    setRestTotalSeconds(seconds);
    if (nextSnapshot) syncUserRootDoc(nextSnapshot);
  };

  const setSoundEnabled = (enabled: boolean) => {
    let nextSnapshot: PersistedState | null = null;
    setState((prev) => {
      nextSnapshot = { ...prev, soundEnabled: enabled };
      return nextSnapshot;
    });
    if (nextSnapshot) syncUserRootDoc(nextSnapshot);
  };

  const setScaleConnected = (connected: boolean) => {
    let nextSnapshot: PersistedState | null = null;
    setState((prev) => {
      nextSnapshot = { ...prev, scaleConnected: connected };
      return nextSnapshot;
    });
    if (nextSnapshot) syncUserRootDoc(nextSnapshot);
  };

  const resetAllData = () => {
    const fresh = createFreshUserState(authUser);
    if (authUser) {
      try {
        localStorage.removeItem(getUserStorageKey(authUser.uid));
      } catch {
        // Ignore
      }
      runCloudWrite((uid) => pushAllLocalStateToCloud(uid, fresh));
    }
    setState(fresh);
    setSessionSeconds(0);
    setSessionRunning(false);
    setRestSeconds(0);
    showToast('Sua conta foi restaurada para a configuração inicial limpa.');
  };

  const toggleSessionRunning = () => setSessionRunning((r) => !r);
  const addRestSeconds = (sec: number) => {
    setRestSeconds((r) => r + sec);
    setRestTotalSeconds((t) => Math.max(t, restSeconds + sec));
  };
  const skipRest = () => setRestSeconds(0);

  return (
    <PulseFitContext.Provider
      value={{
        authUser,
        authReady,
        cloudInitialized,
        cloudSyncStatus,
        lastCloudSyncAt,
        signInWithGoogle,
        signOutUser,
        syncNowToCloud,
        userProfile: state.userProfile,
        updateUserProfile,
        activeView,
        activeTab,
        navigateTo,
        goBack,
        selectedExerciseId,
        setSelectedExerciseId,
        selectedGuideMode,
        setSelectedGuideMode,
        editingMeasurementId,
        openNewMeasurement,
        openEditMeasurement,
        workoutMode: state.workoutMode,
        setWorkoutMode,
        waterLiters: state.waterLiters,
        addWater,
        resetWater,
        workouts: state.workouts,
        createWorkoutSplit,
        updateWorkoutSplit,
        duplicateWorkoutSplit,
        deleteWorkoutSplit,
        todayWorkout,
        activeWorkout,
        activeExercise,
        activeExerciseIndex: state.activeExerciseIndex,
        setActiveExerciseIndex,
        startWorkout,
        finishWorkoutSession,
        workoutHistory: state.workoutHistory,
        deleteWorkoutSession,
        streakDays,
        weeklyActiveDays,
        weeklyActiveMinutes,
        weeklyCompletionRate,
        reorderTodayExercise,
        adjustActiveSetValue,
        completeActiveSet,
        swapExerciseToHomeAlt,
        selectedProtocolByExercise: state.selectedProtocolByExercise,
        selectExerciseProtocol,
        addExerciseToTodayWorkout,
        measurements: state.measurements,
        latestMeasurement,
        previousMeasurement,
        saveNewMeasurement,
        updateMeasurement,
        deleteMeasurement,
        dailyLogs: state.dailyLogs,
        todayCheckIn,
        updateTodayCheckIn,
        metabolicSummary,
        weeklyWeightTrend,
        prs: state.prs,
        notifications: state.notifications,
        markAllNotificationsRead,
        unreadCount,
        restTimerDefault: state.restTimerDefault,
        setRestTimerDefault,
        soundEnabled: state.soundEnabled,
        setSoundEnabled,
        scaleConnected: state.scaleConnected,
        setScaleConnected,
        resetAllData,
        toastMessage,
        showToast,
        sessionSeconds,
        sessionRunning,
        toggleSessionRunning,
        restSeconds,
        restTotalSeconds,
        addRestSeconds,
        skipRest,
        beforePhoto: ASSETS.progressBefore,
      }}
    >
      {children}
    </PulseFitContext.Provider>
  );
};

export function usePulseFit() {
  const ctx = useContext(PulseFitContext);
  if (!ctx) throw new Error('usePulseFit must be used inside PulseFitProvider');
  return ctx;
}
