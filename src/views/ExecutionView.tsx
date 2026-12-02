import React, { useMemo, useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { ResilientImage } from '../components/ui/PulseComponents';
import { WorkoutSessionLog } from '../types';
import { playWorkoutSound, useScreenWakeLock } from '../utils/workoutFeedback';

export const ExecutionView: React.FC = () => {
  const {
    activeWorkout,
    activeExercise,
    activeExerciseIndex,
    setActiveExerciseIndex,
    adjustActiveSetValue,
    completeActiveSet,
    finishWorkoutSession,
    swapExerciseToHomeAlt,
    navigateTo,
    sessionSeconds,
    sessionRunning,
    toggleSessionRunning,
    restSeconds,
    restTotalSeconds,
    addRestSeconds,
    skipRest,
    soundEnabled,
    setSoundEnabled,
    showToast,
  } = usePulseFit();

  const [showPauseModal, setShowPauseModal] = useState(false);
  const [completedSummary, setCompletedSummary] = useState<WorkoutSessionLog | null>(null);
  const [keepScreenAwake, setKeepScreenAwake] = useState(true);

  const wakeLock = useScreenWakeLock(sessionRunning && keepScreenAwake);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Determine the active set (first incomplete set, or last set if all completed)
  const activeSet =
    activeExercise.sets.find((s) => !s.completed) ??
    activeExercise.sets[activeExercise.sets.length - 1];

  const { completedSetsCount, totalSetsCount } = useMemo(() => {
    let done = 0;
    let total = 0;
    activeWorkout.exercises.forEach((ex) => {
      ex.sets.forEach((s) => {
        total += 1;
        if (s.completed) done += 1;
      });
    });
    return { completedSetsCount: done, totalSetsCount: total };
  }, [activeWorkout.exercises]);

  const completedExercisesCount = useMemo(() => {
    return activeWorkout.exercises.filter((ex) => ex.sets.every((s) => s.completed)).length;
  }, [activeWorkout.exercises]);

  const progressPct = Math.round((completedSetsCount / Math.max(1, totalSetsCount)) * 100);
  const clampedProgress = Math.min(100, Math.max(0, progressPct));

  const accumulatedVolumeKg = useMemo(() => {
    return activeWorkout.exercises.reduce((total, ex) => {
      return (
        total +
        ex.sets
          .filter((s) => s.completed)
          .reduce((acc, s) => acc + s.weight * s.reps, 0)
      );
    }, 0);
  }, [activeWorkout.exercises]);

  const perimeter = 440;
  const restProgress = Math.max(0, Math.min(1, restSeconds / Math.max(1, restTotalSeconds)));
  const restOffset = perimeter * (1 - restProgress);

  const allSetsDone = activeExercise.sets.every((s) => s.completed);
  const allWorkoutDone = totalSetsCount > 0 && completedSetsCount === totalSetsCount;

  const handleFinishWorkout = () => {
    const log = finishWorkoutSession();
    if (log) {
      setShowPauseModal(false);
      setCompletedSummary(log);
    }
  };

  const handlePrimaryAction = () => {
    if (allWorkoutDone) {
      handleFinishWorkout();
      return;
    }
    if (allSetsDone) {
      const nextIncompleteIdx = activeWorkout.exercises.findIndex((ex) =>
        ex.sets.some((s) => !s.completed)
      );
      if (nextIncompleteIdx >= 0) {
        setActiveExerciseIndex(nextIncompleteIdx);
        return;
      }
      handleFinishWorkout();
      return;
    }
    completeActiveSet(activeExercise.id, activeSet.id);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Session Meta Bar */}
      <section className="rounded-2xl bg-surface-container-low p-4 shadow-sm flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex w-2.5 h-2.5 rounded-full ${
                sessionRunning ? 'bg-primary animate-pulse' : 'bg-outline'
              }`}
            />
            <span className="font-display text-xs font-bold text-primary uppercase tracking-wider">
              {sessionRunning ? 'Sessão Ativa' : 'Sessão Pausada'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {wakeLock.supported && (
              <button
                type="button"
                aria-label={keepScreenAwake ? 'Desativar tela sempre ativa' : 'Manter tela ativa'}
                title={
                  keepScreenAwake
                    ? wakeLock.isLocked
                      ? 'Tela ativa durante o treino'
                      : 'Modo tela ativa habilitado'
                    : 'Tela pode apagar automaticamente'
                }
                onClick={() => {
                  const next = !keepScreenAwake;
                  setKeepScreenAwake(next);
                  showToast(
                    next
                      ? 'Tela mantida ativa durante o treino.'
                      : 'Bloqueio de tela restaurado ao padrão.'
                  );
                }}
                className={`h-8 px-2 rounded-lg flex items-center gap-1 text-[11px] font-display font-semibold transition-colors ${
                  keepScreenAwake
                    ? 'bg-primary/15 text-primary'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">
                  {keepScreenAwake ? 'visibility' : 'visibility_off'}
                </span>
                <span className="hidden sm:inline">Tela Ativa</span>
              </button>
            )}

            <button
              type="button"
              aria-label={soundEnabled ? 'Silenciar alertas do timer' : 'Ativar alertas do timer'}
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playWorkoutSound('tick');
                showToast(next ? 'Alertas sonoros ativados.' : 'Alertas sonoros silenciados.');
              }}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                soundEnabled
                  ? 'bg-surface-container text-secondary hover:bg-surface-container-high'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleSessionRunning}
              className="flex items-center gap-1.5 bg-surface-container px-3 py-1 rounded-lg hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] text-secondary">timer</span>
              <span className="font-display text-sm font-bold text-on-surface tabular-nums">
                {formatTimer(sessionSeconds)}
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-on-surface tracking-tight">
              {activeWorkout.shortTitle}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
              {completedExercisesCount} de {activeWorkout.exercises.length} exercícios concluídos (
              {clampedProgress}%)
            </p>
          </div>
          <span className="font-display text-xs font-bold text-secondary-fixed tabular-nums shrink-0">
            Ex. {activeExerciseIndex + 1}/{activeWorkout.exercises.length}
          </span>
        </div>

        {/* Workout Progress Bar */}
        <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all duration-300"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>

        {/* Exercise Switcher Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {activeWorkout.exercises.map((ex, i) => {
            const done = ex.sets.every((s) => s.completed);
            const current = i === activeExerciseIndex;
            const chipName = ex.usingHomeVariant ? ex.homeAlternative.shortName : ex.shortName;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setActiveExerciseIndex(i)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg font-display text-xs font-semibold whitespace-nowrap transition-colors shrink-0 flex items-center gap-1.5 ${
                  current
                    ? 'bg-primary text-on-primary'
                    : done
                    ? 'bg-primary/15 text-primary'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="tabular-nums">{i + 1}.</span>
                <span className="max-w-[130px] truncate">{chipName}</span>
                {done && <span className="material-symbols-outlined text-[14px]">check</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* Responsive 2-Column Body for Active Exercise + Rest Timer */}
      {(() => {
        const isHome = Boolean(activeExercise.usingHomeVariant);
        const currentName = isHome ? activeExercise.homeAlternative.name : activeExercise.name;
        const currentEquipment = isHome
          ? activeExercise.homeAlternative.equipment
          : activeExercise.equipment;
        const currentImage = isHome ? activeExercise.homeAlternative.image : activeExercise.image;
        const currentCadence = isHome
          ? activeExercise.homeAlternative.cadence
          : activeExercise.cadence;
        const altLabel = isHome
          ? `Na academia? Voltar para ${activeExercise.shortName}`
          : `Em casa? Trocar por ${activeExercise.homeAlternative.name}`;

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Active Exercise Card (7 cols) */}
            <section className="lg:col-span-7 bg-surface-container-low rounded-2xl overflow-hidden shadow-md">
              {/* Media Header */}
              <div className="relative h-48 md:h-56 w-full bg-surface-container overflow-hidden">
                <ResilientImage
                  src={currentImage}
                  alt={currentName}
                  fallbackTitle={currentName}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-surface-container-low/45 to-transparent" />

                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 text-[11px] font-display font-bold uppercase tracking-wider bg-surface-container-lowest/80 backdrop-blur-md px-3 py-1 rounded-lg">
                  <span className="text-primary">{activeExercise.muscleGroup}</span>
                  <span aria-hidden="true" className="text-outline">
                    ·
                  </span>
                  <span className="text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-secondary">
                      {isHome ? 'home' : 'fitness_center'}
                    </span>
                    {currentEquipment}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-display uppercase tracking-wider text-on-surface-variant">
                      <span>{isHome ? 'Equivalente Casa' : 'Exercício Principal'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-secondary font-semibold">
                        Cadência {currentCadence}
                      </span>
                    </div>
                    <h3 className="font-display text-xl md:text-2xl font-bold text-on-surface tracking-tight mt-0.5">
                      {currentName}
                    </h3>
                  </div>

                  <button
                    type="button"
                    aria-label="Instruções de execução"
                    onClick={() =>
                      navigateTo('como-executar', {
                        exerciseId: activeExercise.id,
                        guideMode: isHome ? 'home' : 'gym',
                      })
                    }
                    className="bg-surface-container-high/90 hover:bg-surface-bright text-on-surface w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md transition-colors shadow-sm shrink-0"
                  >
                    <span className="material-symbols-outlined text-[20px]">videocam</span>
                  </button>
                </div>
              </div>

              {/* Quick Alternative Toggle */}
              <div className="px-4 py-2.5 bg-surface-container flex items-center justify-between gap-2 text-on-surface-variant">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-[18px] text-secondary shrink-0">
                    {isHome ? 'fitness_center' : 'home'}
                  </span>
                  <span className="text-xs truncate">{altLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => swapExerciseToHomeAlt(activeExercise.id)}
                  className="font-display text-xs text-secondary hover:text-secondary-fixed uppercase tracking-wider font-bold shrink-0 min-h-[36px] px-2"
                >
                  Alternar
                </button>
              </div>
              {isHome && (
                <div className="px-4 py-2 bg-primary/10 text-xs text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] shrink-0">bolt</span>
                  <span>{activeExercise.homeAlternative.equivalenceNote}</span>
                </div>
              )}

          {/* Sets & Reps Table */}
          <div className="p-4 flex flex-col gap-2.5">
            <div className="grid grid-cols-12 gap-1 px-2 py-1 text-on-surface-variant font-display text-[10px] font-bold uppercase tracking-wider">
              <span className="col-span-2 text-center">Série</span>
              <span className="col-span-3 text-center">Anterior</span>
              <span className="col-span-3 text-center">Carga (kg)</span>
              <span className="col-span-2 text-center">Reps</span>
              <span className="col-span-2 text-right">Status</span>
            </div>

            {activeExercise.sets.map((setItem) => {
              const isActiveSet = !allSetsDone && setItem.id === activeSet.id;

              if (isActiveSet) {
                return (
                  <div
                    key={setItem.id}
                    className="relative bg-surface-container-high rounded-2xl p-3 shadow-xl overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                    <div className="relative flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-display text-[10px] font-bold uppercase">
                          Série {setItem.id}
                        </span>
                        <span className="font-display text-[11px] font-bold text-primary uppercase tracking-wide">
                          Em Execução
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-on-surface-variant font-display text-[11px] tabular-nums">
                        <span>Alvo:</span>
                        <span className="text-on-surface font-semibold">
                          {setItem.reps} reps @ {setItem.rpeTarget}
                        </span>
                      </div>
                    </div>

                    {/* Sweaty-Hand Friendly Steppers */}
                    <div className="relative grid grid-cols-2 gap-2.5">
                      {/* Weight Controller */}
                      <div className="bg-surface-container-lowest p-2.5 rounded-xl flex flex-col items-center">
                        <span className="font-display text-[10px] text-on-surface-variant mb-1 uppercase tracking-wider">
                          Carga (kg)
                        </span>
                        <div className="flex items-center justify-between w-full">
                          <button
                            type="button"
                            aria-label="Diminuir carga"
                            onClick={() =>
                              adjustActiveSetValue(activeExercise.id, setItem.id, 'weight', -2)
                            }
                            className="w-11 h-11 rounded-lg bg-surface-container-high active:bg-surface-bright text-on-surface flex items-center justify-center select-none"
                          >
                            <span className="material-symbols-outlined text-[22px]">remove</span>
                          </button>
                          <div className="flex items-baseline tabular-nums">
                            <span className="font-display text-2xl font-bold text-on-surface">
                              {setItem.weight}
                            </span>
                            <span className="font-display text-[11px] text-on-surface-variant ml-0.5">
                              kg
                            </span>
                          </div>
                          <button
                            type="button"
                            aria-label="Aumentar carga"
                            onClick={() =>
                              adjustActiveSetValue(activeExercise.id, setItem.id, 'weight', 2)
                            }
                            className="w-11 h-11 rounded-lg bg-surface-container-high active:bg-surface-bright text-primary flex items-center justify-center select-none"
                          >
                            <span className="material-symbols-outlined text-[22px]">add</span>
                          </button>
                        </div>
                      </div>

                      {/* Reps Controller */}
                      <div className="bg-surface-container-lowest p-2.5 rounded-xl flex flex-col items-center">
                        <span className="font-display text-[10px] text-on-surface-variant mb-1 uppercase tracking-wider">
                          Repetições
                        </span>
                        <div className="flex items-center justify-between w-full">
                          <button
                            type="button"
                            aria-label="Diminuir repetições"
                            onClick={() =>
                              adjustActiveSetValue(activeExercise.id, setItem.id, 'reps', -1)
                            }
                            className="w-11 h-11 rounded-lg bg-surface-container-high active:bg-surface-bright text-on-surface flex items-center justify-center select-none"
                          >
                            <span className="material-symbols-outlined text-[22px]">remove</span>
                          </button>
                          <span className="font-display text-2xl font-bold text-on-surface tabular-nums">
                            {setItem.reps}
                          </span>
                          <button
                            type="button"
                            aria-label="Aumentar repetições"
                            onClick={() =>
                              adjustActiveSetValue(activeExercise.id, setItem.id, 'reps', 1)
                            }
                            className="w-11 h-11 rounded-lg bg-surface-container-high active:bg-surface-bright text-primary flex items-center justify-center select-none"
                          >
                            <span className="material-symbols-outlined text-[22px]">add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={setItem.id}
                  className={`grid grid-cols-12 gap-1 items-center bg-surface-container px-2 py-2.5 rounded-xl tabular-nums ${
                    setItem.completed ? 'opacity-85' : 'opacity-65'
                  }`}
                >
                  <span className="col-span-2 text-center font-display text-xs font-semibold text-on-surface-variant">
                    {setItem.id}
                  </span>
                  <span className="col-span-3 text-center text-xs text-on-surface-variant">
                    {setItem.prevLabel}
                  </span>
                  <span className="col-span-3 text-center font-display text-xs font-semibold text-on-surface">
                    {setItem.weight} kg
                  </span>
                  <span className="col-span-2 text-center font-display text-xs font-semibold text-on-surface">
                    {setItem.reps}
                  </span>
                  <div className="col-span-2 flex justify-end">
                    {setItem.completed ? (
                      <div className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[20px]">check</span>
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-surface-container-highest text-on-surface-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">
                          radio_button_unchecked
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column (5 cols): Rest Timer + Performance Insight */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Rest Timer Widget */}
          <section className="bg-surface-container-low rounded-2xl p-4 md:p-5 flex flex-col items-center justify-center shadow-md">
            <div className="flex items-center justify-between w-full mb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  snooze
                </span>
                <span className="font-display text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                  Descanso Entre Séries
                </span>
              </div>
              <span className="font-display text-xs text-secondary font-bold tabular-nums">
                Auto {restTotalSeconds}s
              </span>
            </div>

            <div className="relative w-44 h-44 flex items-center justify-center my-2">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                <circle
                  className="text-surface-container-highest"
                  cx="80"
                  cy="80"
                  fill="transparent"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                />
                <circle
                  className="text-secondary transition-all duration-700"
                  cx="80"
                  cy="80"
                  fill="transparent"
                  r="70"
                  stroke="currentColor"
                  strokeDasharray={perimeter}
                  strokeDashoffset={restOffset}
                  strokeLinecap="round"
                  strokeWidth="8"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-4xl text-secondary font-bold tracking-tighter tabular-nums">
                  {formatTimer(restSeconds)}
                </span>
                <span className="font-display text-[10px] text-on-surface-variant uppercase tracking-wider mt-0.5">
                  Segundos Restantes
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full mt-2">
              <button
                type="button"
                onClick={() => addRestSeconds(30)}
                className="flex-1 h-12 bg-surface-container hover:bg-surface-container-high active:bg-surface-bright text-on-surface rounded-xl font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  add_circle
                </span>
                <span>+30s</span>
              </button>
              <button
                type="button"
                onClick={skipRest}
                className="flex-1 h-12 bg-surface-container hover:bg-surface-container-high active:bg-surface-bright text-secondary-fixed rounded-xl font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">skip_next</span>
                <span>Pular Descanso</span>
              </button>
            </div>
          </section>

          {/* Live Performance Insight */}
          <section className="bg-surface-container p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[28px]">electric_bolt</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs text-primary uppercase font-bold tracking-wider">
                  Volume Real da Sessão
                </span>
                <span className="font-display text-[11px] text-on-surface-variant tabular-nums">
                  {completedSetsCount}/{totalSetsCount} séries
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mt-1">
                Carga acumulada:{' '}
                <strong className="text-on-surface tabular-nums">
                  {accumulatedVolumeKg.toLocaleString('pt-BR')} kg
                </strong>{' '}
                registrados até agora.
              </p>
            </div>
          </section>

          {/* Desktop Action Deck */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Pausar ou finalizar treino"
              onClick={() => setShowPauseModal(true)}
              className="w-14 h-14 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high flex items-center justify-center shrink-0 transition-colors"
            >
              <span className="material-symbols-outlined text-[26px]">
                {sessionRunning ? 'pause' : 'play_arrow'}
              </span>
            </button>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="flex-1 h-14 bg-primary text-on-primary hover:bg-primary-fixed active:scale-[0.98] rounded-xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(163,230,53,0.35)] transition-all"
            >
              <span className="material-symbols-outlined text-[26px]">check_circle</span>
              <span>
                {allWorkoutDone
                  ? 'FINALIZAR & SALVAR TREINO'
                  : allSetsDone
                  ? 'PRÓXIMO EXERCÍCIO'
                  : `CONCLUIR SÉRIE ${activeSet.id}`}
              </span>
            </button>
          </div>
        </div>
      </div>
        );
      })()}

      {/* Mobile Ergonomic Bottom Action Deck */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 px-4 py-3 pb-safe bg-surface-container-low/95 backdrop-blur-xl border-t border-white/5 z-40 shadow-2xl flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Pausar treino ou finalizar sessão"
          onClick={() => setShowPauseModal(true)}
          className="w-14 h-13 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high flex items-center justify-center shrink-0 transition-colors"
        >
          <span className="material-symbols-outlined text-[26px]">
            {sessionRunning ? 'pause' : 'play_arrow'}
          </span>
        </button>
        <button
          type="button"
          onClick={handlePrimaryAction}
          className="flex-1 h-13 bg-primary text-on-primary hover:bg-primary-fixed active:scale-[0.98] rounded-xl font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          <span className="material-symbols-outlined text-[24px]">check_circle</span>
          <span>
            {allWorkoutDone
              ? 'FINALIZAR TREINO'
              : allSetsDone
              ? 'PRÓXIMO EXERCÍCIO'
              : `CONCLUIR SÉRIE ${activeSet.id}`}
          </span>
        </button>
      </div>

      {/* Pause / Finish Session Modal */}
      {showPauseModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface-container-high p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-on-surface">
                Resumo da Sessão
              </h3>
              <button
                type="button"
                onClick={() => setShowPauseModal(false)}
                className="w-10 h-10 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-surface-container">
                <span className="text-[11px] text-on-surface-variant block">Tempo</span>
                <span className="font-display text-lg font-bold text-secondary tabular-nums">
                  {formatTimer(sessionSeconds)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container">
                <span className="text-[11px] text-on-surface-variant block">Volume</span>
                <span className="font-display text-lg font-bold text-primary tabular-nums">
                  {accumulatedVolumeKg.toLocaleString('pt-BR')} kg
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container">
                <span className="text-[11px] text-on-surface-variant block">Séries</span>
                <span className="font-display text-lg font-bold text-on-surface tabular-nums">
                  {completedSetsCount}/{totalSetsCount}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={completedSetsCount === 0}
                onClick={handleFinishWorkout}
                className="w-full h-12 rounded-xl bg-primary text-on-primary disabled:opacity-40 font-display text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">task_alt</span>
                <span>Finalizar e Salvar Sessão</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleSessionRunning();
                  setShowPauseModal(false);
                }}
                className="w-full h-11 rounded-xl bg-surface-container text-secondary hover:bg-surface-container-highest font-display text-sm font-semibold"
              >
                {sessionRunning ? 'Pausar Cronômetro' : 'Retomar Cronômetro'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPauseModal(false);
                  navigateTo('inicio');
                }}
                className="w-full h-11 rounded-xl bg-surface-container-low text-on-surface-variant hover:text-on-surface font-display text-sm font-semibold"
              >
                Voltar ao Início sem Encerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completed Workout Celebration & PR Summary Modal */}
      {completedSummary && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface-container-high p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[28px]">emoji_events</span>
              </div>
              <div>
                <span className="font-display text-[11px] font-bold uppercase tracking-wider text-primary">
                  Sessão Registrada no Histórico
                </span>
                <h3 className="font-display text-xl font-bold text-on-surface">
                  {completedSummary.workoutCode} Concluído!
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-surface-container text-center">
                <span className="text-[11px] text-on-surface-variant block">Duração</span>
                <span className="font-display text-lg font-bold text-secondary tabular-nums">
                  {completedSummary.durationMinutes} min
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container text-center">
                <span className="text-[11px] text-on-surface-variant block">Volume</span>
                <span className="font-display text-lg font-bold text-primary tabular-nums">
                  {completedSummary.totalVolumeKg.toLocaleString('pt-BR')} kg
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container text-center">
                <span className="text-[11px] text-on-surface-variant block">Séries</span>
                <span className="font-display text-lg font-bold text-on-surface tabular-nums">
                  {completedSummary.completedSets}/{completedSummary.totalSets}
                </span>
              </div>
            </div>

            {completedSummary.newPrs.length > 0 && (
              <div className="p-3.5 rounded-xl bg-primary/10 flex flex-col gap-1">
                <span className="font-display text-xs font-bold text-primary uppercase tracking-wider">
                  Novos Recordes Pessoais (PR)
                </span>
                {completedSummary.newPrs.map((prText) => (
                  <span key={prText} className="text-sm font-semibold text-on-surface">
                    · {prText}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs text-on-surface-variant">
              Sua sequência semanal, minutos ativos e coluna &ldquo;Anterior&rdquo; das próximas
              séries já foram atualizados automaticamente.
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setCompletedSummary(null);
                  navigateTo('progresso');
                }}
                className="w-full h-12 rounded-xl bg-primary text-on-primary font-display text-sm font-bold uppercase tracking-wider"
              >
                Ver Evolução & Histórico
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompletedSummary(null);
                  navigateTo('inicio');
                }}
                className="w-full h-11 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-highest font-display text-sm font-semibold"
              >
                Voltar ao Início
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
