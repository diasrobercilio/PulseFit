import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendlyMessage = 'Ocorreu um erro inesperado ao processar os dados do PulseFit.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed?.operationType && parsed?.error) {
        friendlyMessage = `Erro de sincronização (${parsed.operationType}): ${parsed.error}`;
      }
    } catch {
      if (error?.message) {
        friendlyMessage = error.message;
      }
    }
    return { hasError: true, message: friendlyMessage };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('PulseFit ErrorBoundary caught:', error, info.componentStack);
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-surface-container p-6 border border-error/30 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-error-container/40 text-error flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">error</span>
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-on-surface">
                  Algo saiu do esperado
                </h1>
                <p className="text-xs text-on-surface-variant">
                  Seus dados locais continuam protegidos.
                </p>
              </div>
            </div>

            <p className="text-xs text-on-surface-variant bg-surface-container-low p-3 rounded-xl break-words">
              {this.state.message}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={this.handleRecover}
                className="flex-1 h-11 rounded-xl bg-primary text-on-primary font-display text-xs font-bold uppercase tracking-wider hover:bg-primary-fixed transition-colors"
              >
                Tentar Novamente
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-11 px-4 rounded-xl bg-surface-container-high text-on-surface font-display text-xs font-semibold hover:bg-surface-bright transition-colors"
              >
                Recarregar
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
