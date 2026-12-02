import React, { useState } from 'react';
import { usePulseFit } from '../context/PulseFitContext';
import { ResilientImage } from '../components/ui/PulseComponents';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';

const LANDING_ASSETS = {
  hero: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDM1pjn99l3ZpCFzD6B698xBmDnxixWqaCEaZ1kAU3ktyeeRxS4kLLAT3Dqcr_NFX6gDf_tRIJgd5KKybSmSelm_k10u5yOFT7epLuRm-8qA3pFjbH_0A7Mqz4z0b3nnxV2f3B25Cu1zpWeoNg73ua0xrwK7aT4-2KMBejApCy685jmFzY5ZXD30lKICFpITvkzFCKFrJ55MI0_HCcUbiZavpKFVq2hlruX2d14aHk',
  benchPreview:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuApeMPr2Ts9wLgBT4QGKewrQFTmFnzrJGSxgqdYnSYZp6j94jLEhBkPaxfNk-5d_V70Sc1k_u17cWIez-W4H1GKRAaKHuK_dKawAp-jMhdVu-h9WBNeNF8tUpwjVZFH3TbYpGLQRVIceRwxq8WrrRkyIrecMoLpxreJMw5ESSeAKDVHMAZWlGKkyhyMPYVnnFt0d50KVuLp3cB4o2hOaInEkfi9KZNnTA1hOHB1qtc',
  squatPreview:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB9zmD3iM4sC-0umy6JG4qYjyoRF1m7F-GWmdn-SSJqdXMwT4JKhlN2v1G_cWdyyTtKiHbp7_C8a0bXbiCCBPH1avp5lNAABu97hp0yMqlnKQpBeltt5pburtterS5IJccdcICKlWdQgrqQIfMgXLssy8pBJYYyJQx5UwrPmfO228CzRIlvNQsu0ajdpU0fez5uFRcQISbkmu4wUi8jDyfiZ9-P8WrxB96ZGl5AMvM',
  testimonialAvatar:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBXNA0YNu2jySE8mdoa5XcxKr_cHVldbU1MwnpgFOkHwQmtPCJUmWFQc2O8TVey-4MPttHQqA02CAVn9arQ3H-YUQxOP65Qlyj5IPtUqU2xYEPxtWIEDe2r5keDg-SEkAiHp7a-VF3wxjV3IlDpg2smiHPRsrQ4Kv7yCE8lwdrf086cqcGkLrn3qGzff-b6EfA4H28M6-VE8DV487lRWNpVAjB55nTJmyhYoLLlTL0',
};

