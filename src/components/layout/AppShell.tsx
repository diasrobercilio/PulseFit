import React, { useState } from 'react';
import { usePulseFit } from '../../context/PulseFitContext';
import { NavTab } from '../../types';
import { AthleteAvatar, PulseFitMark } from '../ui/PulseComponents';
import { OfflineIndicator, PWAInstallButton } from '../ui/PWAInstallButton';

const NAV_ITEMS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'treinos', label: 'Treinos', icon: 'fitness_center' },
  { id: 'execucao', label: 'Execução', icon: 'play_circle' },
  { id: 'progresso', label: 'Progresso', icon: 'trending_up' },
  { id: 'perfil', label: 'Perfil', icon: 'person' },
];

const VIEW_SUBTITLES: Record<string, string> = {
  inicio: 'Início',
  treinos: 'Treinos',
  execucao: 'Sessão Ativa',
  progresso: 'Progresso',
  perfil: 'Perfil',
  'como-executar': 'Detalhe Do Exercício',
  'nova-medicao': 'Nova Medição Corporal',
};

interface AppShellProps {
  children: React.ReactNode;
  onTriggerSaveMeasurement?: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, onTriggerSaveMeasurement }) => {
  const {
    userProfile,
    activeView,
    activeTab,
    editingMeasurementId,
    navigateTo,
    goBack,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    toastMessage,
    sessionSeconds,
    sessionRunning,
    activeWorkout,
    authUser,
  } = usePulseFit();

  const headerTitle =
    activeView === 'nova-medicao' && editingMeasurementId
      ? 'Editar Medição Corporal'
      : VIEW_SUBTITLES[activeView];

  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isStackView =
    activeView === 'execucao' || activeView === 'como-executar' || activeView === 'nova-medicao';

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-surface-container-low border-r border-white/5 z-40">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-white/5">
          <PulseFitMark className="w-8 h-8" />
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-tight text-primary leading-none">
              PulseFit
            </span>
            <span className="font-display text-[10px] tracking-[0.08em] text-on-surface-variant uppercase mt-1 leading-none">
              Performance Tática
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 flex flex-col gap-1.5" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id && !isStackView
              ? true
              : activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-surface-container-highest text-primary font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[22px] ${
                    isActive ? 'material-symbols-filled text-primary' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="font-display text-sm tracking-wide">{item.label}</span>
                {item.id === 'execucao' && sessionRunning && (
                  <span className="ml-auto font-display text-xs tabular-nums text-secondary">
                    {formatTimer(sessionSeconds)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Session Mini Widget in Desktop Rail */}
        <div className="p-4 border-t border-white/5 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigateTo('execucao')}
            className="w-full p-3 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-left"
          >
            <div className="flex items-center justify-between text-[11px] font-display uppercase tracking-wider text-secondary">
              <span className="flex items-center gap-1.5">
                {sessionRunning && (
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                )}
                {sessionRunning ? 'Em Sessão' : 'Pausado'}
              </span>
              <span className="tabular-nums">{formatTimer(sessionSeconds)}</span>
            </div>
            <p className="text-xs font-semibold text-on-surface mt-1 truncate">
              {activeWorkout.shortTitle}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('perfil')}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-container transition-colors text-left"
          >
            <AthleteAvatar
              src={userProfile.avatarUrl}
              alt={userProfile.fullName}
              sizeClass="w-9 h-9"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-on-surface truncate">
                {userProfile.fullName}
              </p>
              <p className="text-xs text-on-surface-variant truncate">
                {userProfile.goal} · {authUser ? 'Nuvem ativa' : 'Modo local'}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 w-full z-40 pt-safe bg-surface/85 backdrop-blur-xl border-b border-white/5">
          <div className="max-w-6xl mx-auto h-14 px-4 md:px-8 flex items-center justify-between gap-4">
            {isStackView ? (
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  aria-label="Voltar"
                  onClick={goBack}
                  className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-on-surface hover:text-primary hover:bg-surface-container transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-[24px]">
                    {activeView === 'nova-medicao' ? 'close' : 'arrow_back'}
                  </span>
                </button>
                {activeView !== 'nova-medicao' && (
                  <PulseFitMark className="w-7 h-7 shrink-0 lg:hidden" />
                )}
                <h1 className="font-display text-base md:text-lg font-bold tracking-tight text-on-surface truncate">
                  {headerTitle}
                </h1>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 min-w-0">
                <PulseFitMark className="w-8 h-8 shrink-0 lg:hidden" />
                <div className="flex flex-col">
                  <span className="font-display text-base font-bold tracking-tight text-primary leading-none lg:hidden">
                    PulseFit
                  </span>
                  <span className="font-display text-[11px] lg:text-sm font-semibold tracking-wider text-on-surface-variant lg:text-on-surface uppercase lg:normal-case leading-none mt-1 lg:mt-0">
                    {headerTitle}
                  </span>
                </div>
              </div>
            )}

            {/* Right Header Actions */}
            <div className="flex items-center gap-2 shrink-0 relative">
              {activeView === 'nova-medicao' ? (
                <button
                  type="button"
                  onClick={onTriggerSaveMeasurement}
                  className="h-10 px-4 rounded-lg bg-primary text-on-primary font-display text-xs font-bold uppercase tracking-wider hover:bg-primary-fixed active:scale-95 transition-all shadow-[0_0_16px_-4px_rgba(163,230,53,0.35)] flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">check</span>
                  <span>Salvar</span>
                </button>
              ) : (
                <>
                  {!isStackView && <PWAInstallButton variant="header" />}
                  {isStackView ? (
                    <div className="relative">
                      <button
                        type="button"
                        aria-label="Opções da sessão"
                        onClick={() => setMenuOpen((o) => !o)}
                        className="w-11 h-11 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[22px]">more_vert</span>
                      </button>
                      {menuOpen && (
                        <div className="absolute right-0 mt-2 w-52 rounded-xl bg-surface-container-high border border-white/10 shadow-2xl p-1.5 z-50">
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              navigateTo('inicio');
                            }}
                            className="w-full px-3 py-2.5 rounded-lg text-left text-sm text-on-surface hover:bg-surface-container flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-[18px] text-primary">
                              home
                            </span>
                            Ir para Início
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              navigateTo('treinos');
                            }}
                            className="w-full px-3 py-2.5 rounded-lg text-left text-sm text-on-surface hover:bg-surface-container flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-[18px] text-secondary">
                              fitness_center
                            </span>
                            Ver Biblioteca de Treinos
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative">
                      <button
                        type="button"
                        aria-label="Notificações"
                        onClick={() => {
                          setNotifOpen((o) => !o);
                          markAllNotificationsRead();
                        }}
                        className="w-11 h-11 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors relative"
                      >
                        <span className="material-symbols-outlined text-[22px]">notifications</span>
                        {unreadCount > 0 && (
                          <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-primary" />
                        )}
                      </button>
                      {notifOpen && (
                        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-surface-container-high border border-white/10 shadow-2xl p-3 z-50">
                          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
                            <span className="font-display text-xs font-bold uppercase tracking-wider text-on-surface">
                              Notificações
                            </span>
                            <button
                              type="button"
                              onClick={() => setNotifOpen(false)}
                              className="text-xs text-secondary hover:underline"
                            >
                              Fechar
                            </button>
                          </div>
                          <div className="flex flex-col gap-2">
                            {notifications.map((n) => (
                              <div
                                key={n.id}
                                className="p-2.5 rounded-xl bg-surface-container text-left"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-on-surface">
                                    {n.title}
                                  </span>
                                  <span className="text-[11px] text-on-surface-variant tabular-nums">
                                    {n.time}
                                  </span>
                                </div>
                                <p className="text-xs text-on-surface-variant mt-1">{n.body}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    aria-label="Abrir perfil"
                    onClick={() => navigateTo('perfil')}
                    className="w-11 h-11 flex items-center justify-center rounded-full"
                  >
                    <AthleteAvatar
                      src={userProfile.avatarUrl}
                      alt={userProfile.fullName}
                      sizeClass="w-8 h-8"
                    />
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full">
          <div
            className={`max-w-6xl mx-auto px-4 md:px-8 pt-4 ${
              isStackView ? 'pb-28' : 'pb-24 lg:pb-12'
            }`}
          >
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (only on main tab views) */}
      {!isStackView && (
        <nav
          aria-label="Menu inferior"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface-container-low/95 backdrop-blur-xl border-t border-white/5 shadow-[0_-2px_12px_rgba(0,0,0,0.4)]"
        >
          <div className="grid grid-cols-5 items-center h-15 px-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors ${
                    isActive
                      ? 'text-primary font-bold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="font-display text-[10px] mt-0.5 tracking-wider uppercase whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <OfflineIndicator />

      {/* Subtle Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-50 max-w-sm bg-surface-container-highest border border-primary/40 text-on-surface px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 animate-in fade-in duration-150">
          <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
          <span className="text-xs md:text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
