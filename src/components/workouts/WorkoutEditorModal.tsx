import React, { useState } from 'react';
import { ASSETS } from '../../data/pulseData';
import { ExerciseItem, WorkoutCategory, WorkoutMode, WorkoutSplit } from '../../types';

interface WorkoutEditorModalProps {
  initialSplit?: WorkoutSplit | null;
  onClose: () => void;
  onSave: (splitData: Omit<WorkoutSplit, 'id'>) => void;
}

interface EditableExerciseDraft {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  setsCount: number;
  repsRange: string;
  defaultWeight: number;
  defaultReps: number;
  cadence: string;
  rpe: string;
  homeName: string;
  homeEquipment: string;
  homeEquivalenceNote: string;
  homeRepsRange: string;
  homeLoadLabel: string;
}

function createEmptyExerciseDraft(index: number): EditableExerciseDraft {
  return {
    id: `ex-custom-${Date.now()}-${index}`,
    name: '',
    muscleGroup: 'Corpo Todo / Força',
    equipment: 'Halteres / Máquina',
    setsCount: 3,
    repsRange: '10-12 reps',
    defaultWeight: 20,
    defaultReps: 10,
    cadence: '3-1-1-0',
    rpe: 'RPE 8',
    homeName: '',
    homeEquipment: 'Peso Corporal / Mochila / Elástico',
    homeEquivalenceNote: 'Mesmo padrão motor e estímulo metabólico equivalente em casa.',
    homeRepsRange: '12-15 reps',
    homeLoadLabel: 'Peso Corporal',
  };
}

function exerciseToDraft(ex: ExerciseItem): EditableExerciseDraft {
  const firstSet = ex.sets[0];
  return {
    id: ex.id,
    name: ex.name,
    muscleGroup: ex.muscleGroup,
    equipment: ex.equipment,
    setsCount: ex.setsCount || ex.sets.length || 3,
    repsRange: ex.repsRange,
    defaultWeight: firstSet?.weight ?? 20,
    defaultReps: firstSet?.reps ?? 10,
    cadence: ex.cadence || '3-1-1-0',
    rpe: ex.rpe || 'RPE 8',
    homeName: ex.homeAlternative?.name || `${ex.name} (Em Casa)`,
    homeEquipment: ex.homeAlternative?.equipment || 'Peso Corporal / Elástico',
    homeEquivalenceNote:
      ex.homeAlternative?.equivalenceNote ||
      'Mesmo padrão motor e estímulo metabólico equivalente em casa.',
    homeRepsRange: ex.homeAlternative?.repsRange || ex.repsRange,
    homeLoadLabel: ex.homeAlternative?.currentLoadLabel || 'Peso Corporal',
  };
}

