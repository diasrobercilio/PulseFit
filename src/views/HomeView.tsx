import React, { useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { ResilientImage } from '../components/ui/PulseComponents';

export const HomeView: React.FC = () => {
  const {
    userProfile,
    workoutMode,
    setWorkoutMode,
    todayWorkout,
    startWorkout,
    navigateTo,
    reorderTodayExercise,
    waterLiters,
    addWater,
    resetWater,
    streakDays,
    weeklyActiveDays,
    weeklyActiveMinutes,
    weeklyCompletionRate,
    todayCheckIn,
    updateTodayCheckIn,
    metabolicSummary,
    weeklyWeightTrend,
  } = usePulseFit();

  const [isReordering, setIsReordering] = useState(false);
  const [showCheckInEditor, setShowCheckInEditor] = useState(false);

  const waterGoal = Math.max(0.5, userProfile.dailyWaterGoalLiters);
  const waterPct = Math.min(100, Math.round((waterLiters / waterGoal) * 100));
  const calPct = Math.min(
    100,
    Math.round((todayCheckIn.caloriesConsumed / Math.max(1, metabolicSummary.targetCaloriesKcal)) * 100)
  );
  const protPct = Math.min(
    100,
    Math.round((todayCheckIn.proteinGrams / Math.max(1, metabolicSummary.proteinTargetGrams)) * 100)
  );
  const stepsPct = Math.min(
    100,
    Math.round((todayCheckIn.steps / Math.max(1, userProfile.dailyStepsGoal)) * 100)
  );
  const sleepWhole = Math.floor(todayCheckIn.sleepHours);
  const sleepMins = Math.round((todayCheckIn.sleepHours - sleepWhole) * 60);
  const sleepLabel = `${sleepWhole}h${sleepMins > 0 ? ` ${sleepMins}m` : ''}`;
  const sleepStatus =
    todayCheckIn.sleepHours >= 7
      ? { text: 'Recuperação Ótima', tone: 'text-tertiary-fixed', icon: 'check_circle' }
      : todayCheckIn.sleepHours >= 6
      ? { text: 'Atenção ao Cortisol', tone: 'text-secondary', icon: 'info' }
      : { text: 'Sono Curto · Fome ↑', tone: 'text-error', icon: 'warning' };
  const freqPct = Math.min(
    100,
    Math.round((weeklyActiveDays / Math.max(1, userProfile.weeklyWorkoutGoal)) * 100)
  );
  const minPct = Math.min(
    100,
    Math.round((weeklyActiveMinutes / Math.max(1, userProfile.weeklyMinutesGoal)) * 100)
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting & Streak Banner */}
      <section className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="font-display text-xs text-secondary tracking-widest uppercase">
            Sessão de Hoje
          </span>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-on-surface tracking-tight mt-0.5">
            Fala, {userProfile.firstName}!
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Pronto para superar o treino de hoje?
          </p>
        </div>

        {/* Streak Badge */}
        <div className="flex items-center gap-2.5 bg-surface-container-high px-3.5 py-2.5 rounded-xl shadow-md shrink-0">
          <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined material-symbols-filled text-[20px]">
              bolt
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold text-primary leading-none tabular-nums">
              {streakDays}
            </span>
            <span className="font-display text-[10px] text-on-surface-variant uppercase leading-none mt-1">
              {streakDays === 1 ? 'Dia Seguido' : 'Dias Seguidos'}
            </span>
          </div>
        </div>
      </section>

      {/* Main 2-column Desktop Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Mode Toggle + Today's Featured Workout Card + Weekly Goals */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Mode Selector: Academia vs Casa */}
          <div className="p-1 bg-surface-container-low rounded-xl flex items-center shadow-sm">
            <button
              type="button"
              onClick={() => setWorkoutMode('gym')}
              className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap ${
                workoutMode === 'gym'
                  ? 'bg-surface-container-highest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">fitness_center</span>
              <span className="font-display text-xs font-semibold uppercase tracking-wider">
                Academia
              </span>
            </button>
            <button
              type="button"
              onClick={() => setWorkoutMode('home')}
              className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap ${
                workoutMode === 'home'
                  ? 'bg-surface-container-highest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">home_work</span>
              <span className="font-display text-xs font-semibold uppercase tracking-wider">
                Casa / Halteres
              </span>
            </button>
          </div>

          {/* Featured Workout Card */}
          <section className="relative w-full rounded-2xl overflow-hidden bg-surface-container shadow-xl">
            <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

            <div className="relative p-4 md:p-6 flex flex-col gap-4">
              {/* Top of Card */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-display uppercase tracking-wider">
                    <span className="text-primary font-bold">{todayWorkout.focusLabel}</span>
                    <span aria-hidden="true" className="text-outline">
                      ·
                    </span>
                    <span className="text-secondary font-semibold">{todayWorkout.badgeLabel}</span>
                  </div>
                  <h2 className="font-display text-xl md:text-2xl font-bold text-on-surface tracking-tight text-balance mt-0.5">
                    {todayWorkout.title}
                  </h2>
                  <p className="text-xs md:text-sm text-on-surface-variant">
                    {todayWorkout.description}
                  </p>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className="font-display text-[10px] text-on-surface-variant uppercase tracking-wider">
                    RPE
                  </span>
                  <span className="font-display text-lg font-bold text-primary tabular-nums">
                    {todayWorkout.rpe}
                  </span>
                </div>
              </div>

              {/* Workout Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 py-2.5 px-2 bg-surface-container-low/80 rounded-xl">
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-1 text-secondary mb-0.5">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    <span className="font-display text-[10px] uppercase text-on-surface-variant">
                      Duração
                    </span>
                  </div>
                  <span className="font-display text-lg font-bold text-on-surface tabular-nums">
                    {todayWorkout.durationMin}{' '}
                    <span className="text-xs text-on-surface-variant font-normal">min</span>
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-1 text-primary mb-0.5">
                    <span className="material-symbols-outlined text-[16px]">exercise</span>
                    <span className="font-display text-[10px] uppercase text-on-surface-variant">
                      Exercícios
                    </span>
                  </div>
                  <span className="font-display text-lg font-bold text-on-surface tabular-nums">
                    {todayWorkout.exercises.length}{' '}
                    <span className="text-xs text-on-surface-variant font-normal">itens</span>
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-1 text-error mb-0.5">
                    <span className="material-symbols-outlined text-[16px]">
                      local_fire_department
                    </span>
                    <span className="font-display text-[10px] uppercase text-on-surface-variant">
                      Gasto Médio
                    </span>
                  </div>
                  <span className="font-display text-lg font-bold text-on-surface tabular-nums">
                    ~{todayWorkout.calories}{' '}
                    <span className="text-xs text-on-surface-variant font-normal">kcal</span>
                  </span>
                </div>
              </div>

              {/* Workout Hero Image */}
              <div className="relative w-full h-40 md:h-52 rounded-xl overflow-hidden bg-surface-container-lowest">
                <ResilientImage
                  src={todayWorkout.heroImage}
                  alt={todayWorkout.title}
                  fallbackTitle={todayWorkout.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/30 to-transparent" />
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-surface-container-highest/85 backdrop-blur-md px-3 py-1 rounded-lg">
                  <span className="material-symbols-outlined text-[14px] text-tertiary-fixed">
                    verified
                  </span>
                  <span className="font-display text-[10px] font-bold text-on-surface uppercase tracking-wider">
                    {todayWorkout.periodizationLabel}
                  </span>
                </div>
              </div>

              {/* Primary Start CTA */}
              <button
                type="button"
                onClick={() => startWorkout(todayWorkout.id)}
                className="w-full h-[52px] bg-primary-container text-on-primary-container hover:bg-primary font-display text-base font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(163,230,53,0.35)] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span className="material-symbols-outlined material-symbols-filled text-[24px]">
                  play_arrow
                </span>
                <span>Iniciar Treino</span>
              </button>
            </div>
          </section>

          {/* Weekly Goals Bento Row */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-on-surface">
                Metas da Semana
              </h3>
              <button
                type="button"
                onClick={() => navigateTo('progresso')}
                className="font-display text-xs font-semibold text-secondary hover:text-secondary-fixed transition-colors flex items-center gap-0.5 uppercase whitespace-nowrap min-h-[40px]"
              >
                <span>Ver Gráficos</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 md:gap-3">
              {/* Card 1: Frequency */}
              <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    calendar_today
                  </span>
                  <span className="font-display text-[11px] font-bold text-primary tabular-nums">
                    {freqPct}%
                  </span>
                </div>
                <div className="mt-3">
                  <span className="font-display text-xl font-bold text-on-surface tabular-nums">
                    {weeklyActiveDays}
                    <span className="text-xs text-on-surface-variant font-normal">
                      /{userProfile.weeklyWorkoutGoal}
                    </span>
                  </span>
                  <span className="font-display text-[10px] text-on-surface-variant block uppercase mt-0.5">
                    Dias Ativos
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1.5 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${freqPct}%` }} />
                </div>
              </div>

              {/* Card 2: Active Time */}
              <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    timer
                  </span>
                  <span className="font-display text-[11px] font-bold text-secondary tabular-nums">
                    Meta {userProfile.weeklyMinutesGoal}
                  </span>
                </div>
                <div className="mt-3">
                  <span className="font-display text-xl font-bold text-on-surface tabular-nums">
                    {weeklyActiveMinutes}
                  </span>
                  <span className="font-display text-[10px] text-on-surface-variant block uppercase mt-0.5">
                    Minutos
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1.5 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-secondary h-full rounded-full transition-all" style={{ width: `${minPct}%` }} />
                </div>
              </div>

              {/* Card 3: Consistency */}
              <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-tertiary-fixed text-[20px]">
                    insights
                  </span>
                  <span className="font-display text-[11px] font-bold text-tertiary-fixed tabular-nums">
                    7 dias
                  </span>
                </div>
                <div className="mt-3">
                  <span className="font-display text-xl font-bold text-on-surface tabular-nums">
                    {weeklyCompletionRate}
                    <span className="text-xs text-on-surface-variant font-normal">%</span>
                  </span>
                  <span className="font-display text-[10px] text-on-surface-variant block uppercase mt-0.5">
                    Adesão
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1.5 rounded-full mt-2.5 overflow-hidden">
                  <div
                    className="bg-tertiary-fixed h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, weeklyCompletionRate)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Zero-Friction Optional Daily Weight-Loss Check-in */}
          <section className="rounded-2xl bg-surface-container-low p-4 md:p-5 flex flex-col gap-3.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  local_fire_department
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-on-surface leading-tight">
                    Check-in de Emagrecimento (Hoje)
                  </h3>
                  <p className="text-[11px] text-on-surface-variant tabular-nums">
                    Média móvel 7d: <strong className="text-on-surface">{weeklyWeightTrend.rolling7DayAvgKg.toFixed(1)} kg</strong>
                    {weeklyWeightTrend.weeklyTrendDeltaKg !== null && (
                      <span className="text-primary font-semibold">
                        {' '}
                        ({weeklyWeightTrend.weeklyTrendDeltaKg > 0 ? '+' : ''}
                        {weeklyWeightTrend.weeklyTrendDeltaKg.toFixed(2)} kg)
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCheckInEditor((v) => !v)}
                className="min-h-[36px] px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-secondary font-display text-xs font-bold uppercase tracking-wider transition-colors"
              >
                {showCheckInEditor ? 'Fechar' : 'Editar Dia'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Calories */}
              <div className="p-3 rounded-xl bg-surface-container flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Calorias
                  </span>
                  <span className="font-display text-[10px] font-bold text-primary tabular-nums">
                    {calPct}%
                  </span>
                </div>
                <div className="tabular-nums">
                  <span className="font-display text-base font-bold text-on-surface">
                    {todayCheckIn.caloriesConsumed}
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    /{metabolicSummary.targetCaloriesKcal}
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      todayCheckIn.caloriesConsumed > metabolicSummary.targetCaloriesKcal
                        ? 'bg-error'
                        : 'bg-primary'
                    }`}
                    style={{ width: `${calPct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateTodayCheckIn({ caloriesConsumed: todayCheckIn.caloriesConsumed + 250 })
                  }
                  className="mt-1 min-h-[32px] rounded-lg bg-surface-container-high hover:bg-surface-bright text-primary font-display text-[11px] font-bold transition-colors"
                >
                  +250 kcal
                </button>
              </div>

              {/* Protein */}
              <div className="p-3 rounded-xl bg-surface-container flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Proteína
                  </span>
                  <span className="font-display text-[10px] font-bold text-secondary tabular-nums">
                    {protPct}%
                  </span>
                </div>
                <div className="tabular-nums">
                  <span className="font-display text-base font-bold text-on-surface">
                    {todayCheckIn.proteinGrams}g
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    /{metabolicSummary.proteinTargetGrams}g
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-secondary h-full rounded-full transition-all"
                    style={{ width: `${protPct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateTodayCheckIn({ proteinGrams: todayCheckIn.proteinGrams + 25 })
                  }
                  className="mt-1 min-h-[32px] rounded-lg bg-surface-container-high hover:bg-surface-bright text-secondary font-display text-[11px] font-bold transition-colors"
                >
                  +25g Prot
                </button>
              </div>

              {/* Steps (NEAT) */}
              <div className="p-3 rounded-xl bg-surface-container flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Passos
                  </span>
                  <span className="font-display text-[10px] font-bold text-tertiary-fixed tabular-nums">
                    {stepsPct}%
                  </span>
                </div>
                <div className="tabular-nums">
                  <span className="font-display text-base font-bold text-on-surface">
                    {todayCheckIn.steps.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    /{(userProfile.dailyStepsGoal / 1000).toFixed(1)}k
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-tertiary-fixed h-full rounded-full transition-all"
                    style={{ width: `${stepsPct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => updateTodayCheckIn({ steps: todayCheckIn.steps + 1000 })}
                  className="mt-1 min-h-[32px] rounded-lg bg-surface-container-high hover:bg-surface-bright text-tertiary-fixed font-display text-[11px] font-bold transition-colors"
                >
                  +1.000
                </button>
              </div>
            </div>

            {showCheckInEditor && (
              <div className="pt-3 border-t border-white/5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Peso Hoje (kg)
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Ex: 76.2"
                    value={todayCheckIn.quickWeightKg ?? ''}
                    onChange={(e) =>
                      updateTodayCheckIn({
                        quickWeightKg: e.target.value ? parseFloat(e.target.value) : undefined,
                      })
                    }
                    className="h-10 px-2.5 rounded-lg bg-surface-container text-sm font-display font-bold text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Calorias (kcal)
                  </span>
                  <input
                    type="number"
                    step="50"
                    value={todayCheckIn.caloriesConsumed}
                    onChange={(e) =>
                      updateTodayCheckIn({ caloriesConsumed: parseInt(e.target.value, 10) || 0 })
                    }
                    className="h-10 px-2.5 rounded-lg bg-surface-container text-sm font-display font-bold text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Proteína (g)
                  </span>
                  <input
                    type="number"
                    step="5"
                    value={todayCheckIn.proteinGrams}
                    onChange={(e) =>
                      updateTodayCheckIn({ proteinGrams: parseInt(e.target.value, 10) || 0 })
                    }
                    className="h-10 px-2.5 rounded-lg bg-surface-container text-sm font-display font-bold text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Fome / Saciedade
                  </span>
                  <select
                    value={todayCheckIn.hungerLevel}
                    onChange={(e) =>
                      updateTodayCheckIn({
                        hungerLevel: e.target.value as 'controlada' | 'moderada' | 'alta',
                      })
                    }
                    className="h-10 px-2 rounded-lg bg-surface-container text-xs font-display font-semibold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="controlada">Controlada</option>
                    <option value="moderada">Moderada</option>
                    <option value="alta">Fome Alta</option>
                  </select>
                </label>
              </div>
            )}
          </section>
        </div>

        {/* Right Column (5 cols): Session Roadmap + Hydration & Sleep */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Exercise Roadmap */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Roteiro da Sessão
                </h3>
                <span className="text-xs text-on-surface-variant tabular-nums">
                  · {todayWorkout.exercises.length} Etapas
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsReordering((r) => !r)}
                className={`min-h-[40px] px-2.5 rounded-lg transition-colors flex items-center gap-1 font-display text-xs font-semibold uppercase whitespace-nowrap ${
                  isReordering
                    ? 'bg-primary/20 text-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">swap_vert</span>
                <span>{isReordering ? 'Concluir' : 'Reordenar'}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {todayWorkout.exercises.map((ex, idx) => {
                const isHome = Boolean(ex.usingHomeVariant || workoutMode === 'home');
                const displayName = isHome ? ex.homeAlternative.name : ex.name;
                const displayEquipment = isHome ? ex.homeAlternative.equipment : ex.equipment;
                const displaySets = isHome ? ex.homeAlternative.setsCount : ex.setsCount;
                const displayReps = isHome ? ex.homeAlternative.repsRange : ex.repsRange;
                const displayLoad = isHome
                  ? ex.homeAlternative.currentLoadLabel
                  : ex.currentLoadLabel;
                const displayImg = isHome ? ex.homeAlternative.image : ex.image;
                const counterpartText = isHome
                  ? `Equivale a: ${ex.shortName}`
                  : `Em casa: ${ex.homeAlternative.shortName}`;

                return (
                  <div
                    key={ex.id}
                    className="flex items-center gap-3 p-2.5 bg-surface-container rounded-2xl shadow-sm transition-colors hover:bg-surface-container-high"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo('como-executar', {
                          exerciseId: ex.id,
                          guideMode: isHome ? 'home' : 'gym',
                        })
                      }
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 relative bg-surface-container-lowest">
                        <ResilientImage
                          src={displayImg}
                          alt={displayName}
                          fallbackTitle={displayName}
                        />
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-surface-container-lowest/85 text-primary font-display text-[10px] font-bold tabular-nums">
                          {idx + 1}
                        </span>
                      </div>

                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-display uppercase tracking-wider">
                          <span className="text-secondary font-bold">{ex.muscleGroup}</span>
                          <span aria-hidden="true" className="text-outline">
                            ·
                          </span>
                          <span className="text-on-surface-variant truncate">
                            {displayEquipment}
                          </span>
                        </div>
                        <h4 className="font-display text-base font-semibold text-on-surface truncate mt-0.5">
                          {displayName}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-on-surface-variant tabular-nums">
                          <span className="text-on-surface font-semibold">
                            {displaySets} séries
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{displayReps}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-primary font-semibold truncate">{displayLoad}</span>
                        </div>
                        <span className="text-[11px] text-secondary/90 truncate mt-0.5">
                          {counterpartText}
                        </span>
                      </div>
                    </button>

                    {isReordering ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label="Mover para cima"
                          disabled={idx === 0}
                          onClick={() => reorderTodayExercise(idx, -1)}
                          className="w-9 h-9 rounded-lg bg-surface-container-highest text-on-surface disabled:opacity-30 flex items-center justify-center hover:text-primary"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            arrow_upward
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label="Mover para baixo"
                          disabled={idx === todayWorkout.exercises.length - 1}
                          onClick={() => reorderTodayExercise(idx, 1)}
                          className="w-9 h-9 rounded-lg bg-surface-container-highest text-on-surface disabled:opacity-30 flex items-center justify-center hover:text-primary"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            arrow_downward
                          </span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Ver instruções de ${displayName}`}
                        onClick={() =>
                          navigateTo('como-executar', {
                            exerciseId: ex.id,
                            guideMode: isHome ? 'home' : 'gym',
                          })
                        }
                        className="w-10 h-10 rounded-full bg-surface-container-highest text-on-surface-variant hover:text-primary flex items-center justify-center shrink-0 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Hydration & Recovery Cards */}
          <section className="grid grid-cols-2 gap-3">
            {/* Hydration Card */}
            <div className="bg-surface-container-low p-4 rounded-2xl flex flex-col justify-between gap-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  water_drop
                </span>
                <button
                  type="button"
                  onClick={resetWater}
                  title="Zerar hidratação de hoje"
                  className="font-display text-[10px] text-secondary uppercase tracking-wider hover:underline"
                >
                  Hidratação
                </button>
              </div>
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
                    {waterLiters.toFixed(2).replace(/\.00$/, '.0').replace(/0$/, '')}
                  </span>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    / {waterGoal.toFixed(1)} L
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-secondary h-full rounded-full transition-all duration-200"
                    style={{ width: `${waterPct}%` }}
                  />
                </div>
                <p className="text-xs text-on-surface-variant mt-1.5">
                  Beba 350ml antes do treino
                </p>
              </div>
              <button
                type="button"
                onClick={() => addWater(0.25)}
                className="w-full min-h-[40px] py-2 bg-surface-container-highest hover:bg-secondary-container hover:text-on-secondary-container text-secondary font-display text-xs font-bold uppercase rounded-xl flex items-center justify-center gap-1 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>+250 ml</span>
              </button>
            </div>

            {/* Sleep & Recovery Card (Dynamic Check-in) */}
            <div className="bg-surface-container-low p-4 rounded-2xl flex flex-col justify-between gap-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="material-symbols-outlined text-tertiary text-[22px]">
                  bedtime
                </span>
                <span className="font-display text-[10px] text-tertiary uppercase tracking-wider">
                  Sono & Recuperação
                </span>
              </div>
              <div>
                <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
                  {sleepLabel}
                </span>
                <p className={`text-xs ${sleepStatus.tone} mt-1 flex items-center gap-1`}>
                  <span className="material-symbols-outlined text-[14px]">{sleepStatus.icon}</span>
                  <span className="truncate">{sleepStatus.text}</span>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updateTodayCheckIn({
                      sleepHours: Math.max(0, +(todayCheckIn.sleepHours - 0.5).toFixed(1)),
                    })
                  }
                  className="min-h-[40px] py-2 bg-surface-container-highest hover:bg-surface-bright text-on-surface-variant hover:text-on-surface font-display text-xs font-bold uppercase rounded-xl flex items-center justify-center transition-colors"
                >
                  -30m
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateTodayCheckIn({
                      sleepHours: Math.min(16, +(todayCheckIn.sleepHours + 0.5).toFixed(1)),
                    })
                  }
                  className="min-h-[40px] py-2 bg-surface-container-highest hover:bg-surface-bright text-tertiary font-display text-xs font-bold uppercase rounded-xl flex items-center justify-center transition-colors"
                >
                  +30m
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
