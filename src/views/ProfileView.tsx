import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { AthleteAvatar } from '../components/ui/PulseComponents';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';
import { ActivityLevel, UserSex } from '../types';
import { compressImageFile } from '../utils/mediaUtils';
import { playWorkoutSound } from '../utils/workoutFeedback';
import { ACTIVITY_LEVEL_META, calculateMetabolicSummary } from '../utils/weightLossMetrics';
import {
  exportFullJsonBackup,
  exportMeasurementsCsv,
  exportPrintableHtmlReport,
  exportSessionsCsv,
} from '../utils/exportReport';

const GOAL_OPTIONS = [
  'Hipertrofia',
  'Recomposição Corporal',
  'Emagrecimento',
  'Força Pura',
  'Condicionamento',
];

export const ProfileView: React.FC = () => {
  const {
    authUser,
    cloudSyncStatus,
    lastCloudSyncAt,
    signInWithGoogle,
    signOutUser,
    syncNowToCloud,
    userProfile,
    updateUserProfile,
    measurements,
    latestMeasurement,
    workoutHistory,
    dailyLogs,
    workouts,
    prs,
    metabolicSummary,
    weeklyWeightTrend,
    workoutMode,
    setWorkoutMode,
    restTimerDefault,
    setRestTimerDefault,
    soundEnabled,
    setSoundEnabled,
    scaleConnected,
    setScaleConnected,
    resetAllData,
    openEditMeasurement,
    openNewMeasurement,
    showToast,
  } = usePulseFit();

  const [fullName, setFullName] = useState(userProfile.fullName);
  const [firstName, setFirstName] = useState(userProfile.firstName);
  const [email, setEmail] = useState(userProfile.email);
  const [age, setAge] = useState(userProfile.age);
  const [sex, setSex] = useState<UserSex>(userProfile.sex);
  const [heightCm, setHeightCm] = useState(userProfile.heightCm);
  const [goal, setGoal] = useState(userProfile.goal);
  const [targetWeightKg, setTargetWeightKg] = useState(userProfile.targetWeightKg);
  const [targetBodyFatPct, setTargetBodyFatPct] = useState(userProfile.targetBodyFatPct);
  const [dailyWaterGoalLiters, setDailyWaterGoalLiters] = useState(
    userProfile.dailyWaterGoalLiters
  );
  const [weeklyWorkoutGoal, setWeeklyWorkoutGoal] = useState(userProfile.weeklyWorkoutGoal);
  const [weeklyMinutesGoal, setWeeklyMinutesGoal] = useState(userProfile.weeklyMinutesGoal);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    userProfile.activityLevel ?? 'moderado'
  );
  const [calorieAdjustmentKcal, setCalorieAdjustmentKcal] = useState(
    userProfile.calorieAdjustmentKcal ?? -400
  );
  const [proteinPerKg, setProteinPerKg] = useState(userProfile.proteinPerKg ?? 2.0);
  const [dailyStepsGoal, setDailyStepsGoal] = useState(userProfile.dailyStepsGoal ?? 8500);
  const [avatarUrl, setAvatarUrl] = useState(userProfile.avatarUrl);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFullName(userProfile.fullName);
    setFirstName(userProfile.firstName);
    setEmail(userProfile.email);
    setAge(userProfile.age);
    setSex(userProfile.sex);
    setHeightCm(userProfile.heightCm);
    setGoal(userProfile.goal);
    setTargetWeightKg(userProfile.targetWeightKg);
    setTargetBodyFatPct(userProfile.targetBodyFatPct);
    setDailyWaterGoalLiters(userProfile.dailyWaterGoalLiters);
    setWeeklyWorkoutGoal(userProfile.weeklyWorkoutGoal);
    setWeeklyMinutesGoal(userProfile.weeklyMinutesGoal);
    setActivityLevel(userProfile.activityLevel ?? 'moderado');
    setCalorieAdjustmentKcal(userProfile.calorieAdjustmentKcal ?? -400);
    setProteinPerKg(userProfile.proteinPerKg ?? 2.0);
    setDailyStepsGoal(userProfile.dailyStepsGoal ?? 8500);
    setAvatarUrl(userProfile.avatarUrl);
  }, [userProfile]);

  const liveMetabolicPreview = useMemo(
    () =>
      calculateMetabolicSummary(
        {
          ...userProfile,
          age: Number(age) || 29,
          sex,
          heightCm: Number(heightCm) || 178,
          activityLevel,
          calorieAdjustmentKcal: Number(calorieAdjustmentKcal) || 0,
          proteinPerKg: Number(proteinPerKg) || 2.0,
          dailyStepsGoal: Number(dailyStepsGoal) || 8500,
        },
        latestMeasurement
      ),
    [
      userProfile,
      age,
      sex,
      heightCm,
      activityLevel,
      calorieAdjustmentKcal,
      proteinPerKg,
      dailyStepsGoal,
      latestMeasurement,
    ]
  );

  const bmi =
    heightCm > 0 ? (latestMeasurement.weightKg / Math.pow(heightCm / 100, 2)).toFixed(1) : '—';

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, sizeKb } = await compressImageFile(file, {
        maxDimension: 400,
        quality: 0.8,
      });
      setAvatarUrl(dataUrl);
      updateUserProfile({ avatarUrl: dataUrl });
      showToast(`Foto de perfil otimizada (${sizeKb} KB).`);
    } catch {
      showToast('Não foi possível carregar a foto selecionada.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedFull = fullName.trim() || 'Atleta PulseFit';
    const cleanedFirst = firstName.trim() || cleanedFull.split(/\s+/)[0] || 'Atleta';
    updateUserProfile({
      fullName: cleanedFull,
      firstName: cleanedFirst,
      email: email.trim(),
      age: Math.max(12, Math.min(110, Number(age) || 29)),
      sex,
      heightCm: Math.max(100, Math.min(250, Number(heightCm) || 178)),
      goal,
      targetWeightKg: Math.max(30, Math.min(250, Number(targetWeightKg) || 74)),
      targetBodyFatPct: Math.max(3, Math.min(60, Number(targetBodyFatPct) || 12)),
      dailyWaterGoalLiters: Math.max(0.5, Math.min(8, Number(dailyWaterGoalLiters) || 3)),
      weeklyWorkoutGoal: Math.max(1, Math.min(7, Number(weeklyWorkoutGoal) || 5)),
      weeklyMinutesGoal: Math.max(30, Math.min(1200, Number(weeklyMinutesGoal) || 200)),
      activityLevel,
      calorieAdjustmentKcal: Math.max(-1000, Math.min(800, Number(calorieAdjustmentKcal) || 0)),
      proteinPerKg: Math.max(1.2, Math.min(2.6, Number(proteinPerKg) || 2.0)),
      dailyStepsGoal: Math.max(2000, Math.min(30000, Number(dailyStepsGoal) || 8500)),
      avatarUrl,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Athlete Header Summary */}
      <section className="rounded-2xl bg-surface-container p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <AthleteAvatar src={avatarUrl} alt={fullName} sizeClass="w-16 h-16" />
            <button
              type="button"
              aria-label="Alterar foto do perfil"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md hover:bg-primary-fixed transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">photo_camera</span>
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>
          <div>
            <span className="font-display text-xs font-bold text-primary uppercase tracking-wider">
              Atleta PulseFit · {goal}
            </span>
            <h1 className="font-display text-2xl font-bold text-on-surface mt-0.5">{fullName}</h1>
            <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
              {age} anos · {heightCm} cm · IMC {bmi} · Peso {latestMeasurement.weightKg.toFixed(1)}{' '}
              kg · Gordura {latestMeasurement.bodyFatPct.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => openEditMeasurement(latestMeasurement.id)}
            className="h-11 px-4 rounded-xl bg-surface-container-high text-secondary hover:bg-surface-bright font-display text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            <span>Editar Bioimpedância & Medidas</span>
          </button>
          <button
            type="button"
            onClick={openNewMeasurement}
            className="h-11 px-4 rounded-xl bg-primary text-on-primary hover:bg-primary-fixed font-display text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">assignment_add</span>
            <span>Nova Medição</span>
          </button>
        </div>
      </section>

      {/* Google Cloud Account & Multi-Device Sync */}
      <section className="rounded-2xl bg-surface-container-low p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-[22px]">
              {authUser ? 'cloud_done' : 'cloud_upload'}
            </span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-on-surface">
                {authUser ? 'Sincronização na Nuvem Ativa' : 'Salvar Evolução na Nuvem'}
              </h2>
              {authUser && lastCloudSyncAt && (
                <span className="font-display text-[11px] text-secondary tabular-nums">
                  · Atualizado às {lastCloudSyncAt}
                </span>
              )}
            </div>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {authUser
                ? `Conectado como ${authUser.email || authUser.displayName}. Seus treinos, avaliações e check-ins ficam sincronizados em tempo real.`
                : 'Entre com sua conta Google para manter histórico, fichas personalizadas e bioimpedância salvos em qualquer dispositivo.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {authUser ? (
            <>
              <button
                type="button"
                disabled={cloudSyncStatus === 'syncing'}
                onClick={() => void syncNowToCloud()}
                className="h-11 px-4 rounded-xl bg-surface-container-high hover:bg-surface-bright text-secondary font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    cloudSyncStatus === 'syncing' ? 'animate-spin' : ''
                  }`}
                >
                  sync
                </span>
                <span>{cloudSyncStatus === 'syncing' ? 'Sincronizando...' : 'Sincronizar'}</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="h-11 px-4 rounded-xl bg-surface-container hover:bg-error-container/40 text-on-surface-variant hover:text-error font-display text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Sair
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="h-11 px-5 rounded-xl bg-primary text-on-primary hover:bg-primary-fixed font-display text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_-6px_rgba(163,230,53,0.45)] active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[19px]">login</span>
              <span>Entrar com Google</span>
            </button>
          )}
        </div>
      </section>

      {/* Install on Android / iOS PWA Card */}
      <PWAInstallButton variant="card" />

      {/* Editable User Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-surface-container-low p-5 md:p-6 flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-on-surface">
              Dados Pessoais & Metas
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Todas as alterações refletem automaticamente no início, metas e cálculo de IMC.
            </p>
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-primary text-on-primary hover:bg-primary-fixed font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>Salvar Perfil</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Nome Completo
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Como deseja ser chamado
            </span>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              E-mail
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Idade (anos)
            </span>
            <input
              type="number"
              min={12}
              max={110}
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value, 10) || 0)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Sexo Biológico
            </span>
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value as UserSex)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="masculino">Masculino</option>
              <option value="feminino">Feminino</option>
              <option value="outro">Outro</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Altura (cm)
            </span>
            <input
              type="number"
              min={100}
              max={250}
              value={heightCm}
              onChange={(e) => setHeightCm(parseInt(e.target.value, 10) || 0)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Objetivo Principal
            </span>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {GOAL_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Meta de Peso (kg)
            </span>
            <input
              type="number"
              step="0.1"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(parseFloat(e.target.value) || 0)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Meta de Gordura (%)
            </span>
            <input
              type="number"
              step="0.1"
              value={targetBodyFatPct}
              onChange={(e) => setTargetBodyFatPct(parseFloat(e.target.value) || 0)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Meta Diária de Água (L)
            </span>
            <input
              type="number"
              step="0.1"
              value={dailyWaterGoalLiters}
              onChange={(e) => setDailyWaterGoalLiters(parseFloat(e.target.value) || 0)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Meta de Dias Ativos / Semana
            </span>
            <input
              type="number"
              min={1}
              max={7}
              value={weeklyWorkoutGoal}
              onChange={(e) => setWeeklyWorkoutGoal(parseInt(e.target.value, 10) || 1)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Meta Semanal de Minutos
            </span>
            <input
              type="number"
              step="10"
              value={weeklyMinutesGoal}
              onChange={(e) => setWeeklyMinutesGoal(parseInt(e.target.value, 10) || 60)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Nível de Atividade (Fator GET)
            </span>
            <select
              value={activityLevel}
              onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {(Object.keys(ACTIVITY_LEVEL_META) as ActivityLevel[]).map((key) => (
                <option key={key} value={key}>
                  {ACTIVITY_LEVEL_META[key].label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Ajuste Calórico (kcal/dia · negativo = déficit)
            </span>
            <input
              type="number"
              step="50"
              value={calorieAdjustmentKcal}
              onChange={(e) => setCalorieAdjustmentKcal(parseInt(e.target.value, 10) || 0)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Meta de Proteína (g/kg)
            </span>
            <input
              type="number"
              step="0.1"
              min={1.2}
              max={2.6}
              value={proteinPerKg}
              onChange={(e) => setProteinPerKg(parseFloat(e.target.value) || 1.8)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Meta Diária de Passos (NEAT)
            </span>
            <input
              type="number"
              step="500"
              min={2000}
              max={30000}
              value={dailyStepsGoal}
              onChange={(e) => setDailyStepsGoal(parseInt(e.target.value, 10) || 8000)}
              className="h-11 px-3.5 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
            />
          </label>
        </div>

        {/* Live Metabolic Calculation Preview */}
        <div className="p-3.5 rounded-xl bg-surface-container flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              <strong className="text-on-surface-variant uppercase font-display text-[10px] mr-1">
                TMB:
              </strong>
              <strong className="text-on-surface">{liveMetabolicPreview.tmbKcal} kcal</strong>
            </span>
            <span>
              <strong className="text-on-surface-variant uppercase font-display text-[10px] mr-1">
                GET:
              </strong>
              <strong className="text-secondary">{liveMetabolicPreview.getKcal} kcal</strong>
            </span>
            <span>
              <strong className="text-on-surface-variant uppercase font-display text-[10px] mr-1">
                Meta:
              </strong>
              <strong className="text-primary">
                {liveMetabolicPreview.targetCaloriesKcal} kcal/dia
              </strong>
            </span>
            <span>
              <strong className="text-on-surface-variant uppercase font-display text-[10px] mr-1">
                Proteína:
              </strong>
              <strong className="text-tertiary-fixed">
                {liveMetabolicPreview.proteinTargetGrams} g/dia
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {[-500, -400, -300, 0, 250].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCalorieAdjustmentKcal(preset)}
                className={`px-2 py-1 rounded-lg font-display text-[11px] font-bold transition-colors ${
                  calorieAdjustmentKcal === preset
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {preset > 0 ? `+${preset}` : preset === 0 ? 'Manter' : preset}
              </button>
            ))}
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Training Preferences */}
        <section className="rounded-2xl bg-surface-container-low p-5 flex flex-col gap-4">
          <h2 className="font-display text-lg font-semibold text-on-surface">
            Preferências de Treino
          </h2>

          <div className="flex items-center justify-between gap-3 py-2 border-b border-white/5">
            <div>
              <p className="text-sm font-semibold text-on-surface">Ambiente Padrão</p>
              <p className="text-xs text-on-surface-variant">
                Alterna automaticamente seu roteiro diário
              </p>
            </div>
            <div className="p-1 rounded-xl bg-surface-container-lowest flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWorkoutMode('gym')}
                className={`px-3 py-1.5 rounded-lg font-display text-xs font-semibold transition-colors ${
                  workoutMode === 'gym'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Academia
              </button>
              <button
                type="button"
                onClick={() => setWorkoutMode('home')}
                className={`px-3 py-1.5 rounded-lg font-display text-xs font-semibold transition-colors ${
                  workoutMode === 'home'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Casa
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 py-2 border-b border-white/5">
            <div>
              <p className="text-sm font-semibold text-on-surface">Descanso Automático</p>
              <p className="text-xs text-on-surface-variant">
                Tempo padrão após concluir uma série
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {[60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setRestTimerDefault(sec);
                    showToast(`Descanso padrão definido para ${sec}s.`);
                  }}
                  className={`min-h-[36px] px-3 rounded-lg font-display text-xs font-bold tabular-nums transition-colors ${
                    restTimerDefault === sec
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 py-2">
            <div>
              <p className="text-sm font-semibold text-on-surface">Alertas Sonoros do Timer</p>
              <p className="text-xs text-on-surface-variant">
                Aviso ao finalizar o descanso entre séries
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playWorkoutSound('restDone');
                  showToast('Alerta sonoro de descanso testado.');
                }}
                className="min-h-[38px] px-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-secondary font-display text-xs font-semibold transition-colors"
              >
                Testar
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playWorkoutSound('tick');
                }}
                className={`min-h-[38px] px-4 rounded-xl font-display text-xs font-bold uppercase transition-colors ${
                  soundEnabled
                    ? 'bg-primary/20 text-primary'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                {soundEnabled ? 'Ativado' : 'Silencioso'}
              </button>
            </div>
          </div>
        </section>

        {/* Devices & Data */}
        <section className="rounded-2xl bg-surface-container-low p-5 flex flex-col gap-4">
          <h2 className="font-display text-lg font-semibold text-on-surface">
            Dispositivos & Dados
          </h2>

          <div className="p-4 rounded-xl bg-surface-container flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[22px]">
                  {scaleConnected ? 'bluetooth_connected' : 'bluetooth_disabled'}
                </span>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-on-surface">
                  PulseScale Pro
                </p>
                <p className="text-xs text-on-surface-variant">
                  {scaleConnected ? 'Pareada e pronta para importar' : 'Desconectada'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setScaleConnected(!scaleConnected);
                showToast(
                  !scaleConnected ? 'Balança PulseScale Pro conectada.' : 'Balança desconectada.'
                );
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-surface-container-high hover:bg-surface-bright text-xs font-display font-semibold text-secondary"
            >
              {scaleConnected ? 'Desconectar' : 'Conectar'}
            </button>
          </div>

          {/* Export Reports & Backup */}
          <div className="p-4 rounded-xl bg-surface-container flex flex-col gap-3">
            <div>
              <p className="font-display text-sm font-semibold text-on-surface">
                Relatórios & Exportação de Dados
              </p>
              <p className="text-xs text-on-surface-variant">
                Baixe seu relatório completo para PDF/impressão, planilhas CSV ou backup JSON.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  exportPrintableHtmlReport({
                    userProfile,
                    measurements,
                    workoutHistory,
                    prs,
                    metabolicSummary,
                    weeklyWeightTrend,
                  });
                  showToast('Relatório HTML/PDF baixado!');
                }}
                className="min-h-[42px] px-3 rounded-xl bg-surface-container-high hover:bg-surface-bright text-primary font-display text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[17px]">description</span>
                <span>Relatório HTML</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  exportMeasurementsCsv(measurements);
                  showToast('CSV de avaliações baixado!');
                }}
                className="min-h-[42px] px-3 rounded-xl bg-surface-container-high hover:bg-surface-bright text-secondary font-display text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[17px]">table_view</span>
                <span>CSV Avaliações</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  exportSessionsCsv(workoutHistory);
                  showToast('CSV de treinos baixado!');
                }}
                className="min-h-[42px] px-3 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[17px]">fitness_center</span>
                <span>CSV Treinos</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  exportFullJsonBackup({
                    userProfile,
                    measurements,
                    workoutHistory,
                    dailyLogs,
                    workouts,
                    prs,
                  });
                  showToast('Backup completo em JSON baixado!');
                }}
                className="min-h-[42px] px-3 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[17px]">data_object</span>
                <span>Backup JSON</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold text-on-surface">
                Restaurar Sessão Inicial
              </p>
              <p className="text-xs text-on-surface-variant">
                Limpa medições personalizadas e restaura perfil padrão
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllData}
              className="min-h-[38px] px-3.5 rounded-xl bg-error-container/40 hover:bg-error-container text-error font-display text-xs font-bold uppercase transition-colors shrink-0"
            >
              Resetar
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
