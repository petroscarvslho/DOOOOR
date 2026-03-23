import { useState } from 'react';
import { type SectionKey } from '../types';

interface TopbarProps {
  activeSectionTitle: string;
  backupStamp: string;
  globalTopFeedback: string;
  importInputRef: React.RefObject<HTMLInputElement | null>;
  onSetActiveSection: (section: SectionKey) => void;
  onExportState: () => void;
  onImportClick: () => void;
  onResetTemplates: () => void;
  onGlobalPrint: () => void;
  onImportState: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function Topbar({
  activeSectionTitle,
  backupStamp,
  globalTopFeedback,
  importInputRef,
  onSetActiveSection,
  onExportState,
  onImportClick,
  onResetTemplates,
  onGlobalPrint,
  onImportState,
}: TopbarProps) {
  const [showTools, setShowTools] = useState(false);

  return (
    <header className="topbar">
      <div className="brand-area">
        <button className="brand-block brand-button" type="button" onClick={() => onSetActiveSection('inicio')}>
          <strong className="brand-prominent">DOR</strong>
          <span className="brand-divider">/</span>
          <span className="brand-context">{activeSectionTitle}</span>
        </button>
      </div>
      <div className="topbar-side">
        {backupStamp ? <span className="backup-stamp">{backupStamp}</span> : null}
        {globalTopFeedback ? <p className="topbar-feedback">{globalTopFeedback}</p> : null}
        <div className="topbar-actions">
          <input
            ref={importInputRef}
            className="hidden-file-input"
            type="file"
            accept="application/json"
            onChange={onImportState}
          />
          <button
            className="ghost-button topbar-tools-toggle"
            type="button"
            onClick={() => setShowTools(!showTools)}
          >
            {showTools ? 'Fechar' : 'Ferramentas'}
          </button>
          {showTools && (
            <div className="topbar-tools-dropdown">
              <button className="ghost-button" type="button" onClick={onExportState}>
                Exportar JSON
              </button>
              <button className="ghost-button" type="button" onClick={onImportClick}>
                Importar JSON
              </button>
              <button className="ghost-button" type="button" onClick={onResetTemplates}>
                Restaurar modelos
              </button>
            </div>
          )}
          <button
            className="primary-button topbar-core-button"
            type="button"
            onClick={onGlobalPrint}
          >
            Imprimir
          </button>
        </div>
      </div>
    </header>
  );
}
