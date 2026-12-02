import {
  BodyMeasurement,
  DailyCheckIn,
  PersonalRecord,
  UserProfile,
  WorkoutSessionLog,
  WorkoutSplit,
} from '../types';
import { MetabolicSummary, WeeklyWeightTrend } from './weightLossMetrics';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",;\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportMeasurementsCsv(measurements: BodyMeasurement[]): void {
  const headers = [
    'Data (ISO)',
    'Rótulo',
    'Peso (kg)',
    'Gordura (%)',
    'Massa Magra (kg)',
    'Músculo Esquelético (%)',
    'Água Corporal (%)',
    'Gordura Visceral',
    'BMR (kcal)',
    'Massa Óssea (kg)',
    'Idade Metabólica',
    'Proteína (%)',
    'Gordura Subcutânea (%)',
    'Pescoço (cm)',
    'Ombros (cm)',
    'Tórax (cm)',
    'Cintura (cm)',
    'Abdômen (cm)',
    'Quadril (cm)',
    'Bíceps D (cm)',
    'Bíceps E (cm)',
    'Antebraço D (cm)',
    'Antebraço E (cm)',
    'Coxa D (cm)',
    'Coxa E (cm)',
    'Panturrilha D (cm)',
    'Panturrilha E (cm)',
    'Disposição',
    'Observações',
  ];

  const rows = [...measurements]
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate))
    .map((m) =>
      [
        m.isoDate,
        m.dateLabel,
        m.weightKg.toFixed(1),
        m.bodyFatPct.toFixed(1),
        m.leanMassKg.toFixed(1),
        m.skeletalMusclePct.toFixed(1),
        m.waterPct.toFixed(1),
        m.visceralFat,
        m.bmrKcal,
        m.boneMassKg.toFixed(1),
        m.metabolicAge,
        m.proteinPct.toFixed(1),
        m.subcutaneousFatPct.toFixed(1),
        m.neckCm.toFixed(1),
        m.shouldersCm.toFixed(1),
        m.chestCm.toFixed(1),
        m.waistCm.toFixed(1),
        m.abdomenCm.toFixed(1),
        m.hipsCm.toFixed(1),
        m.bicepsRightCm.toFixed(1),
        m.bicepsLeftCm.toFixed(1),
        m.forearmRightCm.toFixed(1),
        m.forearmLeftCm.toFixed(1),
        m.thighRightCm.toFixed(1),
        m.thighLeftCm.toFixed(1),
        m.calfRightCm.toFixed(1),
        m.calfLeftCm.toFixed(1),
        m.mood,
        m.notes,
      ]
        .map(escapeCsvCell)
        .join(';')
    );

  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(';'), ...rows].join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `pulsefit-avaliacoes-${dateStamp()}.csv`);
}

export function exportSessionsCsv(sessions: WorkoutSessionLog[]): void {
  const headers = [
    'Data/Hora',
    'Código',
    'Treino',
    'Ambiente',
    'Duração (min)',
    'Volume Total (kg)',
    'Séries Concluídas',
    'Total Séries',
    'Recordes Pessoais',
  ];

  const rows = sessions.map((s) =>
    [
      s.dateLabel,
      s.workoutCode,
      s.workoutTitle,
      s.mode === 'home' ? 'Em Casa' : 'Academia',
      s.durationMinutes,
      s.totalVolumeKg,
      s.completedSets,
      s.totalSets,
      s.newPrs.join(' | '),
    ]
      .map(escapeCsvCell)
      .join(';')
  );

  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(';'), ...rows].join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `pulsefit-treinos-${dateStamp()}.csv`);
}

