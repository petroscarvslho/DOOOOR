import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  showDetails: boolean;
}

function getFriendlyMessage(error: Error): string {
  const msg = error.message.toLowerCase();
  if (msg.includes('loading chunk') || msg.includes('failed to fetch') || msg.includes('dynamically imported module')) {
    return 'Falha ao carregar módulo. Verifique sua conexão e recarregue a página.';
  }
  if (msg.includes('localstorage') || msg.includes('quota')) {
    return 'Erro ao acessar armazenamento local. Tente limpar o cache do navegador.';
  }
  if (msg.includes('cannot read prop') || msg.includes('undefined')) {
    return 'Dados corrompidos. Exporte seu backup e recarregue a página.';
  }
  return 'Erro inesperado. Tente recarregar a página.';
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, showDetails: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, showDetails: false };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[DOR] ErrorBoundary caught:', error);
    console.error('[DOR] Error info:', errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, showDetails: false });
  };

  handleReload = () => {
    window.location.reload();
  };

  toggleDetails = () => {
    this.setState(prev => ({ showDetails: !prev.showDetails }));
  };

  handleExport = () => {
    try {
      const data = window.localStorage.getItem('dor.local.attendance.v1');
      if (!data) {
        this.setState({ error: new Error('Nenhum dado encontrado para exportar') });
        return;
      }

      const blob = new Blob([data], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = `dor-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('[DOR] Export failed:', error);
    }
  };

  render() {
    if (this.state.hasError) {
      const friendlyMsg = this.state.error ? getFriendlyMessage(this.state.error) : 'Algo deu errado. Recarregue a página.';
      return (
        <div className="error-boundary-fallback">
          <h2>Oops, algo não funcionou</h2>
          <p>{friendlyMsg}</p>
          {this.state.error && (
            <details style={{ marginTop: '16px', marginBottom: '16px' }}>
              <summary style={{ cursor: 'pointer', fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
                Detalhes técnicos
              </summary>
              <p className="text-sm text-slate-500" style={{ maxWidth: '600px', paddingLeft: '16px', marginTop: '8px', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {this.state.error.message}
              </p>
            </details>
          )}
          <div className="error-boundary-actions">
            <button className="primary-button" onClick={this.handleReload}>
              Recarregar
            </button>
            <button className="secondary-button" onClick={this.handleReset}>
              Tentar novamente
            </button>
            <button className="secondary-button" onClick={this.handleExport}>
              Exportar backup
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
