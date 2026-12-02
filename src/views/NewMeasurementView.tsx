import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { ASSETS, formatShortPtDate, toIsoDate } from '../data/pulseData';
import { ResilientImage } from '../components/ui/PulseComponents';
import { ExtraCircumference } from '../types';
import { compressImageFile } from '../utils/mediaUtils';

interface NewMeasurementViewProps {
  registerSaveHandler: (fn: () => void) => void;
}

export const NewMeasurementView: React.FC<NewMeasurementViewProps> = ({
  registerSaveHandler,
}) => {
  const {
    userProfile,
    measurements,
    latestMeasurement,
    editingMeasurementId,
    saveNewMeasurement,
    updateMeasurement,
    showToast,
  } = usePulseFit();

  const editingTarget = useMemo(
    () => (editingMeasurementId ? measurements.find((m) => m.id === editingMeasurementId) : null),
    [editingMeasurementId, measurements]
  );

  const seed = editingTarget ?? latestMeasurement;
  const referenceBaseline = useMemo(() => {
    if (!editingTarget) return latestMeasurement;
    const idx = measurements.findIndex((m) => m.id === editingTarget.id);
    return measurements[idx + 1] ?? editingTarget;
  }, [editingTarget, latestMeasurement, measurements]);

  const [isoDate, setIsoDate] = useState<string>(() =>
    editingTarget ? editingTarget.isoDate : toIsoDate(new Date())
  );

  const [dateLabel, setDateLabel] = useState<string>(() => {
    if (editingTarget) return editingTarget.dateLabel;
    const now = new Date();
    const short = formatShortPtDate(toIsoDate(now));
    return `${short} · ${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
  });

  // Bioimpedance Complete
  const [weightKg, setWeightKg] = useState<number>(seed.weightKg);
  const [bodyFatPct, setBodyFatPct] = useState<number>(seed.bodyFatPct);
  const [leanMassKg, setLeanMassKg] = useState<number>(seed.leanMassKg);
  const [skeletalMusclePct, setSkeletalMusclePct] = useState<number>(seed.skeletalMusclePct);
  const [waterPct, setWaterPct] = useState<number>(seed.waterPct);
  const [visceralFat, setVisceralFat] = useState<number>(seed.visceralFat);
  const [bmrKcal, setBmrKcal] = useState<number>(seed.bmrKcal);
  const [boneMassKg, setBoneMassKg] = useState<number>(seed.boneMassKg);
  const [metabolicAge, setMetabolicAge] = useState<number>(seed.metabolicAge);
  const [proteinPct, setProteinPct] = useState<number>(seed.proteinPct);
  const [subcutaneousFatPct, setSubcutaneousFatPct] = useState<number>(seed.subcutaneousFatPct);

  // All Body Circumferences (cm)
  const [neckCm, setNeckCm] = useState<number>(seed.neckCm);
  const [shouldersCm, setShouldersCm] = useState<number>(seed.shouldersCm);
  const [chestCm, setChestCm] = useState<number>(seed.chestCm);
  const [waistCm, setWaistCm] = useState<number>(seed.waistCm);
  const [abdomenCm, setAbdomenCm] = useState<number>(seed.abdomenCm);
  const [hipsCm, setHipsCm] = useState<number>(seed.hipsCm);
  const [bicepsRightCm, setBicepsRightCm] = useState<number>(seed.bicepsRightCm);
  const [bicepsLeftCm, setBicepsLeftCm] = useState<number>(seed.bicepsLeftCm);
  const [forearmRightCm, setForearmRightCm] = useState<number>(seed.forearmRightCm);
  const [forearmLeftCm, setForearmLeftCm] = useState<number>(seed.forearmLeftCm);
  const [thighRightCm, setThighRightCm] = useState<number>(seed.thighRightCm);
  const [thighLeftCm, setThighLeftCm] = useState<number>(seed.thighLeftCm);
  const [calfRightCm, setCalfRightCm] = useState<number>(seed.calfRightCm);
  const [calfLeftCm, setCalfLeftCm] = useState<number>(seed.calfLeftCm);
  const [extraMeasures, setExtraMeasures] = useState<ExtraCircumference[]>(seed.extraMeasures);

  const [showExtraForm, setShowExtraForm] = useState(false);
  const [newExtraLabel, setNewExtraLabel] = useState('Punho');
  const [newExtraValue, setNewExtraValue] = useState('17.5');

  const [frontPhoto, setFrontPhoto] = useState<string>(seed.photos.front || ASSETS.progressAfter);
  const [sidePhoto, setSidePhoto] = useState<string | undefined>(seed.photos.side);
  const [backPhoto, setBackPhoto] = useState<string | undefined>(seed.photos.back);

  const [notes, setNotes] = useState(editingTarget ? editingTarget.notes : '');
  const [mood, setMood] = useState<'alta' | 'moderada' | 'cansado'>(seed.mood);
  const [scaleStatus, setScaleStatus] = useState<'idle' | 'reading' | 'done'>('idle');

  const frontInputRef = useRef<HTMLInputElement>(null);
  const sideInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  // Sync form if editing target changes
  useEffect(() => {
    setWeightKg(seed.weightKg);
    setBodyFatPct(seed.bodyFatPct);
    setLeanMassKg(seed.leanMassKg);
    setSkeletalMusclePct(seed.skeletalMusclePct);
    setWaterPct(seed.waterPct);
    setVisceralFat(seed.visceralFat);
    setBmrKcal(seed.bmrKcal);
    setBoneMassKg(seed.boneMassKg);
    setMetabolicAge(seed.metabolicAge);
    setProteinPct(seed.proteinPct);
    setSubcutaneousFatPct(seed.subcutaneousFatPct);
    setNeckCm(seed.neckCm);
    setShouldersCm(seed.shouldersCm);
    setChestCm(seed.chestCm);
    setWaistCm(seed.waistCm);
    setAbdomenCm(seed.abdomenCm);
    setHipsCm(seed.hipsCm);
    setBicepsRightCm(seed.bicepsRightCm);
    setBicepsLeftCm(seed.bicepsLeftCm);
    setForearmRightCm(seed.forearmRightCm);
    setForearmLeftCm(seed.forearmLeftCm);
    setThighRightCm(seed.thighRightCm);
    setThighLeftCm(seed.thighLeftCm);
    setCalfRightCm(seed.calfRightCm);
    setCalfLeftCm(seed.calfLeftCm);
    setExtraMeasures(seed.extraMeasures);
    setFrontPhoto(seed.photos.front || ASSETS.progressAfter);
    setSidePhoto(seed.photos.side);
    setBackPhoto(seed.photos.back);
    setNotes(editingTarget ? editingTarget.notes : '');
    setMood(seed.mood);
    if (editingTarget) {
      setIsoDate(editingTarget.isoDate);
      setDateLabel(editingTarget.dateLabel);
    }
  }, [editingTarget, seed]);

  const adjustWeight = (delta: number) => {
    setWeightKg((prev) => +(Math.max(30, Math.min(250, prev + delta))).toFixed(1));
  };

  const handleAutoCalcLeanMass = () => {
    const calculated = +(weightKg * (1 - bodyFatPct / 100)).toFixed(1);
    setLeanMassKg(calculated);
    showToast(`Massa magra recalculada: ${calculated} kg`);
  };

  const handleScaleImport = () => {
    setScaleStatus('reading');
    window.setTimeout(() => {
      setWeightKg(75.6);
      setBodyFatPct(14.1);
      setLeanMassKg(65.5);
      setSkeletalMusclePct(48.8);
      setWaterPct(60.1);
      setVisceralFat(4);
      setBmrKcal(1860);
      setBoneMassKg(3.4);
      setMetabolicAge(24);
      setProteinPct(19.9);
      setSubcutaneousFatPct(11.9);
      setScaleStatus('done');
      showToast('Bioimpedância completa importada da PulseScale Pro.');
      window.setTimeout(() => setScaleStatus('idle'), 2500);
    }, 850);
  };

  const handlePhotoUpload = async (
    slot: 'front' | 'side' | 'back',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, sizeKb } = await compressImageFile(file, {
        maxDimension: 1080,
        quality: 0.78,
      });
      if (slot === 'front') setFrontPhoto(dataUrl);
      if (slot === 'side') setSidePhoto(dataUrl);
      if (slot === 'back') setBackPhoto(dataUrl);
      showToast(`Foto otimizada e adicionada (${sizeKb} KB).`);
    } catch {
      showToast('Não foi possível processar a imagem selecionada.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddExtra = () => {
    const parsed = parseFloat(newExtraValue);
    if (!newExtraLabel.trim() || isNaN(parsed)) return;
    setExtraMeasures((prev) => [
      ...prev,
      {
        id: `extra-${Date.now()}`,
        label: newExtraLabel.trim(),
        valueCm: parsed,
        previousCm: parsed,
      },
    ]);
    setShowExtraForm(false);
    setNewExtraLabel('');
    setNewExtraValue('');
  };

  const handleUpdateExtra = (id: string, field: 'label' | 'valueCm', value: string) => {
    setExtraMeasures((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'label') return { ...item, label: value };
        return { ...item, valueCm: parseFloat(value) || 0 };
      })
    );
  };

  const handleRemoveExtra = (id: string) => {
    setExtraMeasures((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    const cleanIso = isoDate || toIsoDate(new Date());
    const shortDate = formatShortPtDate(cleanIso);
    const timePart = dateLabel.includes('·') ? dateLabel.split('·')[1]?.trim() : '';
    const cleanedDateLabel = timePart ? `${shortDate} · ${timePart}` : `${shortDate} · 08:30`;

    const payload = {
      isoDate: cleanIso,
      dateLabel: cleanedDateLabel,
      shortDate,
      weightKg,
      bodyFatPct,
      leanMassKg,
      skeletalMusclePct,
      waterPct,
      visceralFat,
      bmrKcal,
      boneMassKg,
      metabolicAge,
      proteinPct,
      subcutaneousFatPct,
      neckCm,
      shouldersCm,
      chestCm,
      waistCm,
      abdomenCm,
      hipsCm,
      bicepsRightCm,
      bicepsLeftCm,
      forearmRightCm,
      forearmLeftCm,
      thighRightCm,
      thighLeftCm,
      calfRightCm,
      calfLeftCm,
      extraMeasures,
      photos: {
        front: frontPhoto,
        side: sidePhoto,
        back: backPhoto,
      },
      notes,
      mood,
    };

    if (editingTarget) {
      updateMeasurement(editingTarget.id, payload);
    } else {
      saveNewMeasurement(payload);
    }
  };

  useEffect(() => {
    registerSaveHandler(handleSave);
  });

  const weightDiff = +(weightKg - referenceBaseline.weightKg).toFixed(1);
  const bmi =
    userProfile.heightCm > 0
      ? (weightKg / Math.pow(userProfile.heightCm / 100, 2)).toFixed(1)
      : '—';

  const formatDiff = (curr: number, prev: number) => {
    const d = +(curr - prev).toFixed(1);
    return d > 0 ? `+${d.toFixed(1)}` : d.toFixed(1);
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Top Context & Bluetooth Scale Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 relative overflow-hidden flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-display font-bold text-primary uppercase tracking-wider">
              {editingTarget ? 'Modo de Edição Completo' : 'Check-in Quinzenal'}
            </span>
            <label className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1 rounded-lg">
              <span className="material-symbols-outlined text-[15px] text-secondary">
                event_available
              </span>
              <input
                type="date"
                aria-label="Data da medição"
                value={isoDate}
                onChange={(e) => {
                  const nextIso = e.target.value;
                  setIsoDate(nextIso);
                  if (nextIso) {
                    const timePart = dateLabel.includes('·')
                      ? dateLabel.split('·')[1]?.trim()
                      : '08:30';
                    setDateLabel(`${formatShortPtDate(nextIso)} · ${timePart}`);
                  }
                }}
                className="bg-transparent text-xs text-on-surface focus:outline-none tabular-nums"
              />
            </label>
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-on-surface mt-0.5">
            {editingTarget ? 'Editar Medição & Bioimpedância' : 'Nova Medição Corporal'}
          </h2>
          <p className="text-sm text-on-surface-variant">
            Edite todos os valores de bioimpedância e cada circunferência corporal com precisão.
          </p>
        </div>

        {/* Smart Scale Bluetooth Sync Banner */}
        <div className="lg:col-span-5 rounded-2xl bg-surface-container-high p-4 shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-11 h-11 rounded-xl bg-surface-container-highest flex items-center justify-center text-secondary shrink-0">
                <span className="material-symbols-outlined text-[24px]">bluetooth_connected</span>
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full ring-2 ring-surface-container-high" />
              </div>
              <div className="min-w-0 flex flex-col">
                <span className="font-display text-xs font-bold text-on-surface truncate">
                  Balança Smart Bluetooth
                </span>
                <span className="text-xs text-on-surface-variant truncate">
                  Importação completa · PulseScale Pro
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleScaleImport}
              className={`shrink-0 h-10 px-3.5 rounded-xl font-display text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all ${
                scaleStatus === 'done'
                  ? 'bg-primary/20 text-primary'
                  : 'bg-surface-container-highest text-secondary hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[16px] ${
                  scaleStatus === 'reading' ? 'animate-spin' : ''
                }`}
              >
                {scaleStatus === 'done'
                  ? 'check_circle'
                  : scaleStatus === 'reading'
                  ? 'rotate_right'
                  : 'sync'}
              </span>
              <span>
                {scaleStatus === 'reading'
                  ? 'Lendo...'
                  : scaleStatus === 'done'
                  ? 'Pronto'
                  : 'Importar'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Form Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (6 cols): Complete Bioimpedance + Photos */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[18px]">monitor_weight</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface tracking-tight">
                Bioimpedância Completa
              </h3>
            </div>
            <span className="font-display text-[11px] font-bold text-secondary uppercase tabular-nums">
              IMC {bmi} ({userProfile.heightCm} cm)
            </span>
          </div>

          {/* Hero Card: Body Weight with Direct Input & Steppers */}
          <div className="w-full rounded-2xl bg-surface-container p-4 md:p-5 flex flex-col gap-3.5 shadow-md">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Peso Corporal Total
              </span>
              <div className="flex items-center gap-1 text-primary font-display text-xs font-semibold tabular-nums">
                <span className="material-symbols-outlined text-[15px]">
                  {weightDiff <= 0 ? 'trending_down' : 'trending_up'}
                </span>
                <span>
                  {weightDiff > 0 ? `+${weightDiff}` : weightDiff} kg vs anterior
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 pb-1">
              <button
                type="button"
                aria-label="Diminuir peso"
                onClick={() => adjustWeight(-0.1)}
                className="w-12 h-12 rounded-xl bg-surface-container-high text-on-surface hover:text-primary flex items-center justify-center active:scale-90 transition-all"
              >
                <span className="material-symbols-outlined text-[24px]">remove</span>
              </button>

              <div className="flex flex-col items-center justify-center text-center">
                <div className="flex items-baseline justify-center gap-1 tabular-nums">
                  <input
                    type="number"
                    step="0.1"
                    aria-label="Peso corporal em kg"
                    value={weightKg}
                    onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0)}
                    className="w-28 bg-transparent font-display text-4xl font-bold text-on-surface text-center tracking-tight focus:outline-none focus:text-primary"
                  />
                  <span className="font-display text-lg text-on-surface-variant font-bold">
                    kg
                  </span>
                </div>
                <span className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                  Anterior: {referenceBaseline.weightKg.toFixed(1)} kg · Meta:{' '}
                  {userProfile.targetWeightKg.toFixed(1)} kg
                </span>
              </div>

              <button
                type="button"
                aria-label="Aumentar peso"
                onClick={() => adjustWeight(0.1)}
                className="w-12 h-12 rounded-xl bg-surface-container-high text-on-surface hover:text-primary flex items-center justify-center active:scale-90 transition-all"
              >
                <span className="material-symbols-outlined text-[24px]">add</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-2">
              {[-0.5, -0.1, 0.1, 0.5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => adjustWeight(delta)}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant font-display text-xs font-semibold hover:text-primary active:scale-95 transition-all tabular-nums"
                >
                  {delta > 0 ? `+${delta}` : delta} kg
                </button>
              ))}
            </div>
          </div>

          {/* Primary Bioimpedance Split: Body Fat vs Lean Mass */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-surface-container p-4 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-display text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Gordura Corporal
                </span>
                <span className="material-symbols-outlined text-[18px] text-primary">percent</span>
              </div>
              <div className="my-2">
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={bodyFatPct}
                    onChange={(e) => setBodyFatPct(parseFloat(e.target.value) || 0)}
                    className="w-20 bg-transparent font-display text-2xl font-bold text-on-surface focus:outline-none focus:text-primary tabular-nums"
                  />
                  <span className="font-display text-sm text-on-surface-variant">%</span>
                </div>
                <div className="flex items-center gap-1 text-primary font-display text-[11px] mt-1 tabular-nums">
                  <span>
                    {formatDiff(bodyFatPct, referenceBaseline.bodyFatPct)}% (Meta{' '}
                    {userProfile.targetBodyFatPct}%)
                  </span>
                </div>
              </div>
              <div className="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.max(15, (30 - bodyFatPct) * 4))}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-surface-container p-4 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-display text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Massa Magra
                </span>
                <button
                  type="button"
                  onClick={handleAutoCalcLeanMass}
                  title="Calcular automaticamente a partir do peso e % gordura"
                  className="text-[10px] font-display font-bold text-secondary hover:underline uppercase"
                >
                  Auto
                </button>
              </div>
              <div className="my-2">
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={leanMassKg}
                    onChange={(e) => setLeanMassKg(parseFloat(e.target.value) || 0)}
                    className="w-20 bg-transparent font-display text-2xl font-bold text-on-surface focus:outline-none focus:text-secondary tabular-nums"
                  />
                  <span className="font-display text-sm text-on-surface-variant">kg</span>
                </div>
                <div className="flex items-center gap-1 text-secondary font-display text-[11px] mt-1 tabular-nums">
                  <span>{formatDiff(leanMassKg, referenceBaseline.leanMassKg)} kg vs anterior</span>
                </div>
              </div>
              <div className="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-secondary h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.max(20, (leanMassKg / 85) * 100))}%` }}
                />
              </div>
            </div>
          </div>

          {/* All Advanced Bioimpedance Parameters (Always Accessible & Editable) */}
          <div className="rounded-2xl bg-surface-container-low p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">science</span>
              <span className="font-display text-xs font-bold uppercase tracking-wider text-on-surface">
                Parâmetros Avançados de Bioimpedância
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                {
                  label: 'Músculo Esquelético',
                  unit: '%',
                  step: '0.1',
                  val: skeletalMusclePct,
                  set: setSkeletalMusclePct,
                  hint: 'Ideal: 40–55%',
                },
                {
                  label: 'Água Corporal',
                  unit: '%',
                  step: '0.1',
                  val: waterPct,
                  set: setWaterPct,
                  hint: 'Ideal: 55–65%',
                },
                {
                  label: 'Gordura Visceral',
                  unit: 'Nível',
                  step: '1',
                  val: visceralFat,
                  set: setVisceralFat,
                  hint: 'Saudável: 1–9',
                },
                {
                  label: 'Metabolismo (BMR)',
                  unit: 'kcal',
                  step: '10',
                  val: bmrKcal,
                  set: setBmrKcal,
                  hint: 'Gasto basal/dia',
                },
                {
                  label: 'Massa Óssea',
                  unit: 'kg',
                  step: '0.1',
                  val: boneMassKg,
                  set: setBoneMassKg,
                  hint: 'Ref: 2.5–4.0 kg',
                },
                {
                  label: 'Idade Metabólica',
                  unit: 'anos',
                  step: '1',
                  val: metabolicAge,
                  set: setMetabolicAge,
                  hint: `Real: ${userProfile.age} anos`,
                },
                {
                  label: 'Proteína Corporal',
                  unit: '%',
                  step: '0.1',
                  val: proteinPct,
                  set: setProteinPct,
                  hint: 'Ideal: 16–20%',
                },
                {
                  label: 'Gordura Subcutânea',
                  unit: '%',
                  step: '0.1',
                  val: subcutaneousFatPct,
                  set: setSubcutaneousFatPct,
                  hint: 'Abaixo da pele',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-xl bg-surface-container flex flex-col justify-between focus-within:ring-1 focus-within:ring-primary"
                >
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    {item.label}
                  </span>
                  <div className="flex items-baseline gap-1 mt-1.5">
                    <input
                      type="number"
                      step={item.step}
                      value={item.val}
                      onChange={(e) => item.set(parseFloat(e.target.value) || 0)}
                      className="w-full min-w-0 bg-transparent font-display text-lg font-bold text-on-surface focus:outline-none tabular-nums"
                    />
                    <span className="text-[11px] text-on-surface-variant shrink-0">
                      {item.unit}
                    </span>
                  </div>
                  <span className="text-[11px] text-on-surface-variant/75 mt-1">{item.hint}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Progress Photos */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Fotos de Acompanhamento
                  </h3>
                  <p className="text-xs text-on-surface-variant">Visual frontal, lateral e dorsal</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-on-surface-variant font-display text-[11px] bg-surface-container-lowest px-2.5 py-1 rounded-lg">
                <span className="material-symbols-outlined text-[14px]">lock</span>
                <span>Privado</span>
              </div>
            </div>

            <input
              ref={frontInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoUpload('front', e)}
            />
            <input
              ref={sideInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoUpload('side', e)}
            />
            <input
              ref={backInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoUpload('back', e)}
            />

            <div className="grid grid-cols-3 gap-2.5">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-surface-container shadow-sm group">
                <ResilientImage src={frontPhoto} alt="Foto frontal" fallbackTitle="Frente" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-transparent to-transparent" />
                <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-primary text-on-primary font-display text-[10px] font-bold flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[12px]">check</span>
                  <span>Frente</span>
                </div>
                <button
                  type="button"
                  onClick={() => frontInputRef.current?.click()}
                  className="absolute bottom-2 inset-x-2 h-8 rounded-lg bg-surface-container-highest/85 backdrop-blur-md text-on-surface font-display text-[11px] font-semibold flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">refresh</span>
                  <span>Trocar</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => sideInputRef.current?.click()}
                className="relative aspect-[3/4] rounded-2xl bg-surface-container-low hover:bg-surface-container overflow-hidden flex flex-col items-center justify-center p-2 text-center transition-all active:scale-95"
              >
                {sidePhoto ? (
                  <>
                    <img src={sidePhoto} alt="Foto lateral" className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-primary text-on-primary font-display text-[10px] font-bold">
                      Lateral
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-surface-container-highest text-secondary flex items-center justify-center mb-1.5">
                      <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
                    </div>
                    <span className="font-display text-xs text-on-surface font-semibold">
                      Lateral
                    </span>
                    <span className="text-[11px] text-on-surface-variant mt-0.5">Perfil 90°</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => backInputRef.current?.click()}
                className="relative aspect-[3/4] rounded-2xl bg-surface-container-low hover:bg-surface-container overflow-hidden flex flex-col items-center justify-center p-2 text-center transition-all active:scale-95"
              >
                {backPhoto ? (
                  <>
                    <img src={backPhoto} alt="Foto dorsal" className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-primary text-on-primary font-display text-[10px] font-bold">
                      Costas
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center mb-1.5">
                      <span className="material-symbols-outlined text-[20px]">photo_camera</span>
                    </div>
                    <span className="font-display text-xs text-on-surface font-semibold">
                      Costas
                    </span>
                    <span className="text-[11px] text-on-surface-variant mt-0.5">
                      Dorsal expandida
                    </span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* Right Column (6 cols): Complete Body Circumferences + Notes + Save CTA */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[18px]">straighten</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-on-surface tracking-tight">
                Todas as Circunferências Corporais
              </h3>
            </div>
            <span className="text-xs text-on-surface-variant">Unidade: cm</span>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface-container-low">
            <span className="material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5">
              tips_and_updates
            </span>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Meça pela manhã em jejum, sem pressionar a fita sobre a pele. Todos os campos abaixo
              são editáveis diretamente.
            </p>
          </div>

          {/* Core & Trunk Circumferences */}
          <div className="flex flex-col gap-2.5">
            {[
              { label: 'Pescoço', prev: referenceBaseline.neckCm, val: neckCm, set: setNeckCm },
              {
                label: 'Ombros (Circunferência)',
                prev: referenceBaseline.shouldersCm,
                val: shouldersCm,
                set: setShouldersCm,
              },
              {
                label: 'Tórax / Peitoral',
                prev: referenceBaseline.chestCm,
                val: chestCm,
                set: setChestCm,
              },
              {
                label: 'Cintura (Umbilical)',
                prev: referenceBaseline.waistCm,
                val: waistCm,
                set: setWaistCm,
              },
              {
                label: 'Abdômen Médio',
                prev: referenceBaseline.abdomenCm,
                val: abdomenCm,
                set: setAbdomenCm,
              },
              { label: 'Quadril', prev: referenceBaseline.hipsCm, val: hipsCm, set: setHipsCm },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between p-3 rounded-2xl bg-surface-container"
              >
                <div className="flex flex-col min-w-0 pr-2">
                  <span className="font-display text-sm font-semibold text-on-surface">
                    {row.label}
                  </span>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    Anterior: {row.prev.toFixed(1)} cm
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="relative w-28 h-11 rounded-xl bg-surface-container-lowest flex items-center px-3 focus-within:ring-1 focus-within:ring-primary">
                    <input
                      type="number"
                      step="0.1"
                      value={row.val}
                      onChange={(e) => row.set(parseFloat(e.target.value) || 0)}
                      className="w-full bg-transparent font-display text-base font-bold text-on-surface text-right focus:outline-none tabular-nums"
                    />
                    <span className="ml-1 text-on-surface-variant font-display text-xs">cm</span>
                  </div>
                  <span className="w-10 text-right font-display text-xs font-bold text-primary tabular-nums">
                    {formatDiff(row.val, row.prev)}
                  </span>
                </div>
              </div>
            ))}

            {/* Bilateral Pairs: Biceps, Forearms, Thighs, Calves */}
            {[
              {
                leftLabel: 'Bíceps D (Contraído)',
                leftVal: bicepsRightCm,
                leftSet: setBicepsRightCm,
                leftPrev: referenceBaseline.bicepsRightCm,
                rightLabel: 'Bíceps E (Contraído)',
                rightVal: bicepsLeftCm,
                rightSet: setBicepsLeftCm,
                rightPrev: referenceBaseline.bicepsLeftCm,
              },
              {
                leftLabel: 'Antebraço Direito',
                leftVal: forearmRightCm,
                leftSet: setForearmRightCm,
                leftPrev: referenceBaseline.forearmRightCm,
                rightLabel: 'Antebraço Esquerdo',
                rightVal: forearmLeftCm,
                rightSet: setForearmLeftCm,
                rightPrev: referenceBaseline.forearmLeftCm,
              },
              {
                leftLabel: 'Coxa Direita',
                leftVal: thighRightCm,
                leftSet: setThighRightCm,
                leftPrev: referenceBaseline.thighRightCm,
                rightLabel: 'Coxa Esquerda',
                rightVal: thighLeftCm,
                rightSet: setThighLeftCm,
                rightPrev: referenceBaseline.thighLeftCm,
              },
              {
                leftLabel: 'Panturrilha Direita',
                leftVal: calfRightCm,
                leftSet: setCalfRightCm,
                leftPrev: referenceBaseline.calfRightCm,
                rightLabel: 'Panturrilha Esquerda',
                rightVal: calfLeftCm,
                rightSet: setCalfLeftCm,
                rightPrev: referenceBaseline.calfLeftCm,
              },
            ].map((pair) => (
              <div key={pair.leftLabel} className="grid grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-surface-container flex flex-col gap-1.5">
                  <div className="flex justify-between items-center gap-1">
                    <span className="font-display text-xs text-on-surface font-semibold truncate">
                      {pair.leftLabel}
                    </span>
                    <span className="font-display text-xs text-primary font-bold tabular-nums shrink-0">
                      {formatDiff(pair.leftVal, pair.leftPrev)}
                    </span>
                  </div>
                  <div className="h-11 rounded-xl bg-surface-container-lowest flex items-center px-3 focus-within:ring-1 focus-within:ring-primary">
                    <input
                      type="number"
                      step="0.1"
                      value={pair.leftVal}
                      onChange={(e) => pair.leftSet(parseFloat(e.target.value) || 0)}
                      className="w-full bg-transparent font-display text-base font-bold text-on-surface focus:outline-none tabular-nums"
                    />
                    <span className="text-on-surface-variant font-display text-xs">cm</span>
                  </div>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    Anterior: {pair.leftPrev.toFixed(1)} cm
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-surface-container flex flex-col gap-1.5">
                  <div className="flex justify-between items-center gap-1">
                    <span className="font-display text-xs text-on-surface font-semibold truncate">
                      {pair.rightLabel}
                    </span>
                    <span className="font-display text-xs text-primary font-bold tabular-nums shrink-0">
                      {formatDiff(pair.rightVal, pair.rightPrev)}
                    </span>
                  </div>
                  <div className="h-11 rounded-xl bg-surface-container-lowest flex items-center px-3 focus-within:ring-1 focus-within:ring-primary">
                    <input
                      type="number"
                      step="0.1"
                      value={pair.rightVal}
                      onChange={(e) => pair.rightSet(parseFloat(e.target.value) || 0)}
                      className="w-full bg-transparent font-display text-base font-bold text-on-surface focus:outline-none tabular-nums"
                    />
                    <span className="text-on-surface-variant font-display text-xs">cm</span>
                  </div>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    Anterior: {pair.rightPrev.toFixed(1)} cm
                  </span>
                </div>
              </div>
            ))}

            {/* Custom Extra Measures (Editable & Removable) */}
            {extraMeasures.map((ext) => (
              <div
                key={ext.id}
                className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-surface-container"
              >
                <input
                  type="text"
                  value={ext.label}
                  onChange={(e) => handleUpdateExtra(ext.id, 'label', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent font-display text-sm font-semibold text-on-surface focus:outline-none focus:text-primary"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-24 h-10 rounded-xl bg-surface-container-lowest flex items-center px-2.5 focus-within:ring-1 focus-within:ring-primary">
                    <input
                      type="number"
                      step="0.1"
                      value={ext.valueCm}
                      onChange={(e) => handleUpdateExtra(ext.id, 'valueCm', e.target.value)}
                      className="w-full bg-transparent font-display text-sm font-bold text-on-surface text-right focus:outline-none tabular-nums"
                    />
                    <span className="ml-1 text-on-surface-variant font-display text-[11px]">
                      cm
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remover ${ext.label}`}
                    onClick={() => handleRemoveExtra(ext.id)}
                    className="w-9 h-9 rounded-lg bg-surface-container-high hover:bg-error-container/50 text-on-surface-variant hover:text-error flex items-center justify-center transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showExtraForm ? (
            <div className="p-3.5 rounded-2xl bg-surface-container-low flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newExtraLabel}
                onChange={(e) => setNewExtraLabel(e.target.value)}
                placeholder="Região (ex: Punho, Tornozelo)"
                className="flex-1 min-w-[140px] h-10 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <input
                type="number"
                step="0.1"
                value={newExtraValue}
                onChange={(e) => setNewExtraValue(e.target.value)}
                placeholder="cm"
                className="w-24 h-10 px-3 rounded-lg bg-surface-container-lowest text-sm text-on-surface text-right focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
              />
              <button
                type="button"
                onClick={handleAddExtra}
                className="h-10 px-3.5 rounded-lg bg-primary text-on-primary font-display text-xs font-bold uppercase"
              >
                Adicionar
              </button>
              <button
                type="button"
                onClick={() => setShowExtraForm(false)}
                className="h-10 px-2.5 rounded-lg text-xs text-on-surface-variant hover:text-on-surface"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowExtraForm(true)}
              className="w-full h-11 rounded-xl bg-surface-container-low hover:bg-surface-container text-secondary font-display text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Adicionar outra medida personalizada</span>
            </button>
          )}

          {/* Notes & Mood */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                edit_note
              </span>
              <label
                htmlFor="measurement-notes"
                className="font-display text-base font-semibold text-on-surface"
              >
                Sensações & Observações
              </label>
            </div>

            <div className="rounded-2xl bg-surface-container p-4">
              <textarea
                id="measurement-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Como você se sentiu no ciclo? (ex: retenção líquida reduzida, aumento de força no supino, sono consistente...)"
                className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/5 mt-2">
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'alta', label: 'Disposição Alta', icon: 'sentiment_very_satisfied' },
                      { id: 'moderada', label: 'Moderada', icon: 'sentiment_satisfied' },
                      { id: 'cansado', label: 'Fadigado', icon: 'bedtime' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMood(m.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-display text-[11px] flex items-center gap-1 transition-colors ${
                        mood === m.id
                          ? 'bg-secondary/20 text-secondary font-bold'
                          : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">{m.icon}</span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
                <span className="font-display text-[11px] text-on-surface-variant">Opcional</span>
              </div>
            </div>
          </div>

          {/* Primary Save CTA */}
          <div className="flex flex-col items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleSave}
              className="w-full h-14 rounded-xl bg-primary text-on-primary font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-primary-fixed active:scale-[0.98] transition-all shadow-[0_0_24px_-4px_rgba(163,230,53,0.4)]"
            >
              <span className="material-symbols-outlined text-[24px]">task_alt</span>
              <span>
                {editingTarget ? 'Salvar Alterações da Medição' : 'Salvar Nova Medição'}
              </span>
            </button>
            <div className="flex items-center justify-center gap-1.5 text-center text-on-surface-variant/80">
              <span className="material-symbols-outlined text-[14px]">shield</span>
              <span className="text-[11px]">
                Seus dados biométricos são salvos localmente no PulseFit Vault.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
