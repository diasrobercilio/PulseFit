import React, { useEffect, useMemo, useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { ASSETS } from '../data/pulseData';
import { ResilientImage } from '../components/ui/PulseComponents';
import { ChartMetricMode, ChartPoint, ProgressPeriod } from '../types';
import {
  exportMeasurementsCsv,
  exportPrintableHtmlReport,
  exportSessionsCsv,
} from '../utils/exportReport';

const PERIOD_DAYS: Record<ProgressPeriod, number | null> = {
  '1m': 35,
  '3m': 95,
  '6m': 185,
  '1a': 370,
  all: null,
};

const METRIC_CONFIG: Record<
  ChartMetricMode,
  {
    title: string;
    subtitle: string;
    seriesAKey: keyof Pick<ChartPoint, 'weight' | 'leanMass' | 'bodyFatPct' | 'waistCm' | 'abdomenCm'>;
    seriesBKey: keyof Pick<ChartPoint, 'weight' | 'leanMass' | 'bodyFatPct' | 'waistCm' | 'abdomenCm'>;
    seriesALabel: string;
    seriesBLabel: string;
    seriesAUnit: string;
    seriesBUnit: string;
  }
> = {
  weight_lean: {
    title: 'Peso × M. Magra',
    subtitle: 'Evolução real registrada nas avaliações corporais',
    seriesAKey: 'weight',
    seriesBKey: 'leanMass',
    seriesALabel: 'Peso',
    seriesBLabel: 'M. Magra',
    seriesAUnit: 'kg',
    seriesBUnit: 'kg',
  },
  weight_fat: {
    title: 'Peso × % Gordura',
    subtitle: 'Tendência real de composição e definição corporal',
    seriesAKey: 'weight',
    seriesBKey: 'bodyFatPct',
    seriesALabel: 'Peso',
    seriesBLabel: 'Gordura',
    seriesAUnit: 'kg',
    seriesBUnit: '%',
  },
  waist_abdomen: {
    title: 'Cintura × Abdômen',
    subtitle: 'Redução de medidas centrais ao longo do ciclo',
    seriesAKey: 'waistCm',
    seriesBKey: 'abdomenCm',
    seriesALabel: 'Cintura',
    seriesBLabel: 'Abdômen',
    seriesAUnit: 'cm',
    seriesBUnit: 'cm',
  },
};

export const ProgressView: React.FC = () => {
  const {
    userProfile,
    measurements,
    latestMeasurement,
    workoutHistory,
    deleteWorkoutSession,
    metabolicSummary,
    weeklyWeightTrend,
    navigateTo,
    prs,
    openNewMeasurement,
    openEditMeasurement,
    deleteMeasurement,
    beforePhoto,
    showToast,
  } = usePulseFit();

  const [period, setPeriod] = useState<ProgressPeriod>('6m');
  const [metricMode, setMetricMode] = useState<ChartMetricMode>('weight_lean');
  const [syncing, setSyncing] = useState(false);
  const [syncLabel, setSyncLabel] = useState('Sincronizado via avaliações reais & PulseScale Pro');

  // Chronologically sorted (oldest -> newest) real measurement records
  const chronologicalMeasurements = useMemo(() => {
    return [...measurements].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  }, [measurements]);

  // Filter real measurements by selected time window
  const periodMeasurements = useMemo(() => {
    const days = PERIOD_DAYS[period];
    if (!days) return chronologicalMeasurements;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    const filtered = chronologicalMeasurements.filter((m) => m.isoDate >= cutoffIso);
    // Keep at least the last 2 records if available so a trend line can still be drawn
    if (filtered.length < 2 && chronologicalMeasurements.length >= 2) {
      return chronologicalMeasurements.slice(-2);
    }
    return filtered.length ? filtered : chronologicalMeasurements;
  }, [chronologicalMeasurements, period]);

  const chartSeries: ChartPoint[] = useMemo(() => {
    return periodMeasurements.map((m) => ({
      id: m.id,
      label: m.shortDate,
      isoDate: m.isoDate,
      weight: m.weightKg,
      leanMass: m.leanMassKg,
      bodyFatPct: m.bodyFatPct,
      waistCm: m.waistCm,
      abdomenCm: m.abdomenCm,
    }));
  }, [periodMeasurements]);

  const [selectedPointIdx, setSelectedPointIdx] = useState<number>(
    Math.max(0, chartSeries.length - 1)
  );

  useEffect(() => {
    setSelectedPointIdx(Math.max(0, chartSeries.length - 1));
  }, [chartSeries.length, period]);

  const periodBaseline = periodMeasurements[0] ?? latestMeasurement;
  const oldestMeasurement = chronologicalMeasurements[0] ?? latestMeasurement;

  const weightDelta = +(latestMeasurement.weightKg - periodBaseline.weightKg).toFixed(1);
  const bfDelta = +(latestMeasurement.bodyFatPct - periodBaseline.bodyFatPct).toFixed(1);
  const leanDelta = +(latestMeasurement.leanMassKg - periodBaseline.leanMassKg).toFixed(1);
  const bmi =
    userProfile.heightCm > 0
      ? (latestMeasurement.weightKg / Math.pow(userProfile.heightCm / 100, 2)).toFixed(1)
      : '—';

  const handleSync = () => {
    setSyncing(true);
    window.setTimeout(() => {
      setSyncing(false);
      setSyncLabel('Sincronizado agora via PulseScale Pro');
      showToast('Leitura da balança PulseScale Pro atualizada.');
    }, 850);
  };

  const metric = METRIC_CONFIG[metricMode];

  const chartCoords = useMemo(() => {
    if (!chartSeries.length) return [];
    const valsA = chartSeries.map((p) => p[metric.seriesAKey]);
    const valsB = chartSeries.map((p) => p[metric.seriesBKey]);
    const minA = Math.min(...valsA) - 0.8;
    const maxA = Math.max(...valsA) + 0.8;
    const minB = Math.min(...valsB) - 0.8;
    const maxB = Math.max(...valsB) + 0.8;

    const count = chartSeries.length;
    return chartSeries.map((pt, idx) => {
      const x = count === 1 ? 170 : Math.round(18 + (idx / (count - 1)) * 304);
      const valA = pt[metric.seriesAKey];
      const valB = pt[metric.seriesBKey];
      const ay = 132 - ((valA - minA) / Math.max(0.1, maxA - minA)) * 100;
      const by = 140 - ((valB - minB) / Math.max(0.1, maxB - minB)) * 68;
      return {
        ...pt,
        valA,
        valB,
        x,
        ay: Math.round(ay),
        by: Math.round(by),
      };
    });
  }, [chartSeries, metric]);

  const pathA = useMemo(() => {
    if (chartCoords.length < 2) return '';
    return chartCoords
      .map((p, i) => (i === 0 ? `M ${p.x} ${p.ay}` : `L ${p.x} ${p.ay}`))
      .join(' ');
  }, [chartCoords]);

  const pathB = useMemo(() => {
    if (chartCoords.length < 2) return '';
    return chartCoords
      .map((p, i) => (i === 0 ? `M ${p.x} ${p.by}` : `L ${p.x} ${p.by}`))
      .join(' ');
  }, [chartCoords]);

  const areaPathA =
    chartCoords.length >= 2
      ? `${pathA} L ${chartCoords[chartCoords.length - 1].x} 152 L ${chartCoords[0].x} 152 Z`
      : '';

  const activePoint =
    chartCoords[Math.min(selectedPointIdx, Math.max(0, chartCoords.length - 1))] ?? chartCoords[0];

  const allCircumferences = [
    { label: 'Pescoço', val: latestMeasurement.neckCm, pct: 60 },
    { label: 'Ombros', val: latestMeasurement.shouldersCm, pct: 85 },
    { label: 'Tórax', val: latestMeasurement.chestCm, pct: 82 },
    { label: 'Cintura', val: latestMeasurement.waistCm, pct: 45, secondary: true },
    { label: 'Abdômen', val: latestMeasurement.abdomenCm, pct: 48, secondary: true },
    { label: 'Quadril', val: latestMeasurement.hipsCm, pct: 70 },
    { label: 'Bíceps D', val: latestMeasurement.bicepsRightCm, pct: 74 },
    { label: 'Bíceps E', val: latestMeasurement.bicepsLeftCm, pct: 74 },
    { label: 'Antebraço D', val: latestMeasurement.forearmRightCm, pct: 66 },
    { label: 'Antebraço E', val: latestMeasurement.forearmLeftCm, pct: 65 },
    { label: 'Coxa D', val: latestMeasurement.thighRightCm, pct: 68 },
    { label: 'Coxa E', val: latestMeasurement.thighLeftCm, pct: 68 },
    { label: 'Panturrilha D', val: latestMeasurement.calfRightCm, pct: 64 },
    { label: 'Panturrilha E', val: latestMeasurement.calfLeftCm, pct: 64 },
    ...latestMeasurement.extraMeasures.map((ext) => ({
      label: ext.label,
      val: ext.valueCm,
      pct: 60,
    })),
  ];

  const newPrCount = prs.filter((p) => p.isNew).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Hero & Period Selector */}
      <section className="relative overflow-hidden rounded-2xl bg-surface-container p-4 md:p-6 shadow-md">
        <div className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-container text-on-primary-container">
                <span className="material-symbols-outlined text-[16px]">bolt</span>
              </span>
              <span className="font-display text-[11px] font-bold text-primary uppercase tracking-wider">
                Objetivo: {userProfile.goal} · IMC {bmi}
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold text-on-surface tracking-tight">
              Evolução Fisiológica
            </h1>
            <p className="text-xs text-on-surface-variant">{syncLabel}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                showToast('Relatório de evolução exportado! Abra o arquivo HTML para imprimir ou salvar em PDF.');
              }}
              className="h-11 px-3.5 rounded-xl bg-surface-container-high hover:bg-surface-bright text-secondary font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">description</span>
              <span>Relatório</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportMeasurementsCsv(measurements);
                showToast('CSV de avaliações e bioimpedância baixado.');
              }}
              className="h-11 px-3.5 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => openEditMeasurement(latestMeasurement.id)}
              className="h-11 px-3.5 rounded-xl bg-surface-container-high hover:bg-surface-bright text-primary font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
              <span>Editar Atual</span>
            </button>
            <button
              type="button"
              aria-label="Atualizar métricas"
              onClick={handleSync}
              className="w-11 h-11 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary hover:bg-surface-bright active:scale-95 transition-all shrink-0"
            >
              <span
                className={`material-symbols-outlined text-[20px] ${syncing ? 'animate-spin' : ''}`}
              >
                sync
              </span>
            </button>
          </div>
        </div>

        {/* Period Selector */}
        <div className="mt-4 pt-1 max-w-lg">
          <div className="grid grid-cols-5 gap-1 bg-surface-container-lowest p-1 rounded-xl">
            {(
              [
                { id: '1m', label: '1 Mês' },
                { id: '3m', label: '3 Meses' },
                { id: '6m', label: '6 Meses' },
                { id: '1a', label: '1 Ano' },
                { id: 'all', label: 'Tudo' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`min-h-[38px] py-1.5 px-1 rounded-lg text-center font-display text-xs transition-all whitespace-nowrap ${
                  period === p.id
                    ? 'bg-primary text-on-primary font-bold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Responsive 2-Column Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): 3 KPIs + Bioimpedance Grid + Dynamic Chart + All Circumferences */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* 3 Compact Bento KPI Cards */}
          <div className="grid grid-cols-3 gap-2.5 md:gap-3">
            <div className="rounded-2xl bg-surface-container-low p-3.5 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-[10px] font-bold text-on-surface-variant uppercase">
                  PESO
                </span>
                <span className="material-symbols-outlined text-[16px] text-primary">scale</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="font-display text-2xl font-bold text-on-surface">
                    {latestMeasurement.weightKg.toFixed(1)}
                  </span>
                  <span className="font-display text-[11px] text-on-surface-variant">kg</span>
                </div>
                <span className="font-display text-[11px] text-primary flex items-center mt-1 tabular-nums">
                  <span className="material-symbols-outlined text-[13px] mr-0.5">
                    {weightDelta <= 0 ? 'trending_down' : 'trending_up'}
                  </span>
                  {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-container-low p-3.5 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-[10px] font-bold text-on-surface-variant uppercase">
                  GORDURA
                </span>
                <span className="material-symbols-outlined text-[16px] text-secondary">
                  pie_chart
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="font-display text-2xl font-bold text-on-surface">
                    {latestMeasurement.bodyFatPct.toFixed(1)}
                  </span>
                  <span className="font-display text-[11px] text-on-surface-variant">%</span>
                </div>
                <span className="font-display text-[11px] text-secondary flex items-center mt-1 tabular-nums">
                  <span className="material-symbols-outlined text-[13px] mr-0.5">
                    {bfDelta <= 0 ? 'arrow_downward' : 'arrow_upward'}
                  </span>
                  {bfDelta > 0 ? `+${bfDelta}` : bfDelta}%
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-container-low p-3.5 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-[10px] font-bold text-on-surface-variant uppercase">
                  M. MAGRA
                </span>
                <span className="material-symbols-outlined text-[16px] text-tertiary-fixed-dim">
                  fitness_center
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="font-display text-2xl font-bold text-on-surface">
                    {latestMeasurement.leanMassKg.toFixed(1)}
                  </span>
                  <span className="font-display text-[11px] text-on-surface-variant">kg</span>
                </div>
                <span className="font-display text-[11px] text-tertiary-fixed-dim flex items-center mt-1 tabular-nums">
                  <span className="material-symbols-outlined text-[13px] mr-0.5">
                    {leanDelta >= 0 ? 'trending_up' : 'trending_down'}
                  </span>
                  {leanDelta >= 0 ? `+${leanDelta}` : leanDelta} kg
                </span>
              </div>
            </div>
          </div>

          {/* Weight-Loss & Metabolic Intelligence Panel */}
          <section className="rounded-2xl bg-surface-container-low p-4 md:p-5 flex flex-col gap-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  local_fire_department
                </span>
                <h2 className="font-display text-base font-semibold text-on-surface">
                  Painel Metabólico & Emagrecimento
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('perfil')}
                className="font-display text-xs font-bold text-secondary hover:underline uppercase shrink-0"
              >
                Ajustar Metas
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-xl bg-surface-container flex flex-col gap-0.5">
                <span className="font-display text-[10px] uppercase text-on-surface-variant">
                  TMB Estimada
                </span>
                <span className="font-display text-base font-bold text-on-surface tabular-nums">
                  {metabolicSummary.tmbKcal} kcal
                </span>
                <span className="text-[10px] text-on-surface-variant">Mifflin-St Jeor</span>
              </div>

              <div className="p-2.5 rounded-xl bg-surface-container flex flex-col gap-0.5">
                <span className="font-display text-[10px] uppercase text-on-surface-variant">
                  GET (Manutenção)
                </span>
                <span className="font-display text-base font-bold text-secondary tabular-nums">
                  {metabolicSummary.getKcal} kcal
                </span>
                <span className="text-[10px] text-on-surface-variant">Gasto diário total</span>
              </div>

              <div className="p-2.5 rounded-xl bg-surface-container flex flex-col gap-0.5">
                <span className="font-display text-[10px] uppercase text-on-surface-variant">
                  Meta Calórica
                </span>
                <span className="font-display text-base font-bold text-primary tabular-nums">
                  {metabolicSummary.targetCaloriesKcal} kcal
                </span>
                <span className="text-[10px] text-on-surface-variant tabular-nums">
                  {metabolicSummary.effectiveAdjustmentKcal > 0 ? '+' : ''}
                  {metabolicSummary.effectiveAdjustmentKcal} kcal/dia
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-surface-container flex flex-col gap-0.5">
                <span className="font-display text-[10px] uppercase text-on-surface-variant">
                  Proteína Alvo
                </span>
                <span className="font-display text-base font-bold text-tertiary-fixed tabular-nums">
                  {metabolicSummary.proteinTargetGrams} g/dia
                </span>
                <span className="text-[10px] text-on-surface-variant tabular-nums">
                  {userProfile.proteinPerKg.toFixed(1)} g/kg · Preserva M.M.
                </span>
              </div>
            </div>

            {/* RCE (Waist-to-Height) + 7-Day Rolling Weight Average */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-surface-container flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Relação Cintura / Altura (RCE)
                  </span>
                  <span
                    className={`font-display text-xs font-bold tabular-nums ${
                      metabolicSummary.rceStatus === 'ideal'
                        ? 'text-primary'
                        : metabolicSummary.rceStatus === 'atencao'
                        ? 'text-secondary'
                        : 'text-error'
                    }`}
                  >
                    {metabolicSummary.waistToHeightRatio.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-on-surface font-medium">{metabolicSummary.rceLabel}</p>
                <p className="text-[11px] text-on-surface-variant tabular-nums">
                  Cintura atual: {latestMeasurement.waistCm.toFixed(1)} cm · Faixa ideal ≤{' '}
                  {metabolicSummary.waistIdealMaxCm.toFixed(1)} cm
                </p>
              </div>

              <div className="p-3 rounded-xl bg-surface-container flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] font-bold uppercase text-on-surface-variant">
                    Média Móvel (7 Dias)
                  </span>
                  <span className="font-display text-xs font-bold text-primary tabular-nums">
                    {weeklyWeightTrend.rolling7DayAvgKg.toFixed(2)} kg
                  </span>
                </div>
                <p className="text-xs text-on-surface leading-snug">
                  {weeklyWeightTrend.diagnosis}
                </p>
                <p className="text-[11px] text-on-surface-variant tabular-nums">
                  Projeção pelo déficit:{' '}
                  {metabolicSummary.projectedWeeklyDeltaKg > 0 ? '+' : ''}
                  {metabolicSummary.projectedWeeklyDeltaKg.toFixed(2)} kg/sem
                </p>
              </div>
            </div>

            <p className="text-[11px] text-on-surface-variant/80">
              Estimativa metabólica inicial — ajuste o déficit no Perfil conforme a tendência real
              da média móvel semanal e da cintura.
              {metabolicSummary.safetyFloorApplied &&
                ' Piso mínimo de segurança calórica aplicado automaticamente.'}
            </p>
          </section>

          {/* Complete Bioimpedance Panel */}
          <section className="rounded-2xl bg-surface-container-low p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  science
                </span>
                <h2 className="font-display text-base font-semibold text-on-surface">
                  Bioimpedância Detalhada
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openEditMeasurement(latestMeasurement.id)}
                className="font-display text-xs font-bold text-primary hover:underline uppercase"
              >
                Editar Bioimpedância
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: 'Músculo Esq.', val: `${latestMeasurement.skeletalMusclePct.toFixed(1)}%` },
                { label: 'Água Corporal', val: `${latestMeasurement.waterPct.toFixed(1)}%` },
                { label: 'Gord. Visceral', val: `Nível ${latestMeasurement.visceralFat}` },
                { label: 'BMR Basal', val: `${latestMeasurement.bmrKcal} kcal` },
                { label: 'Massa Óssea', val: `${latestMeasurement.boneMassKg.toFixed(1)} kg` },
                { label: 'Idade Metab.', val: `${latestMeasurement.metabolicAge} anos` },
                { label: 'Proteína', val: `${latestMeasurement.proteinPct.toFixed(1)}%` },
                { label: 'Subcutânea', val: `${latestMeasurement.subcutaneousFatPct.toFixed(1)}%` },
              ].map((b) => (
                <div
                  key={b.label}
                  className="p-2.5 rounded-xl bg-surface-container flex flex-col gap-0.5"
                >
                  <span className="font-display text-[10px] uppercase text-on-surface-variant">
                    {b.label}
                  </span>
                  <span className="font-display text-sm font-bold text-on-surface tabular-nums">
                    {b.val}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 100% Dynamic Body Composition Chart (Driven directly by real measurements) */}
          <section className="rounded-2xl bg-surface-container p-4 md:p-5 shadow-md flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-col">
                <h2 className="font-display text-lg font-semibold text-on-surface">
                  Composição Corporal ({chartCoords.length}{' '}
                  {chartCoords.length === 1 ? 'medição' : 'medições'})
                </h2>
                <span className="text-xs text-on-surface-variant">{metric.subtitle}</span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                  <span className="font-display text-[11px] text-on-surface-variant">
                    {metric.seriesALabel}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                  <span className="font-display text-[11px] text-on-surface-variant">
                    {metric.seriesBLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Metric Mode Switcher */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(Object.keys(METRIC_CONFIG) as ChartMetricMode[]).map((modeKey) => (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => setMetricMode(modeKey)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg font-display text-xs font-semibold whitespace-nowrap transition-colors ${
                    metricMode === modeKey
                      ? 'bg-surface-container-highest text-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {METRIC_CONFIG[modeKey].title}
                </button>
              ))}
            </div>

            {activePoint && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-surface-container-low text-xs tabular-nums">
                <span className="font-display font-bold text-on-surface">
                  {activePoint.label} ({activePoint.isoDate.split('-').reverse().join('/')})
                </span>
                <div className="flex items-center gap-4">
                  <span className="text-secondary font-semibold">
                    {metric.seriesALabel}: {activePoint.valA.toFixed(1)} {metric.seriesAUnit}
                  </span>
                  <span className="text-primary font-semibold">
                    {metric.seriesBLabel}: {activePoint.valB.toFixed(1)} {metric.seriesBUnit}
                  </span>
                </div>
              </div>
            )}

            <div className="relative w-full pt-1 pb-1">
              <svg
                className="w-full h-44 overflow-visible"
                preserveAspectRatio="none"
                viewBox="0 0 340 160"
              >
                <defs>
                  <linearGradient id="cyanGlow" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#4cd7f6" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#4cd7f6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <line opacity="0.5" stroke="#31353e" strokeDasharray="3 3" strokeWidth="0.8" x1="0" x2="340" y1="30" y2="30" />
                <line opacity="0.5" stroke="#31353e" strokeDasharray="3 3" strokeWidth="0.8" x1="0" x2="340" y1="80" y2="80" />
                <line opacity="0.5" stroke="#31353e" strokeDasharray="3 3" strokeWidth="0.8" x1="0" x2="340" y1="130" y2="130" />

                {areaPathA && <path d={areaPathA} fill="url(#cyanGlow)" />}
                {pathA && (
                  <path
                    d={pathA}
                    fill="none"
                    stroke="#4cd7f6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                  />
                )}
                {pathB && (
                  <path
                    d={pathB}
                    fill="none"
                    stroke="#ccff80"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                  />
                )}

                {chartCoords.map((pt, idx) => {
                  const isSel = idx === selectedPointIdx;
                  return (
                    <g
                      key={pt.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedPointIdx(idx)}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.ay}
                        r={isSel ? 6.5 : 4.5}
                        fill="#4cd7f6"
                        stroke={isSel ? '#0f131c' : 'none'}
                        strokeWidth={isSel ? 2.5 : 0}
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.by}
                        r={isSel ? 6.5 : 4}
                        fill="#ccff80"
                        stroke={isSel ? '#0f131c' : 'none'}
                        strokeWidth={isSel ? 2.5 : 0}
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="flex justify-between items-center text-on-surface-variant font-display text-[11px] pt-1 gap-1 overflow-x-auto no-scrollbar">
                {chartCoords.map((pt, idx) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedPointIdx(idx)}
                    className={`px-1 py-0.5 rounded transition-colors whitespace-nowrap ${
                      idx === selectedPointIdx ? 'text-primary font-bold' : 'hover:text-on-surface'
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* All Body Circumferences */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  straighten
                </span>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Medidas Corporais ({latestMeasurement.shortDate})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openEditMeasurement(latestMeasurement.id)}
                className="font-display text-xs font-bold text-secondary hover:underline uppercase"
              >
                Editar Medidas
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {allCircumferences.map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl bg-surface-container-low p-3 flex flex-col justify-between"
                >
                  <span className="text-xs text-on-surface-variant truncate">{m.label}</span>
                  <div className="flex items-baseline gap-1 mt-1.5 tabular-nums">
                    <span className="font-display text-xl font-bold text-on-surface">
                      {m.val.toFixed(1)}
                    </span>
                    <span className="text-xs text-on-surface-variant">cm</span>
                  </div>
                  <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden mt-2">
                    <div
                      className={`h-full rounded-full ${
                        m.secondary ? 'bg-secondary' : 'bg-primary'
                      }`}
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Workout History + Measurement History + PRs + Photos + CTA */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Real Completed Workout Sessions History */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  fitness_center
                </span>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Treinos Concluídos
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {workoutHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      exportSessionsCsv(workoutHistory);
                      showToast('Histórico de treinos exportado em CSV.');
                    }}
                    className="font-display text-xs font-bold text-secondary hover:underline uppercase"
                  >
                    Exportar CSV
                  </button>
                )}
                <span className="text-xs text-on-surface-variant tabular-nums">
                  {workoutHistory.length}{' '}
                  {workoutHistory.length === 1 ? 'sessão' : 'sessões'}
                </span>
              </div>
            </div>

            {workoutHistory.length === 0 ? (
              <div className="rounded-2xl bg-surface-container-low p-4 text-xs text-on-surface-variant">
                Nenhuma sessão registrada ainda. Ao finalizar um treino na aba Execução, seu volume,
                duração, sequência e PRs aparecem aqui automaticamente.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {workoutHistory.slice(0, 6).map((sess) => (
                  <div
                    key={sess.id}
                    className="rounded-2xl bg-surface-container p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold text-on-surface truncate">
                          {sess.workoutCode}
                        </span>
                        <span className="font-display text-[10px] font-bold uppercase text-secondary shrink-0">
                          · {sess.mode === 'home' ? 'Casa' : 'Academia'}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant tabular-nums mt-0.5">
                        {sess.dateLabel} · {sess.durationMinutes} min ·{' '}
                        <strong className="text-on-surface">
                          {sess.totalVolumeKg.toLocaleString('pt-BR')} kg
                        </strong>{' '}
                        ({sess.completedSets}/{sess.totalSets} séries)
                      </p>
                      {sess.newPrs.length > 0 && (
                        <p className="text-[11px] text-primary font-display font-semibold mt-1 truncate">
                          PR: {sess.newPrs.join(' · ')}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={`Remover sessão ${sess.workoutCode}`}
                      onClick={() => deleteWorkoutSession(sess.id)}
                      className="w-9 h-9 rounded-lg bg-surface-container-high hover:bg-error-container/50 text-on-surface-variant hover:text-error flex items-center justify-center transition-colors shrink-0"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Measurement History (Edit or Delete any record) */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  history
                </span>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Histórico de Avaliações
                </h3>
              </div>
              <span className="text-xs text-on-surface-variant tabular-nums">
                {measurements.length} {measurements.length === 1 ? 'registro' : 'registros'}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {measurements.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="rounded-2xl bg-surface-container p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold text-on-surface">
                        {entry.dateLabel}
                      </span>
                      {idx === 0 && (
                        <span className="font-display text-[10px] font-bold text-primary uppercase">
                          · Atual
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant tabular-nums mt-0.5">
                      {entry.weightKg.toFixed(1)} kg · {entry.bodyFatPct.toFixed(1)}% gord ·{' '}
                      {entry.leanMassKg.toFixed(1)} kg m. magra
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`Editar medição de ${entry.dateLabel}`}
                      onClick={() => openEditMeasurement(entry.id)}
                      className="w-9 h-9 rounded-lg bg-surface-container-high hover:bg-surface-bright text-secondary flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    {measurements.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Excluir medição de ${entry.dateLabel}`}
                        onClick={() => deleteMeasurement(entry.id)}
                        className="w-9 h-9 rounded-lg bg-surface-container-high hover:bg-error-container/50 text-on-surface-variant hover:text-error flex items-center justify-center transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Personal Records */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-fixed text-[22px]">
                  emoji_events
                </span>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Recordes Pessoais (PR)
                </h3>
              </div>
              <span className="font-display text-[11px] font-bold text-primary uppercase tabular-nums">
                {newPrCount > 0 ? `${newPrCount} Novo(s)` : `${prs.length} Registrados`}
              </span>
            </div>

            {prs.length === 0 ? (
              <div className="rounded-2xl bg-surface-container-low p-4 text-xs text-on-surface-variant">
                Nenhum recorde registrado ainda. Ao finalizar seus treinos na aba Execução, seus
                PRs de carga serão detectados e exibidos aqui automaticamente.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {prs.map((pr) => (
                  <div
                    key={pr.id}
                    className="rounded-2xl bg-surface-container p-3 flex items-center justify-between shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined text-[20px]">{pr.icon}</span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-display text-sm font-semibold text-on-surface truncate">
                          {pr.exercise}
                        </span>
                        <span className="text-xs text-on-surface-variant truncate">{pr.context}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end shrink-0 ml-2">
                      <div className="flex items-baseline gap-1 tabular-nums">
                        <span className="font-display text-xl font-bold text-primary">
                          {pr.value}
                        </span>
                        <span className="font-display text-[11px] text-on-surface-variant">
                          {pr.unit}
                        </span>
                      </div>
                      <span
                        className={`font-display text-[10px] uppercase tracking-wider ${
                          pr.isNew ? 'text-primary font-bold' : 'text-on-surface-variant'
                        }`}
                      >
                        {pr.delta}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Before & After Photo Comparator */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  compare
                </span>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Evolução Visual
                </h3>
              </div>
              <div className="flex items-center gap-1 text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span className="font-display text-[11px]">Privado</span>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-container p-3 flex flex-col gap-3 shadow-md">
              <div className="grid grid-cols-2 gap-2">
                <div className="relative rounded-xl overflow-hidden h-52 bg-surface-container-highest">
                  {oldestMeasurement.photos.front ? (
                    <ResilientImage
                      src={oldestMeasurement.photos.front}
                      alt="Condição Física Inicial"
                      fallbackTitle="Antes"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[28px] text-secondary/70 mb-1.5">
                        photo_camera
                      </span>
                      <span className="font-display text-xs font-semibold text-on-surface">
                        Sem foto inicial
                      </span>
                      <span className="text-[11px] mt-0.5">Privada no seu aparelho</span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-surface-container-lowest/95 to-transparent flex flex-col">
                    <span className="font-display text-[10px] text-on-surface font-bold uppercase">
                      Início
                    </span>
                    <span className="text-[11px] text-on-surface-variant tabular-nums">
                      {oldestMeasurement.shortDate} · {oldestMeasurement.weightKg.toFixed(1)} kg
                    </span>
                  </div>
                </div>

                <div className="relative rounded-xl overflow-hidden h-52 bg-surface-container-highest">
                  {latestMeasurement.photos.front ? (
                    <ResilientImage
                      src={latestMeasurement.photos.front}
                      alt="Condição Física Atual"
                      fallbackTitle="Hoje"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[28px] text-primary/70 mb-1.5">
                        add_a_photo
                      </span>
                      <span className="font-display text-xs font-semibold text-on-surface">
                        Sem foto atual
                      </span>
                      <span className="text-[11px] mt-0.5">Toque abaixo para adicionar</span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-surface-container-lowest/95 to-transparent flex flex-col">
                    <span className="font-display text-[10px] text-primary font-bold uppercase">
                      Atual
                    </span>
                    <span className="text-[11px] text-on-surface-variant tabular-nums">
                      {latestMeasurement.shortDate} · {latestMeasurement.weightKg.toFixed(1)} kg
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={openNewMeasurement}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-surface-container-high text-secondary hover:bg-surface-bright flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
                <span className="font-display text-xs font-semibold">
                  Adicionar Novas Fotos de Progresso
                </span>
              </button>
            </div>
          </section>

          {/* Primary Action CTA */}
          <div>
            <button
              type="button"
              onClick={openNewMeasurement}
              className="w-full h-14 rounded-xl bg-primary text-on-primary font-display text-base font-bold flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(163,230,53,0.35)] active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[22px]">assignment_add</span>
              <span>Nova Avaliação Física Completa</span>
            </button>
            <p className="text-xs text-center text-on-surface-variant mt-2">
              Bioimpedância completa, adipometria e todas as circunferências
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
