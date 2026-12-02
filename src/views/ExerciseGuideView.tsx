import React, { useEffect, useMemo, useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { GOAL_PROTOCOLS } from '../data/pulseData';
import { ResilientImage } from '../components/ui/PulseComponents';
import { GoalProtocolId, WorkoutMode } from '../types';

export const ExerciseGuideView: React.FC = () => {
  const {
    workouts,
    selectedExerciseId,
    selectedGuideMode,
    selectedProtocolByExercise,
    selectExerciseProtocol,
    addExerciseToTodayWorkout,
    showToast,
  } = usePulseFit();

  const exercise = useMemo(() => {
    for (const w of workouts) {
      const found = w.exercises.find((e) => e.id === selectedExerciseId);
      if (found) return found;
    }
    return workouts[0].exercises[0];
  }, [workouts, selectedExerciseId]);

  const [variant, setVariant] = useState<WorkoutMode>(selectedGuideMode);
  const [bookmarked, setBookmarked] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  useEffect(() => {
    setVariant(selectedGuideMode);
  }, [selectedGuideMode, selectedExerciseId]);

  const selectedProtocol: GoalProtocolId =
    selectedProtocolByExercise[exercise.id] ?? 'hypertrophy';

  const isHome = variant === 'home';
  const alt = exercise.homeAlternative;

  const displayName = isHome ? alt.name : exercise.name;
  const displayDesc = isHome ? alt.description : exercise.description;
  const displayEquipment = isHome ? alt.equipment : exercise.equipment;
  const displayImage = isHome ? alt.image : exercise.image;
  const displayRpe = isHome ? alt.rpe : exercise.rpe;
  const displayBiomechanics = isHome ? alt.biomechanics : exercise.biomechanics;
  const displayMistakes = isHome ? alt.mistakes : exercise.mistakes;
  const displayVideoCues = isHome ? alt.videoCues : exercise.videoCues;

  return (
    <div className="flex flex-col gap-5">
      {/* Segmented Mode Selector: Academia vs Casa */}
      <div className="bg-surface-container-low p-1 rounded-xl flex items-center shadow-sm max-w-xl">
        <button
          type="button"
          onClick={() => setVariant('gym')}
          className={`flex-1 min-h-[44px] py-2 px-3 rounded-lg flex items-center justify-center gap-2 font-display text-xs font-semibold uppercase tracking-wider transition-all duration-200 whitespace-nowrap ${
            !isHome
              ? 'bg-primary-container text-on-primary-container shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">fitness_center</span>
          <span>ACADEMIA</span>
        </button>
        <button
          type="button"
          onClick={() => setVariant('home')}
          className={`flex-1 min-h-[44px] py-2 px-3 rounded-lg flex items-center justify-center gap-2 font-display text-xs font-semibold uppercase tracking-wider transition-all duration-200 whitespace-nowrap ${
            isHome
              ? 'bg-primary-container text-on-primary-container shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">home</span>
          <span>EM CASA (EQUIVALENTE)</span>
        </button>
      </div>

      {/* Responsive 2-column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (7 cols): Hero Kinetic Visual + Biomechanics + Mistakes */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Hero Kinetic Motion Visual Card */}
          <section className="relative bg-surface-container rounded-2xl overflow-hidden shadow-md flex flex-col">
            <div className="relative w-full h-56 md:h-72 bg-surface-container-highest overflow-hidden">
              <ResilientImage
                src={displayImage}
                alt={displayName}
                fallbackTitle={displayName}
                className="w-full h-full object-cover transition-opacity duration-200"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/30 to-transparent" />

              {/* Top Controls */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="bg-surface-container-highest/90 backdrop-blur-md text-primary font-display text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 uppercase">
                  <span className="material-symbols-outlined text-[14px]">
                    {isHome ? 'home' : 'tune'}
                  </span>
                  <span>{displayEquipment}</span>
                </span>
                <button
                  type="button"
                  aria-label="Salvar exercício nos favoritos"
                  onClick={() => {
                    setBookmarked((b) => !b);
                    showToast(
                      !bookmarked
                        ? `${displayName} salvo nos favoritos.`
                        : `${displayName} removido dos favoritos.`
                    );
                  }}
                  className={`w-10 h-10 rounded-full bg-surface-container-highest/85 backdrop-blur-md flex items-center justify-center transition-colors ${
                    bookmarked ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      bookmarked ? 'material-symbols-filled' : ''
                    }`}
                  >
                    {bookmarked ? 'bookmark' : 'bookmark_border'}
                  </span>
                </button>
              </div>

              {/* Biomechanics Indicators */}
              <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 text-[11px] font-display font-semibold bg-surface-container-lowest/85 backdrop-blur-md px-3 py-1.5 rounded-lg">
                <span className="text-secondary">Ângulo {displayBiomechanics.angle}</span>
                <span aria-hidden="true" className="text-outline">
                  ·
                </span>
                <span className="text-tertiary-container flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">check_circle</span>
                  Escápulas {displayBiomechanics.scapula}
                </span>
              </div>
            </div>

            {/* Title & Description */}
            <div className="p-4 md:p-5 flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-display text-[11px] font-bold text-primary uppercase tracking-wider">
                    {exercise.categoryLabel}
                  </span>
                  <h2 className="font-display text-xl md:text-2xl font-bold text-on-surface tracking-tight mt-0.5">
                    {displayName}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 bg-surface-container-high px-2.5 py-1.5 rounded-lg shrink-0">
                  <span className="material-symbols-outlined material-symbols-filled text-primary text-[16px]">
                    speed
                  </span>
                  <span className="font-display text-xs font-bold text-on-surface tabular-nums">
                    {displayRpe}
                  </span>
                </div>
              </div>
              <p className="text-sm text-on-surface-variant leading-relaxed">{displayDesc}</p>

              {/* 1-to-1 Equivalence Comparison Callout */}
              <div className="mt-1 p-3.5 rounded-xl bg-surface-container-high flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                    compare_arrows
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-display text-xs font-bold text-on-surface">
                      {isHome
                        ? `Equivalente de mesma intensidade: ${exercise.name}`
                        : `Equivalente em casa: ${alt.name}`}
                    </span>
                    <span className="text-xs text-on-surface-variant leading-relaxed">
                      {alt.equivalenceNote}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVariant(isHome ? 'gym' : 'home')}
                  className="shrink-0 min-h-[36px] px-2.5 rounded-lg bg-surface-container-highest text-primary font-display text-[11px] font-bold uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors"
                >
                  {isHome ? 'Ver Academia' : 'Ver Casa'}
                </button>
              </div>
            </div>
          </section>

          {/* Biomechanics Checkpoints (3-column Bento Grid) */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-xs font-bold text-on-surface uppercase tracking-wider">
                Biomecânica & Postura
              </span>
              <span className="font-display text-xs text-secondary flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">shield</span>
                Guia Seguro
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-surface-container p-3.5 rounded-2xl flex flex-col gap-1 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[18px]">straighten</span>
                </div>
                <span className="font-display text-[10px] uppercase text-on-surface-variant mt-1">
                  Ângulo
                </span>
                <span className="font-display text-lg font-bold text-on-surface tabular-nums">
                  {displayBiomechanics.angle}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {displayBiomechanics.angleNote}
                </span>
              </div>

              <div className="bg-surface-container p-3.5 rounded-2xl flex flex-col gap-1 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[18px]">compress</span>
                </div>
                <span className="font-display text-[10px] uppercase text-on-surface-variant mt-1">
                  Escápulas
                </span>
                <span className="font-display text-lg font-bold text-on-surface">
                  {displayBiomechanics.scapula}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {displayBiomechanics.scapulaNote}
                </span>
              </div>

              <div className="bg-surface-container p-3.5 rounded-2xl flex flex-col gap-1 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-tertiary">
                  <span className="material-symbols-outlined text-[18px]">timer</span>
                </div>
                <span className="font-display text-[10px] uppercase text-on-surface-variant mt-1">
                  Cadência
                </span>
                <span className="font-display text-lg font-bold text-on-surface tabular-nums">
                  {displayBiomechanics.cadence}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {displayBiomechanics.cadenceNote}
                </span>
              </div>
            </div>
          </section>

          {/* Common Mistakes & Safety Watch */}
          <section className="bg-surface-container rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-error text-[20px]">warning</span>
              <span className="font-display text-xs font-bold text-on-surface uppercase tracking-wide">
                Erros Comuns a Evitar
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {displayMistakes.map((m) => (
                <div
                  key={m.title}
                  className="flex items-start gap-2.5 bg-surface-container-low p-3 rounded-xl"
                >
                  <span className="material-symbols-outlined text-error text-[18px] mt-0.5 shrink-0">
                    cancel
                  </span>
                  <div className="flex flex-col">
                    <span className="font-display text-xs font-bold text-on-surface">
                      {m.title}
                    </span>
                    <span className="text-xs text-on-surface-variant mt-0.5">{m.fix}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Muscle Activation + Goal Presets + Desktop CTA */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Muscle Activation Breakdown */}
          <section className="bg-surface-container rounded-2xl p-4 md:p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-bold text-on-surface uppercase tracking-wider">
                Músculos Recrutados
              </span>
              <span className="font-display text-[10px] text-primary font-bold uppercase tracking-wider">
                {isHome ? 'Mesmo Estímulo' : 'Ativação Máxima'}
              </span>
            </div>

            {exercise.muscles.map((muscle) => (
              <div key={muscle.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-display font-semibold">
                  <span className="text-on-surface flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        muscle.isPrimary ? 'bg-primary-container' : 'bg-secondary-container'
                      }`}
                    />
                    {muscle.name}
                  </span>
                  <span
                    className={`tabular-nums font-bold ${
                      muscle.isPrimary ? 'text-primary' : 'text-secondary'
                    }`}
                  >
                    {muscle.activation}%
                  </span>
                </div>
                <div className="w-full bg-surface-container-lowest h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      muscle.isPrimary ? 'bg-primary-container' : 'bg-secondary-container'
                    }`}
                    style={{ width: `${muscle.activation}%` }}
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Smart Goal Presets */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-xs font-bold text-on-surface uppercase tracking-wider">
                Protocolo por Meta
              </span>
              <span className="font-display text-xs text-on-surface-variant">
                Selecione seu foco
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {(Object.keys(GOAL_PROTOCOLS) as GoalProtocolId[]).map((protoId) => {
                const proto = GOAL_PROTOCOLS[protoId];
                const isSelected = selectedProtocol === protoId;
                return (
                  <button
                    key={proto.id}
                    type="button"
                    onClick={() => selectExerciseProtocol(exercise.id, proto.id)}
                    className={`w-full p-4 rounded-2xl flex items-center justify-between text-left transition-all ${
                      isSelected
                        ? 'bg-surface-container-high ring-1 ring-primary/60 shadow-md'
                        : 'bg-surface-container hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-primary-container/20 text-primary'
                            : 'bg-surface-container-highest text-secondary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[22px]">
                          {proto.icon}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-base font-semibold text-on-surface">
                            {proto.title}
                          </span>
                          {proto.recommended && (
                            <span className="font-display text-[10px] font-bold text-primary uppercase">
                              · Recomendado
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-on-surface-variant truncate">
                          {proto.subtitle}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 ml-2">
                      <span
                        className={`font-display text-xl font-bold tracking-tight tabular-nums ${
                          isSelected ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {proto.setsReps}
                      </span>
                      <span className="block font-display text-[10px] text-on-surface-variant uppercase">
                        Séries × Reps
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Desktop Action Group */}
          <div className="hidden lg:flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => addExerciseToTodayWorkout(exercise.id, selectedProtocol)}
              className="flex-1 h-13 px-4 rounded-xl bg-primary text-on-primary font-display text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(163,230,53,0.35)] active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                add_circle
              </span>
              <span>Adicionar ao Treino</span>
            </button>
            <button
              type="button"
              aria-label="Ver Demonstração em Vídeo"
              onClick={() => setVideoModalOpen(true)}
              className="w-13 h-13 rounded-xl bg-surface-container-high text-secondary flex items-center justify-center hover:bg-surface-bright active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined material-symbols-filled text-[24px]">
                play_circle
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Persistent Bottom Action Group */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 px-4 py-3 pb-safe bg-surface-container-low/95 backdrop-blur-xl border-t border-white/5 z-40 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => addExerciseToTodayWorkout(exercise.id, selectedProtocol)}
          className="flex-1 h-13 px-4 rounded-xl bg-primary text-on-primary font-display text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(163,230,53,0.35)] active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined material-symbols-filled text-[22px]">
            add_circle
          </span>
          <span>Adicionar ao Treino</span>
        </button>
        <button
          type="button"
          aria-label="Ver Demonstração em Vídeo"
          onClick={() => setVideoModalOpen(true)}
          className="w-13 h-13 rounded-xl bg-surface-container-high text-secondary flex items-center justify-center hover:bg-surface-bright active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined material-symbols-filled text-[24px]">
            play_circle
          </span>
        </button>
      </div>

      {/* Execution Cue / Video Demonstration Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-surface-container-high overflow-hidden shadow-2xl">
            <div className="relative h-56 bg-surface-container-lowest">
              <ResilientImage src={displayImage} alt={displayName} fallbackTitle={displayName} />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-high via-transparent to-transparent" />
              <button
                type="button"
                aria-label="Fechar demonstração"
                onClick={() => setVideoModalOpen(false)}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-surface-container-lowest/80 text-on-surface flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
              <div className="absolute bottom-3 left-4">
                <span className="font-display text-[11px] font-bold uppercase tracking-wider text-secondary">
                  {isHome ? 'Sequência Biomecânica (Em Casa)' : 'Sequência Biomecânica (Academia)'}
                </span>
                <h3 className="font-display text-lg font-bold text-on-surface">{displayName}</h3>
              </div>
            </div>
            <div className="p-5 flex flex-col gap-3">
              {displayVideoCues.map((cue, idx) => (
                <div
                  key={cue}
                  className="flex items-start gap-3 p-3 rounded-xl bg-surface-container"
                >
                  <span className="w-6 h-6 rounded-full bg-primary/20 text-primary font-display text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-on-surface">{cue}</p>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="w-full h-11 mt-1 rounded-xl bg-primary text-on-primary font-display text-sm font-bold uppercase tracking-wider"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
