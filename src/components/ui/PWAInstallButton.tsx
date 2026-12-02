import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (variant === 'header') {
    if (!isInstallable && !isIOS) {
      return null;
    }

    return (
      <>
        <button
          type="button"
          onClick={() => {
            if (isInstallable) {
              void install();
            } else {
              setShowGuide(true);
            }
          }}
          className="h-9 px-3 rounded-lg bg-primary/15 border border-primary/35 text-primary hover:bg-primary hover:text-on-primary font-display text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]">install_mobile</span>
          <span className="hidden sm:inline">Instalar App</span>
        </button>

        {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  return (
    <>
      <section className="rounded-2xl bg-surface-container-low p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-surface-container-highest flex items-center justify-center text-secondary shrink-0">
            <span className="material-symbols-outlined text-[22px]">install_mobile</span>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-on-surface">
              Instalar PulseFit no Celular (Android / iOS)
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {isInstallable
                ? 'Instale direto na tela inicial em tela cheia, com ícone nativo e suporte offline.'
                : 'Abra o link compartilhado no Chrome do seu Android e toque em "Instalar aplicativo" para instalar como app nativo (WebAPK) com modo offline.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="h-11 px-5 rounded-xl bg-primary text-on-primary hover:bg-primary-fixed font-display text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[19px]">download</span>
              <span>Instalar Agora</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="h-11 px-4 rounded-xl bg-surface-container-high hover:bg-surface-bright text-secondary font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">smartphone</span>
              <span>Como Instalar</span>
            </button>
          )}
        </div>
      </section>

      {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
    </>
  );
};

const InstallGuideModal: React.FC<{ isIOS: boolean; onClose: () => void }> = ({
  isIOS,
  onClose,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Como instalar o PulseFit no celular"
  >
    <div className="w-full max-w-md rounded-2xl bg-surface-container border border-white/10 p-6 shadow-2xl flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-on-surface">
          {isIOS ? 'Instalar no iPhone / iPad' : 'Instalar no Android (Poco X7 Pro)'}
        </h3>
        <button
          type="button"
          aria-label="Fechar instruções"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>

      {isIOS ? (
        <ol className="text-sm text-on-surface-variant flex flex-col gap-2 list-decimal pl-5">
          <li>
            Abra o PulseFit no <strong className="text-on-surface">Safari</strong>.
          </li>
          <li>
            Toque no botão <strong className="text-on-surface">Compartilhar</strong> na barra
            inferior.
          </li>
          <li>
            Role e selecione{' '}
            <strong className="text-on-surface">Adicionar à Tela de Início</strong>.
          </li>
        </ol>
      ) : (
        <ol className="text-sm text-on-surface-variant flex flex-col gap-2.5 list-decimal pl-5">
          <li>
            Abra a URL compartilhada do PulseFit no{' '}
            <strong className="text-on-surface">Google Chrome</strong> do celular.
          </li>
          <li>
            Toque no menu <strong className="text-on-surface">⋮</strong> (canto superior direito) e
            escolha <strong className="text-on-surface">Instalar aplicativo</strong> (ou{' '}
            <strong className="text-on-surface">Adicionar à tela inicial</strong>).
          </li>
          <li>
            O Android cria o pacote <strong className="text-on-surface">WebAPK</strong> na sua
            gaveta de apps em tela cheia, sem barra de navegador e com suporte offline.
          </li>
        </ol>
      )}

      <button
        type="button"
        onClick={onClose}
        className="w-full h-11 rounded-xl bg-primary text-on-primary font-display text-xs font-bold uppercase tracking-wider hover:bg-primary-fixed transition-colors"
      >
        Entendi
      </button>
    </div>
  </div>
);

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-6 left-4 lg:left-72 z-50 flex items-center gap-2 rounded-xl bg-surface-container-highest border border-secondary/40 px-3.5 py-2 text-xs font-display font-semibold text-on-surface shadow-2xl">
      <span className="w-2 h-2 rounded-full bg-secondary animate-pulse shrink-0" />
      <span>Modo offline — seus treinos continuam salvos localmente</span>
    </div>
  );
};
