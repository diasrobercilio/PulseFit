import React, { useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { ResilientImage } from '../components/ui/PulseComponents';
import { WorkoutEditorModal } from '../components/workouts/WorkoutEditorModal';
import { WorkoutMode, WorkoutSplit } from '../types';

export const WorkoutsView: React.FC = () => {
  const {
    workouts,
    startWorkout,
    navigateTo,
    workoutMode,
    createWorkoutSplit,
    updateWorkoutSplit,
    duplicateWorkoutSplit,
    deleteWorkoutSplit,
  } = usePulseFit();
  const [filter, setFilter] = useState<'all' | WorkoutMode | 'cardio'>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingSplit, setEditingSplit] = useState<WorkoutSplit | null>(null);

  const filtered = workouts.filter((w) => {
    if (filter === 'all') return true;
    if (filter === 'cardio') return w.category === 'cardio';
    return w.mode === filter;
  });

  const handleOpenCreate = () => {
    setEditingSplit(null);
    setEditorOpen(true);
  };

  const handleOpenEdit = (split: WorkoutSplit) => {
    setEditingSplit(split);
    setEditorOpen(true);
  };

  const handleSaveSplit = (splitData: Omit<WorkoutSplit, 'id'>) => {
    if (editingSplit) {
      updateWorkoutSplit(editingSplit.id, splitData);
    } else {
      createWorkoutSplit(splitData);
    }
    setEditorOpen(false);
    setEditingSplit(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-display text-xs text-secondary uppercase tracking-widest">
            Periodização & Construtor de Fichas
          </span>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-on-surface tracking-tight mt-0.5">
            Minha Divisão de Treinos
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Execute, edite ou crie suas próprias fichas com equivalente 1-para-1 em casa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filter Segmented Control */}
          <div className="p-1 bg-surface-container-low rounded-xl flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
            {[
              { id: 'all' as const, label: 'Todos' },
              { id: 'gym' as const, label: 'Academia' },
              { id: 'home' as const, label: 'Em Casa' },
              { id: 'cardio' as const, label: 'Cardio' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg font-display text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="h-12 px-4 rounded-xl bg-primary text-on-primary hover:bg-primary-fixed font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_-6px_rgba(163,230,53,0.45)] active:scale-95 transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[19px]">add</span>
            <span>Novo Treino</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((split) => {
          const isCurrentMode = split.mode === workoutMode;
          return (
            <article
              key={split.id}
              className="rounded-2xl bg-surface-container overflow-hidden shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full bg-surface-container-lowest overflow-hidden">
                  <ResilientImage
                    src={split.heroImage}
                    alt={split.title}
                    fallbackTitle={split.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/40 to-transparent" />

                  {/* Top-Right Quick Actions (Edit / Duplicate / Delete) */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Editar ${split.code}`}
                      onClick={() => handleOpenEdit(split)}
                      className="w-9 h-9 rounded-lg bg-surface-container/85 backdrop-blur-md hover:bg-surface-container-highest text-on-surface flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Duplicar ${split.code}`}
                      onClick={() => duplicateWorkoutSplit(split.id)}
                      className="w-9 h-9 rounded-lg bg-surface-container/85 backdrop-blur-md hover:bg-surface-container-highest text-secondary flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">content_copy</span>
                    </button>
                    {workouts.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Excluir ${split.code}`}
                        onClick={() => deleteWorkoutSplit(split.id)}
                        className="w-9 h-9 rounded-lg bg-surface-container/85 backdrop-blur-md hover:bg-error-container/80 text-on-surface-variant hover:text-error flex items-center justify-center transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <div>
                      <span className="font-display text-[11px] font-bold uppercase tracking-wider text-primary">
                        {split.focusLabel} · {split.badgeLabel}
                      </span>
                      <h2 className="font-display text-xl font-bold text-on-surface tracking-tight">
                        {split.title}
                      </h2>
                    </div>
                    {isCurrentMode && (
                      <span className="font-display text-[11px] font-bold text-secondary uppercase shrink-0">
                        Modo Ativo
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 md:p-5 flex flex-col gap-4">
                  <p className="text-sm text-on-surface-variant">{split.description}</p>

                  <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-surface-container-low text-center">
                    <div>
                      <span className="block font-display text-[10px] text-on-surface-variant uppercase">
                        Duração
                      </span>
                      <span className="font-display text-base font-bold text-on-surface tabular-nums">
                        {split.durationMin} min
                      </span>
                    </div>
                    <div>
                      <span className="block font-display text-[10px] text-on-surface-variant uppercase">
                        Exercícios
                      </span>
                      <span className="font-display text-base font-bold text-on-surface tabular-nums">
                        {split.exercises.length} itens
                      </span>
                    </div>
                    <div>
                      <span className="block font-display text-[10px] text-on-surface-variant uppercase">
                        RPE Alvo
                      </span>
                      <span className="font-display text-base font-bold text-primary tabular-nums">
                        {split.rpe}
                      </span>
                    </div>
                  </div>

                  {/* Exercise List with 1-to-1 Equivalent Indicator */}
                  <div className="flex flex-col gap-1.5">
                    {split.exercises.map((ex, i) => {
                      const isHomeSplit = split.mode === 'home' || Boolean(ex.usingHomeVariant);
                      const displayName = isHomeSplit ? ex.homeAlternative.name : ex.name;
                      const displaySets = isHomeSplit ? ex.homeAlternative.setsCount : ex.setsCount;
                      const displayReps = isHomeSplit ? ex.homeAlternative.repsRange : ex.repsRange;
                      const pairedLabel = isHomeSplit
                        ? `Equivale a: ${ex.shortName}`
                        : `Casa: ${ex.homeAlternative.shortName}`;

                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() =>
                            navigateTo('como-executar', {
                              exerciseId: ex.id,
                              guideMode: isHomeSplit ? 'home' : 'gym',
                            })
                          }
                          className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container-high flex items-center justify-between gap-2 text-left transition-colors"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="font-display text-xs font-bold text-primary tabular-nums mt-0.5">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm font-medium text-on-surface truncate">
                                {displayName}
                              </span>
                              <span className="text-[11px] text-secondary/90 truncate">
                                {pairedLabel}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs text-on-surface-variant shrink-0 tabular-nums">
                            {displaySets}× {displayReps.replace(' reps', '')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="px-4 md:px-5 pb-4 md:pb-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startWorkout(split.id)}
                  className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary-container hover:bg-primary font-display text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                    play_arrow
                  </span>
                  <span>Executar {split.code}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(split)}
                  className="h-12 px-3.5 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface font-display text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">tune</span>
                  <span className="hidden sm:inline">Editar</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {editorOpen && (
        <WorkoutEditorModal
          initialSplit={editingSplit}
          onClose={() => {
            setEditorOpen(false);
            setEditingSplit(null);
          }}
          onSave={handleSaveSplit}
        />
      )}
    </div>
  );
};