function draftToExercise(draft: EditableExerciseDraft, idx: number, existing?: ExerciseItem): ExerciseItem {
  const cleanName = draft.name.trim() || `Exercício ${idx + 1}`;
  const cleanHomeName = draft.homeName.trim() || `${cleanName} (Em Casa)`;
  const setsCount = Math.max(1, Math.min(8, Number(draft.setsCount) || 3));
  const weight = Math.max(2, Number(draft.defaultWeight) || 10);
  const reps = Math.max(1, Number(draft.defaultReps) || 10);

  const builtSets = Array.from({ length: setsCount }, (_, i) => {
    const prevSet = existing?.sets[i];
    return {
      id: i + 1,
      prevLabel: prevSet?.prevLabel ?? `${weight}kg × ${reps}`,
      weight: prevSet ? weight : weight,
      reps: prevSet ? reps : reps,
      completed: false,
      rpeTarget: draft.rpe || 'RPE 8',
    };
  });

  return {
    id: draft.id,
    order: idx + 1,
    name: cleanName,
    shortName: cleanName.slice(0, 42),
    categoryLabel: existing?.categoryLabel || 'FORÇA PERSONALIZADA',
    muscleGroup: draft.muscleGroup.trim() || 'Corpo Todo',
    equipment: draft.equipment.trim() || 'Halteres',
    description:
      existing?.description ||
      `Execução controlada para ${draft.muscleGroup || 'hipertrofia e gasto calórico'}.`,
    setsCount,
    repsRange: draft.repsRange.trim() || `${reps} reps`,
    currentLoadLabel: `${weight} kg`,
    cadence: draft.cadence.trim() || '3-1-1-0',
    rpe: draft.rpe.trim() || 'RPE 8',
    image: existing?.image || ASSETS.workoutHeroBench,
    biomechanics: existing?.biomechanics || {
      angle: 'Amplitude Completa',
      angleNote: 'Controle excêntrico de 2-3 segundos sem perder postura.',
      scapula: 'Estabilidade Central',
      scapulaNote: 'Core ativado e alinhamento articular constante.',
      cadence: draft.cadence.trim() || '3-1-1-0',
      cadenceNote: 'Cadência controlada para maximizar tensão mecânica.',
    },
    muscles: existing?.muscles || [
      { name: draft.muscleGroup.trim() || 'Grupamento Principal', activation: 92, isPrimary: true },
      { name: 'Estabilizadores / Core', activation: 58 },
    ],
    mistakes: existing?.mistakes || [
      {
        title: 'Perder controle na fase excêntrica',
        fix: 'Desça controlando o movimento por 2-3 segundos mantendo postura neutra.',
      },
    ],
    videoCues: existing?.videoCues || [
      'Posição inicial estável e core contraído',
      'Fase concêntrica firme com controle total',
      'Retorno cadenciado sem perder tensão muscular',
    ],
    sets: builtSets,
    homeAlternative: {
      name: cleanHomeName,
      shortName: cleanHomeName.slice(0, 42),
      equipment: draft.homeEquipment.trim() || 'Peso Corporal / Elástico',
      description:
        existing?.homeAlternative?.description ||
        `Variação em casa equivalente a ${cleanName}.`,
      equivalenceNote:
        draft.homeEquivalenceNote.trim() ||
        'Mesmo estímulo biomecânico e intensidade equivalente sem aparelhos de academia.',
      setsCount,
      repsRange: draft.homeRepsRange.trim() || draft.repsRange.trim() || `${reps} reps`,
      currentLoadLabel: draft.homeLoadLabel.trim() || 'Peso Corporal',
      cadence: draft.cadence.trim() || '3-1-1-0',
      rpe: draft.rpe.trim() || 'RPE 8',
      image: existing?.homeAlternative?.image || ASSETS.homePushup,
      biomechanics: existing?.homeAlternative?.biomechanics || {
        angle: 'Amplitude Completa',
        angleNote: 'Ajuste a alavanca corporal para manter o esforço próximo à falha técnica.',
        scapula: 'Estabilidade Central',
        scapulaNote: 'Core firme durante toda a execução.',
        cadence: draft.cadence.trim() || '3-1-1-0',
        cadenceNote: 'Pausa isométrica de 1s no pico de contração.',
      },
      mistakes: existing?.homeAlternative?.mistakes || [
        {
          title: 'Acelerar demais as repetições',
          fix: 'Use cadência lenta ou mochila com peso para manter a mesma intensidade da academia.',
        },
      ],
      videoCues: existing?.homeAlternative?.videoCues || [
        'Ajuste a alavanca ou sobrecarga com mochila/elástico',
        'Mantenha amplitude máxima e respiração ritmada',
      ],
    },
    usingHomeVariant: existing?.usingHomeVariant ?? false,
  };
}