export const LoginView: React.FC = () => {
  const { signInWithGoogle, toastMessage } = usePulseFit();
  const [signingIn, setSigningIn] = useState(false);
  const [previewMode, setPreviewMode] = useState<'home' | 'gym'>('home');

  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && window.navigator?.vibrate) {
      window.navigator.vibrate(20);
    }
  };

  const handleAuthAction = async () => {
    triggerHaptic();
    if (signingIn) return;
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface antialiased flex flex-col selection:bg-primary selection:text-on-primary-fixed">
      <main className="flex-1 flex flex-col relative w-full bg-surface">
        <div className="flex flex-col w-full max-w-5xl mx-auto pb-safe">
          {/* Brand Top Bar / Public Access Header */}
          <header className="w-full px-4 md:px-6 pt-3 pb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center shadow-lg shadow-primary-container/20 shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-on-primary-fixed text-xl">
                  bolt
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-semibold tracking-tight text-on-surface">
                  PULSE<span className="text-primary">FIT</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-display text-[10px] font-bold uppercase tracking-wider">
                  Público
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <PWAInstallButton variant="header" />
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleAuthAction()}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface hover:text-primary transition-colors flex items-center gap-1 disabled:opacity-60"
              >
                <span className="font-display text-xs font-semibold tracking-wider">
                  {signingIn ? 'Entrando...' : 'Entrar'}
                </span>
                <span className="material-symbols-outlined text-base">login</span>
              </button>
            </div>
          </header>

          {/* Hero Section with Tactical Framing */}
          <section className="relative w-full px-4 md:px-6 pt-2 pb-6">
            <div className="relative w-full rounded-xl overflow-hidden bg-surface-container-low min-h-[460px] md:min-h-[500px] flex flex-col justify-end p-5 md:p-8">
              <ResilientImage
                src={LANDING_ASSETS.hero}
                alt="Atletas treinando em alta intensidade com barras e kettlebells"
                className="absolute inset-0 w-full h-full object-cover object-center brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-dim/80 to-surface-dim/20" />

              {/* Tactical Status Chips */}
              <div className="relative z-10 mb-3 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-highest/90 backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="font-display text-[10px] font-bold text-primary tracking-wider uppercase">
                    Plataforma Aberta
                  </span>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high/80 backdrop-blur-md text-secondary">
                  <span className="material-symbols-outlined text-xs">auto_graph</span>
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider">
                    Alta Performance
                  </span>
                </div>
              </div>

              {/* Hero Typography */}
              <div className="relative z-10 flex flex-col gap-2 max-w-xl">
                <h1 className="font-display text-[32px] md:text-[40px] font-bold text-on-surface tracking-tight leading-tight">
                  Transforme seu corpo em <span className="text-primary">casa</span> ou na{' '}
                  <span className="text-secondary">academia</span>.
                </h1>
                <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
                  Treinos adaptativos, cronômetros inteligentes e análise biomecânica precisa
                  liberados ao registrar sua conta gratuita.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="relative z-10 mt-5 flex flex-col sm:flex-row gap-2.5 max-w-xl">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleAuthAction()}
                  className="flex-1 min-h-[52px] py-3.5 px-5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-fixed font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-primary-container/25 active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  <span>{signingIn ? 'Conectando...' : 'Criar Conta Gratuita'}</span>
                  <span className="material-symbols-outlined text-xl font-bold">arrow_forward</span>
                </button>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleAuthAction()}
                  className="sm:flex-1 min-h-[48px] py-2.5 px-4 rounded-lg bg-surface-container/75 backdrop-blur-sm text-on-surface font-display text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-surface-container-high transition-colors disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">
                    lock_open
                  </span>
                  <span>Já possuo conta • Fazer Login</span>
                </button>
              </div>
            </div>
          </section>

          {/* Live Pulse Stats Ticker */}
          <section className="w-full px-4 md:px-6 mb-6">
            <div className="w-full rounded-xl bg-surface-container-low p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined text-2xl">fitness_center</span>
                </div>
                <div>
                  <div className="font-display text-[34px] md:text-[38px] font-bold text-primary leading-none tracking-tight tabular-nums">
                    45.820+
                  </div>
                  <div className="text-xs text-on-surface-variant mt-0.5">
                    Treinos concluídos este mês
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <div className="flex items-center gap-1 text-tertiary">
                  <span className="material-symbols-outlined material-symbols-filled text-sm">
                    star
                  </span>
                  <span className="font-display text-lg font-semibold tabular-nums">4.9</span>
                </div>
                <span className="font-display text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Top Rated App
                </span>
              </div>
            </div>
          </section>

          {/* Section Title */}
          <div className="px-4 md:px-6 mb-3 flex items-center justify-between">
            <div>
              <span className="font-display text-[10px] font-bold uppercase tracking-wider text-primary">
                Arsenal de Elite
              </span>
              <h2 className="font-display text-[22px] font-semibold text-on-surface tracking-tight">
                O que desbloqueia ao logar
              </h2>
            </div>
            <span className="material-symbols-outlined text-outline text-lg">verified_user</span>
          </div>

          {/* Locked Interactive Feature Cards Bento Grid */}
          <section className="w-full px-4 md:px-6 grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-8">
            {/* Feature 1: Biomechanics */}
            <div className="relative overflow-hidden rounded-xl bg-surface-container p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                      <span className="material-symbols-outlined text-xl">
                        precision_manufacturing
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-on-surface leading-snug">
                        Biomecânica &amp; Guias em Vídeo
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Ângulos de ativação e prevenção de lesão
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-secondary font-display text-[10px] font-bold uppercase flex items-center gap-1 shrink-0">
                    <span className="material-symbols-outlined text-xs">lock</span> PRO
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="relative rounded-lg overflow-hidden h-24 bg-surface-container-lowest">
                    <ResilientImage
                      src={LANDING_ASSETS.benchPreview}
                      alt="Supino Reto com guia biomecânico"
                      className="w-full h-full object-cover opacity-60"
                      fallbackTitle="Supino Reto"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-transparent to-transparent flex items-end p-2">
                      <span className="font-display text-[10px] font-bold text-on-surface">
                        Supino Reto • 75°
                      </span>
                    </div>
                  </div>
                  <div className="relative rounded-lg overflow-hidden h-24 bg-surface-container-lowest">
                    <ResilientImage
                      src={LANDING_ASSETS.squatPreview}
                      alt="Agachamento paralelo com alinhamento postural"
                      className="w-full h-full object-cover opacity-60"
                      fallbackTitle="Agachamento"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-transparent to-transparent flex items-end p-2">
                      <span className="font-display text-[10px] font-bold text-on-surface">
                        Agachamento • Paralelo
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 flex items-center justify-between border-t border-surface-variant/40">
                <span className="text-xs text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-outline">
                    check_circle
                  </span>
                  Mais de 380 exercícios catalogados
                </span>
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-primary">
                  Prévia Ativa
                </span>
              </div>
            </div>

            {/* Feature 2: Dual Mode (Home or Gym) */}
            <div className="relative overflow-hidden rounded-xl bg-surface-container p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary shrink-0">
                      <span className="material-symbols-outlined text-xl">swap_horiz</span>
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-on-surface leading-snug">
                        Modo Casa ou Academia
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Adapte o treino instantaneamente
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-display text-[10px] font-bold uppercase flex items-center gap-1 shrink-0">
                    <span className="material-symbols-outlined text-xs">lock</span> Auto
                  </span>
                </div>

                {/* Interactive Tactical Switcher Preview */}
                <div className="mt-3.5 p-1 rounded-lg bg-surface-container-lowest flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic();
                      setPreviewMode('home');
                    }}
                    className={`flex-1 py-2 px-3 rounded flex items-center justify-center gap-1.5 transition-colors ${
                      previewMode === 'home'
                        ? 'bg-surface-container-high text-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">home</span>
                    <span className="font-display text-[10px] font-bold uppercase tracking-wider">
                      Halteres / Peso Livre
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic();
                      setPreviewMode('gym');
                    }}
                    className={`flex-1 py-2 px-3 rounded flex items-center justify-center gap-1.5 transition-colors ${
                      previewMode === 'gym'
                        ? 'bg-surface-container-high text-secondary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">domain</span>
                    <span className="font-display text-[10px] font-bold uppercase tracking-wider">
                      Aparelhos Pro
                    </span>
                  </button>
                </div>

                <p className="mt-2.5 text-xs text-on-surface-variant leading-relaxed">
                  {previewMode === 'home'
                    ? 'Falta um banco ou halteres? O app recalcula repetições e ativações equivalentes em casa no ato da série.'
                    : 'Na academia, acompanhe cargas por série, progressão automática e substitua qualquer máquina por variação livre.'}
                </p>
              </div>
            </div>

            {/* Feature 3: Smart Rest & PR Tracking */}
            <div className="relative overflow-hidden rounded-xl bg-surface-container p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-tertiary shrink-0">
                    <span className="material-symbols-outlined text-xl">timer</span>
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-on-surface leading-snug">
                      Inteligência de Carga &amp; Descanso
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Cronômetro dinâmico e registro de PRs
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-tertiary font-display text-[10px] font-bold uppercase flex items-center gap-1 shrink-0">
                  <span className="material-symbols-outlined text-xs">lock</span> Smart
                </span>
              </div>

              <div className="mt-3 p-3 rounded-lg bg-surface-container-lowest flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-surface-variant"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                      />
                      <path
                        className="text-secondary"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeDasharray="75, 100"
                        strokeLinecap="round"
                        strokeWidth="3"
                      />
                    </svg>
                    <span className="absolute font-display text-sm font-bold text-secondary tabular-nums">
                      45s
                    </span>
                  </div>
                  <div>
                    <div className="font-display text-xs font-semibold text-on-surface">
                      Intervalo Otimizado (RPE 8.5)
                    </div>
                    <div className="text-xs text-on-surface-variant">
                      Próxima série: +2.5kg sugerido
                    </div>
                  </div>
                </div>
                <div className="px-2 py-1 rounded bg-tertiary/15 text-tertiary font-display text-[10px] font-bold uppercase flex items-center gap-1 shrink-0">
                  <span className="material-symbols-outlined text-xs">emoji_events</span> PR +5kg
                </div>
              </div>
            </div>

            {/* Feature 4: Physiological Evolution & Private Photos */}
            <div className="relative overflow-hidden rounded-xl bg-surface-container p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-xl">insights</span>
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-on-surface leading-snug">
                      Evolução Fisiológica &amp; Fotos
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Gráficos de bioimpedância e galeria privada
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-display text-[10px] font-bold uppercase flex items-center gap-1 shrink-0">
                  <span className="material-symbols-outlined text-xs">shield</span> Seguro
                </span>
              </div>

              <div className="mt-3 p-3 rounded-lg bg-surface-container-lowest flex items-end justify-between h-20 px-4">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-2.5 h-6 rounded-full bg-surface-variant" />
                  <span className="font-display text-[10px] font-bold text-on-surface-variant">
                    Sem 1
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-2.5 h-8 rounded-full bg-surface-variant" />
                  <span className="font-display text-[10px] font-bold text-on-surface-variant">
                    Sem 2
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-2.5 h-10 rounded-full bg-secondary-container" />
                  <span className="font-display text-[10px] font-bold text-on-surface-variant">
                    Sem 3
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-2.5 h-12 rounded-full bg-primary-container" />
                  <span className="font-display text-[10px] font-bold text-primary">Hoje</span>
                </div>
                <div className="pl-3 border-l border-surface-variant/40 flex flex-col justify-center">
                  <span className="font-display text-[10px] font-bold text-on-surface-variant uppercase">
                    Massa Magra
                  </span>
                  <span className="font-display text-base font-bold text-primary tabular-nums">
                    +3.8 kg
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Social Proof & Athlete Testimonial */}
          <section className="w-full px-4 md:px-6 mb-8">
            <div className="w-full rounded-xl bg-surface-container-low p-4 md:p-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full overflow-hidden bg-surface-container-high shrink-0">
                  <ResilientImage
                    src={LANDING_ASSETS.testimonialAvatar}
                    alt="Camila Duarte — Cross Athlete"
                    className="w-full h-full object-cover"
                    fallbackTitle="CD"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-0.5 text-primary">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <span
                        key={idx}
                        className="material-symbols-outlined material-symbols-filled text-xs"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <h4 className="font-display text-base font-semibold text-on-surface mt-0.5">
                    Camila Duarte • Cross Athlete
                  </h4>
                </div>
              </div>

              <p className="text-sm text-on-surface-variant italic leading-relaxed">
                &ldquo;O cronômetro inteligente e a prévia de ângulos biomecânicos mudaram
                totalmente meu agachamento. Subi 15kg na carga sem dor lombar.&rdquo;
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="flex items-center gap-1 text-on-surface-variant">
                  <span className="material-symbols-outlined text-sm text-tertiary">verified</span>
                  <span className="text-xs">Usuária Verificada</span>
                </div>
                <div className="flex items-center gap-1 text-on-surface-variant">
                  <span className="material-symbols-outlined text-sm text-secondary">
                    encrypted
                  </span>
                  <span className="text-xs">Dados 100% Privados</span>
                </div>
              </div>
            </div>
          </section>

          {/* Final Conversion Banner */}
          <section className="w-full px-4 md:px-6 mb-6">
            <div className="relative w-full rounded-xl bg-gradient-to-b from-surface-container-high to-surface-container p-5 md:p-7 overflow-hidden">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-primary text-xl">bolt</span>
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-primary">
                  Início Instantâneo
                </span>
              </div>
              <h3 className="font-display text-2xl md:text-[28px] font-bold text-on-surface tracking-tight leading-snug">
                Pronto para treinar em alto nível hoje?
              </h3>
              <p className="text-sm text-on-surface-variant mt-1.5 mb-5 max-w-xl">
                Crie seu perfil em menos de 1 minuto com sua conta Google e configure suas metas de
                hipertrofia, força ou perda de gordura.
              </p>
              <div className="flex flex-col gap-2.5 max-w-md">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleAuthAction()}
                  className="w-full min-h-[52px] py-3.5 px-5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-fixed font-display text-base font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-primary-container/20 active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  <span>{signingIn ? 'Conectando...' : 'Criar Minha Conta Agora'}</span>
                  <span className="material-symbols-outlined text-xl">fitness_center</span>
                </button>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleAuthAction()}
                  className="w-full py-2 text-center text-on-surface-variant hover:text-primary transition-colors text-xs disabled:opacity-60"
                >
                  Já possui cadastro?{' '}
                  <strong className="text-on-surface font-semibold underline decoration-primary/40 underline-offset-4">
                    Acessar minha conta
                  </strong>
                </button>
              </div>
            </div>
          </section>

          {/* Public Access Footer Microcopy */}
          <footer className="w-full px-4 md:px-6 pb-6 text-center">
            <p className="text-xs text-on-surface-variant/70">
              PulseFit Technologies © 2025 • Treinamento Inteligente Adaptativo
            </p>
          </footer>
        </div>

        {/* Feedback Toast */}
        {toastMessage && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-sm bg-surface-container-highest border border-primary/40 text-on-surface px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[20px]">info</span>
            <span className="text-xs font-medium">{toastMessage}</span>
          </div>
        )}
      </main>
    </div>
  );
};