export function exportFullJsonBackup(payload: {
  userProfile: UserProfile;
  measurements: BodyMeasurement[];
  workoutHistory: WorkoutSessionLog[];
  dailyLogs: Record<string, DailyCheckIn>;
  workouts: WorkoutSplit[];
  prs: PersonalRecord[];
}): void {
  const backup = {
    app: 'PulseFit',
    exportedAt: new Date().toISOString(),
    ...payload,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerDownload(blob, `pulsefit-backup-${dateStamp()}.json`);
}

export function exportPrintableHtmlReport(params: {
  userProfile: UserProfile;
  measurements: BodyMeasurement[];
  workoutHistory: WorkoutSessionLog[];
  prs: PersonalRecord[];
  metabolicSummary: MetabolicSummary;
  weeklyWeightTrend: WeeklyWeightTrend;
}): void {
  const { userProfile, measurements, workoutHistory, prs, metabolicSummary, weeklyWeightTrend } =
    params;
  const sortedDesc = [...measurements].sort((a, b) => b.isoDate.localeCompare(a.isoDate));
  const latest = sortedDesc[0];
  const oldest = sortedDesc[sortedDesc.length - 1] ?? latest;
  const bmi =
    userProfile.heightCm > 0 && latest
      ? (latest.weightKg / Math.pow(userProfile.heightCm / 100, 2)).toFixed(1)
      : '—';

  const measurementsRows = sortedDesc
    .map(
      (m) => `
      <tr>
        <td>${escapeHtml(m.isoDate.split('-').reverse().join('/'))}</td>
        <td>${m.weightKg.toFixed(1)} kg</td>
        <td>${m.bodyFatPct.toFixed(1)}%</td>
        <td>${m.leanMassKg.toFixed(1)} kg</td>
        <td>${m.waistCm.toFixed(1)} cm</td>
        <td>${m.abdomenCm.toFixed(1)} cm</td>
        <td>Nível ${m.visceralFat}</td>
        <td>${m.bmrKcal} kcal</td>
      </tr>`
    )
    .join('');

  const sessionsRows = workoutHistory
    .slice(0, 15)
    .map(
      (s) => `
      <tr>
        <td>${escapeHtml(s.dateLabel)}</td>
        <td>${escapeHtml(s.workoutCode)} — ${escapeHtml(s.workoutTitle)}</td>
        <td>${s.mode === 'home' ? 'Casa' : 'Academia'}</td>
        <td>${s.durationMinutes} min</td>
        <td>${s.totalVolumeKg.toLocaleString('pt-BR')} kg</td>
        <td>${s.completedSets}/${s.totalSets}</td>
      </tr>`
    )
    .join('');

  const prsRows = prs
    .map(
      (pr) => `
      <tr>
        <td>${escapeHtml(pr.exercise)}</td>
        <td>${escapeHtml(pr.context)}</td>
        <td><strong>${pr.value} ${escapeHtml(pr.unit)}</strong></td>
        <td>${escapeHtml(pr.delta)}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Relatório de Evolução PulseFit — ${escapeHtml(userProfile.fullName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #111827; background: #ffffff; margin: 0; padding: 32px; line-height: 1.5; }
    header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #111827; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; letter-spacing: -0.02em; }
    h2 { font-size: 16px; margin: 28px 0 12px; padding-bottom: 6px; border-bottom: 1px solid #e5e7eb; text-transform: uppercase; letter-spacing: 0.05em; color: #374151; }
    .meta { font-size: 13px; color: #4b5563; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; }
    .card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px; background: #f9fafb; }
    .card-label { font-size: 11px; text-transform: uppercase; color: #6b7280; font-weight: 700; display: block; }
    .card-val { font-size: 20px; font-weight: 700; color: #111827; margin-top: 4px; display: block; }
    .card-sub { font-size: 11px; color: #4b5563; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; }
    th { background: #f3f4f6; font-weight: 700; text-transform: uppercase; font-size: 11px; color: #374151; }
    .note { font-size: 12px; color: #4b5563; background: #f9fafb; border-left: 3px solid #65a30d; padding: 10px 14px; margin-top: 12px; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>PulseFit · Relatório de Evolução Física</h1>
      <div class="meta">Atleta: <strong>${escapeHtml(userProfile.fullName)}</strong> · Objetivo: ${escapeHtml(userProfile.goal)} · ${userProfile.age} anos · ${userProfile.heightCm} cm · IMC ${bmi}</div>
    </div>
    <div class="meta">Gerado em ${new Date().toLocaleDateString('pt-BR')}</div>
  </header>

  <h2>Resumo Atual & Motor Metabólico</h2>
  <div class="grid">
    <div class="card">
      <span class="card-label">Peso Atual</span>
      <span class="card-val">${latest ? latest.weightKg.toFixed(1) : '—'} kg</span>
      <span class="card-sub">Inicial: ${oldest ? oldest.weightKg.toFixed(1) : '—'} kg · Meta: ${userProfile.targetWeightKg} kg</span>
    </div>
    <div class="card">
      <span class="card-label">Gordura / M. Magra</span>
      <span class="card-val">${latest ? latest.bodyFatPct.toFixed(1) : '—'}%</span>
      <span class="card-sub">Massa Magra: ${latest ? latest.leanMassKg.toFixed(1) : '—'} kg</span>
    </div>
    <div class="card">
      <span class="card-label">Meta Calórica / GET</span>
      <span class="card-val">${metabolicSummary.targetCaloriesKcal} kcal</span>
      <span class="card-sub">TMB ${metabolicSummary.tmbKcal} · GET ${metabolicSummary.getKcal} kcal</span>
    </div>
    <div class="card">
      <span class="card-label">Proteína & RCE</span>
      <span class="card-val">${metabolicSummary.proteinTargetGrams} g/dia</span>
      <span class="card-sub">RCE ${metabolicSummary.waistToHeightRatio.toFixed(2)} (${escapeHtml(metabolicSummary.rceLabel)})</span>
    </div>
  </div>
  <div class="note">
    <strong>Tendência Semanal (Média Móvel 7 Dias):</strong> ${weeklyWeightTrend.rolling7DayAvgKg.toFixed(2)} kg — ${escapeHtml(weeklyWeightTrend.diagnosis)}
  </div>

  <h2>Histórico de Avaliações & Bioimpedância (${sortedDesc.length})</h2>
  <table>
    <thead>
      <tr>
        <th>Data</th><th>Peso</th><th>% Gordura</th><th>M. Magra</th><th>Cintura</th><th>Abdômen</th><th>Visceral</th><th>BMR</th>
      </tr>
    </thead>
    <tbody>${measurementsRows}</tbody>
  </table>

  <h2>Recordes Pessoais (${prs.length})</h2>
  <table>
    <thead>
      <tr><th>Exercício</th><th>Contexto</th><th>Marca</th><th>Evolução</th></tr>
    </thead>
    <tbody>${prsRows}</tbody>
  </table>

  <h2>Últimas Sessões de Treino (${workoutHistory.length} registradas)</h2>
  <table>
    <thead>
      <tr><th>Data</th><th>Treino</th><th>Local</th><th>Duração</th><th>Volume</th><th>Séries</th></tr>
    </thead>
    <tbody>${sessionsRows || '<tr><td colspan="6">Nenhuma sessão registrada ainda.</td></tr>'}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  triggerDownload(blob, `pulsefit-relatorio-${dateStamp()}.html`);
}