export const WorkoutEditorModal: React.FC<WorkoutEditorModalProps> = ({
  initialSplit,
  onClose,
  onSave,
}) => {
  const isEditing = Boolean(initialSplit);
  const [code, setCode] = useState(initialSplit?.code ?? 'Treino D');
  const [title, setTitle] = useState(initialSplit?.title ?? '');
  const [mode, setMode] = useState<WorkoutMode>(initialSplit?.mode ?? 'gym');
  const [category, setCategory] = useState<WorkoutCategory>(initialSplit?.category ?? 'forca');
  const [focusLabel, setFocusLabel] = useState(initialSplit?.focusLabel ?? 'Personalizado');
  const [description, setDescription] = useState(
    initialSplit?.description ??
      'Protocolo personalizado focado em progressão de carga e gasto calórico eficiente.'
  );
  const [rpe, setRpe] = useState(initialSplit?.rpe ?? 'RPE 8');
  const [durationMin, setDurationMin] = useState(initialSplit?.durationMin ?? 45);
  const [calories, setCalories] = useState(initialSplit?.calories ?? 380);

  const [exercises, setExercises] = useState<EditableExerciseDraft[]>(() =>
    initialSplit?.exercises?.length
      ? initialSplit.exercises.map(exerciseToDraft)
      : [createEmptyExerciseDraft(0)]
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateExercise = (idx: number, patch: Partial<EditableExerciseDraft>) => {
    setExercises((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addExercise = () => {
    setExercises((prev) => [...prev, createEmptyExerciseDraft(prev.length)]);
  };

  const removeExercise = (idx: number) => {
    if (exercises.length <= 1) return;
    setExercises((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveExercise = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= exercises.length) return;
    setExercises((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanCode = code.trim();
    if (!cleanTitle || !cleanCode) {
      setErrorMsg('Preencha o código e o nome da ficha de treino.');
      return;
    }
    const validExercises = exercises.filter((ex) => ex.name.trim().length > 0);
    if (validExercises.length === 0) {
      setErrorMsg('Adicione pelo menos 1 exercício com nome.');
      return;
    }

    const existingById = new Map((initialSplit?.exercises ?? []).map((ex) => [ex.id, ex]));
    const builtExercises = validExercises.map((draft, i) =>
      draftToExercise(draft, i, existingById.get(draft.id))
    );

    const heroImage =
      initialSplit?.heroImage ||
      (mode === 'home' ? ASSETS.homePushup : ASSETS.workoutHeroBench);

    onSave({
      code: cleanCode,
      mode,
      category,
      title: cleanTitle,
      shortTitle: `${cleanCode}: ${cleanTitle}`.slice(0, 80),
      description: description.trim(),
      focusLabel: focusLabel.trim() || (category === 'cardio' ? 'Cardio' : 'Força'),
      badgeLabel: mode === 'home' ? 'Em Casa' : 'Academia',
      rpe: rpe.trim() || 'RPE 8',
      durationMin: Math.max(5, Math.min(300, Number(durationMin) || 45)),
      calories: Math.max(10, Math.min(3000, Number(calories) || 350)),
      periodizationLabel: initialSplit?.periodizationLabel || 'Ficha Personalizada',
      heroImage,
      exercises: builtExercises,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Editar ficha de treino' : 'Criar novo treino'}
    >
      <div className="w-full max-w-3xl max-h-[92vh] bg-surface-container rounded-t-2xl md:rounded-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <span className="font-display text-[11px] font-bold uppercase tracking-wider text-primary">
              Construtor de Treinos PulseFit
            </span>
            <h2 className="font-display text-lg md:text-xl font-bold text-on-surface">
              {isEditing ? `Editar ${initialSplit?.code}` : 'Criar Nova Ficha de Treino'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar editor"
            className="w-10 h-10 rounded-full bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container/40 border border-error/40 text-xs text-error font-medium">
              {errorMsg}
            </div>
          )}

          {/* Split Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Código da Ficha
              </span>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: Treino D"
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Nome do Treino
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Full Body Metabólico"
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Ambiente
              </span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as WorkoutMode)}
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="gym">Academia</option>
                <option value="home">Em Casa</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Categoria
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkoutCategory)}
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="forca">Força / Hipertrofia</option>
                <option value="cardio">Cardio / Emagrecimento</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Foco Principal
              </span>
              <input
                type="text"
                value={focusLabel}
                onChange={(e) => setFocusLabel(e.target.value)}
                placeholder="Ex: Upper / Core"
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Duração (min)
              </span>
              <input
                type="number"
                min={5}
                max={300}
                value={durationMin}
                onChange={(e) => setDurationMin(parseInt(e.target.value, 10) || 30)}
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Gasto Est. (kcal)
              </span>
              <input
                type="number"
                min={10}
                max={3000}
                value={calories}
                onChange={(e) => setCalories(parseInt(e.target.value, 10) || 300)}
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                RPE Alvo
              </span>
              <input
                type="text"
                value={rpe}
                onChange={(e) => setRpe(e.target.value)}
                placeholder="Ex: RPE 8"
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
              <span className="font-display text-[11px] font-bold uppercase text-on-surface-variant">
                Descrição / Estratégia
              </span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-11 px-3 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          {/* Exercises Builder */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-on-surface">
                  Exercícios da Ficha ({exercises.length})
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Configure a versão de academia e seu equivalente 1-para-1 em casa.
                </p>
              </div>
              <button
                type="button"
                onClick={addExercise}
                className="h-10 px-3.5 rounded-xl bg-surface-container-high hover:bg-surface-bright text-primary font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Adicionar</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {exercises.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-2xl bg-surface-container-low border border-white/5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold text-primary uppercase">
                      Exercício 0{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveExercise(idx, -1)}
                        aria-label="Mover para cima"
                        className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high disabled:opacity-30 flex items-center justify-center text-on-surface-variant"
                      >
                        <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                      </button>
                      <button
                        type="button"
                        disabled={idx === exercises.length - 1}
                        onClick={() => moveExercise(idx, 1)}
                        aria-label="Mover para baixo"
                        className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high disabled:opacity-30 flex items-center justify-center text-on-surface-variant"
                      >
                        <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                      </button>
                      {exercises.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeExercise(idx)}
                          aria-label="Remover exercício"
                          className="w-8 h-8 rounded-lg bg-surface-container hover:bg-error-container/50 text-on-surface-variant hover:text-error flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Gym Version */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <label className="flex flex-col gap-1 sm:col-span-2">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Nome (Academia)
                      </span>
                      <input
                        type="text"
                        value={ex.name}
                        onChange={(e) => updateExercise(idx, { name: e.target.value })}
                        placeholder="Ex: Agachamento Búlgaro com Halteres"
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Grupo Muscular
                      </span>
                      <input
                        type="text"
                        value={ex.muscleGroup}
                        onChange={(e) => updateExercise(idx, { muscleGroup: e.target.value })}
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Equipamento
                      </span>
                      <input
                        type="text"
                        value={ex.equipment}
                        onChange={(e) => updateExercise(idx, { equipment: e.target.value })}
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Séries
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={ex.setsCount}
                        onChange={(e) =>
                          updateExercise(idx, { setsCount: parseInt(e.target.value, 10) || 3 })
                        }
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Faixa de Reps
                      </span>
                      <input
                        type="text"
                        value={ex.repsRange}
                        onChange={(e) => updateExercise(idx, { repsRange: e.target.value })}
                        placeholder="10-12 reps"
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Carga Padrão (kg)
                      </span>
                      <input
                        type="number"
                        min={2}
                        max={400}
                        value={ex.defaultWeight}
                        onChange={(e) =>
                          updateExercise(idx, { defaultWeight: parseFloat(e.target.value) || 10 })
                        }
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Cadência
                      </span>
                      <input
                        type="text"
                        value={ex.cadence}
                        onChange={(e) => updateExercise(idx, { cadence: e.target.value })}
                        placeholder="3-1-1-0"
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </label>
                  </div>

                  {/* 1-to-1 Home Equivalent */}
                  <div className="pt-2 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <label className="flex flex-col gap-1 sm:col-span-2">
                      <span className="font-display text-[10px] font-bold uppercase text-secondary">
                        Equivalente 1-para-1 em Casa
                      </span>
                      <input
                        type="text"
                        value={ex.homeName}
                        onChange={(e) => updateExercise(idx, { homeName: e.target.value })}
                        placeholder="Ex: Búlgaro no Sofá com Mochila"
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-secondary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-display text-[10px] font-bold uppercase text-secondary">
                        Equipamento (Casa)
                      </span>
                      <input
                        type="text"
                        value={ex.homeEquipment}
                        onChange={(e) => updateExercise(idx, { homeEquipment: e.target.value })}
                        className="h-10 px-3 rounded-xl bg-surface-container text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-secondary"
                      />
                    </label>

                    <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
                      <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                        Nota de Equivalência de Intensidade
                      </span>
                      <input
                        type="text"
                        value={ex.homeEquivalenceNote}
                        onChange={(e) =>
                          updateExercise(idx, { homeEquivalenceNote: e.target.value })
                        }
                        className="h-10 px-3 rounded-xl bg-surface-container text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-secondary"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface font-display text-xs font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-primary text-on-primary hover:bg-primary-fixed font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              <span>{isEditing ? 'Salvar Alterações' : 'Criar Treino'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
