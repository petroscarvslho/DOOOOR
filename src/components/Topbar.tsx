import { memo, useState, useEffect, useRef } from 'react';
import { type SectionKey } from '../types';

interface TopbarProps {
  activeSectionTitle: string;
  backupStamp: string;
  globalTopFeedback: string;
  importInputRef: React.RefObject<HTMLInputElement | null>;
  patientName?: string;
  lastSavedAt?: number | null;
  onSetActiveSection: (section: SectionKey) => void;
  onExportState: () => void;
  onImportClick: () => void;
  onResetTemplates: () => void;
  onResetApp: () => void;
  onGlobalPrint: () => void;
  onImportState: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onShowShortcuts?: () => void;
  onMenuToggle?: () => void;
}

export const Topbar = memo(function Topbar({
  activeSectionTitle,
  backupStamp,
  globalTopFeedback,
  importInputRef,
  patientName,
  lastSavedAt,
  onSetActiveSection,
  onExportState,
  onImportClick,
  onResetTemplates,
  onResetApp,
  onGlobalPrint,
  onImportState,
  onShowShortcuts,
  onMenuToggle,
}: TopbarProps) {
  const [showTools, setShowTools] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuItemsRef = useRef<HTMLButtonElement[]>([]);
  const saveIndicatorTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowTools(false);
        setFocusedIndex(-1);
      }
    }

    if (showTools) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showTools]);

  useEffect(() => {
    if (lastSavedAt) {
      clearTimeout(saveIndicatorTimerRef.current);
      setShowSaveIndicator(true);
      saveIndicatorTimerRef.current = setTimeout(() => {
        setShowSaveIndicator(false);
      }, 2000);
    }
    return () => clearTimeout(saveIndicatorTimerRef.current);
  }, [lastSavedAt]);

  const handleMenuKeyDown = (e: React.KeyboardEvent) => {
    if (!showTools) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setShowTools(false);
      setFocusedIndex(-1);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => {
        const nextIndex = prev < menuItemsRef.current.length - 1 ? prev + 1 : 0;
        menuItemsRef.current[nextIndex]?.focus();
        return nextIndex;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => {
        const nextIndex = prev > 0 ? prev - 1 : menuItemsRef.current.length - 1;
        menuItemsRef.current[nextIndex]?.focus();
        return nextIndex;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      menuItemsRef.current[focusedIndex]?.click();
    }
  };

  return (
    <header className="topbar" role="banner">
      <button
        className="topbar-hamburger"
        type="button"
        onClick={onMenuToggle}
        aria-label="Abrir menu"
        title="Menu"
      >
        ☰
      </button>
      <div className="brand-area">
        <button className="brand-block brand-button" type="button" onClick={() => onSetActiveSection('inicio')} aria-label="Voltar para página inicial">
          <strong className="brand-prominent">DOR</strong>
          <span className="brand-divider">|</span>
          <span className="brand-context">{activeSectionTitle}{ patientName ? ` — ${patientName}` : ''}</span>
        </button>
      </div>
      <div className="topbar-side">
        {backupStamp ? <span className="backup-stamp" aria-label={`Última sincronização: ${backupStamp}`}>{backupStamp}</span> : null}
        {showSaveIndicator && <span className="save-indicator" role="status" aria-live="polite">Salvo ✓</span>}
        {globalTopFeedback ? <p className="topbar-feedback" role="status" aria-live="polite">{globalTopFeedback}</p> : null}
        <div className="topbar-actions">
          <input
            ref={importInputRef}
            className="hidden-file-input"
            type="file"
            accept="application/json"
            onChange={onImportState}
            aria-label="Importar arquivo JSON"
          />
          <button
            className="ghost-button topbar-tools-toggle"
            type="button"
            onClick={() => setShowTools(!showTools)}
            aria-label="Abrir menu de ferramentas"
            aria-expanded={showTools}
            aria-haspopup="menu"
          >
            {showTools ? 'Fechar' : 'Ferramentas'}
          </button>
          {showTools && (
            <div
              className="topbar-tools-dropdown"
              ref={dropdownRef}
              role="menu"
              aria-label="Menu de ferramentas"
              onKeyDown={handleMenuKeyDown}
            >
              <button
                className="ghost-button"
                type="button"
                role="menuitem"
                onClick={onExportState}
                ref={(el) => {
                  if (el) menuItemsRef.current[0] = el;
                }}
              >
                Exportar JSON
              </button>
              <button
                className="ghost-button"
                type="button"
                role="menuitem"
                onClick={onImportClick}
                ref={(el) => {
                  if (el) menuItemsRef.current[1] = el;
                }}
              >
                Importar JSON
              </button>
              <button
                className="ghost-button"
                type="button"
                role="menuitem"
                onClick={onResetTemplates}
                ref={(el) => {
                  if (el) menuItemsRef.current[2] = el;
                }}
              >
                Restaurar modelos
              </button>
              <button
                className="ghost-button"
                type="button"
                role="menuitem"
                onClick={() => { onResetApp(); setShowTools(false); }}
                ref={(el) => {
                  if (el) menuItemsRef.current[3] = el;
                }}
              >
                Limpar dados locais
              </button>
              <button
                className="ghost-button"
                type="button"
                role="menuitem"
                onClick={onGlobalPrint}
                ref={(el) => {
                  if (el) menuItemsRef.current[4] = el;
                }}
              >
                Imprimir
              </button>
            </div>
          )}
          <button
            className="ghost-button shortcut-help-btn text-xs"
            type="button"
            onClick={onShowShortcuts}
            aria-label="Mostrar atalhos do teclado"
            title="Atalhos (ou pressione ?)"
          >
            ?
          </button>
        </div>
      </div>
    </header>
  );
});
