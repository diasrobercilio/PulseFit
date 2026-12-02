import React, { useRef } from 'react';
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { PulseFitMark } from './components/ui/PulseComponents';
import { PulseFitProvider, usePulseFit } from './context/PulseFitContext';
import { ExecutionView } from './views/ExecutionView';
import { ExerciseGuideView } from './views/ExerciseGuideView';
import { HomeView } from './views/HomeView';
import { LoginView } from './views/LoginView';
import { NewMeasurementView } from './views/NewMeasurementView';
import { ProfileView } from './views/ProfileView';
import { ProgressView } from './views/ProgressView';
import { WorkoutsView } from './views/WorkoutsView';

const PulseFitRouter: React.FC = () => {
  const { activeView, authReady, authUser, cloudInitialized } = usePulseFit();
  const saveMeasurementRef = useRef<(() => void) | null>(null);

  if (!authReady || (authUser && authUser.emailVerified && !cloudInitialized)) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col items-center justify-center gap-4 p-6">
        <PulseFitMark className="w-12 h-12 animate-pulse" />
        <div className="text-center">
          <p className="font-display text-base font-bold text-on-surface">PulseFit</p>
          <p className="text-xs text-on-surface-variant mt-1">
            Carregando sua conta privada...
          </p>
        </div>
      </div>
    );
  }

  if (!authUser || !authUser.emailVerified) {
    return <LoginView />;
  }

  return (
    <AppShell onTriggerSaveMeasurement={() => saveMeasurementRef.current?.()}>
      {activeView === 'inicio' && <HomeView />}
      {activeView === 'treinos' && <WorkoutsView />}
      {activeView === 'execucao' && <ExecutionView />}
      {activeView === 'como-executar' && <ExerciseGuideView />}
      {activeView === 'progresso' && <ProgressView />}
      {activeView === 'nova-medicao' && (
        <NewMeasurementView
          registerSaveHandler={(fn) => {
            saveMeasurementRef.current = fn;
          }}
        />
      )}
      {activeView === 'perfil' && <ProfileView />}
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <PulseFitProvider>
        <PulseFitRouter />
      </PulseFitProvider>
    </ErrorBoundary>
  );
}
