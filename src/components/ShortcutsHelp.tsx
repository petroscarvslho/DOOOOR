import { useEffect } from 'react';

interface ShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShortcutsHelp({ isOpen, onClose }: ShortcutsHelpProps) {
  const isMac = typeof navigator !== 'undefined' &&
    // navigator.platform is deprecated; prefer userAgentData when available
    (((navigator as any).userAgentData?.platform?.toUpperCase().includes('MAC')) ??
     navigator.platform?.toUpperCase().includes('MAC') ??
     false);
  const modKey = isMac ? 'Cmd' : 'Ctrl';

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shortcuts = [
    { key: `${modKey}+S`, description: 'Salvar atendimento' },
    { key: `${modKey}+P`, description: 'Imprimir' },
    { key: `${modKey}+Z`, description: 'Desfazer (atendimento)' },
    { key: `${modKey}+Shift+Z`, description: 'Refazer (atendimento)' },
    { key: 'Esc', description: 'Fechar painel' },
    { key: '?', description: 'Mostrar atalhos' },
  ];

  return (
    <>
      <div 
        className="shortcuts-overlay"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="shortcuts-panel">
        <div className="shortcuts-header">
          <h2>Atalhos do teclado</h2>
          <button
            className="shortcuts-close"
            onClick={onClose}
            aria-label="Fechar painel de atalhos"
            type="button"
          >
            ✕
          </button>
        </div>

        <table className="shortcuts-table">
          <thead>
            <tr>
              <th>Atalho</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {shortcuts.map((shortcut) => (
              <tr key={shortcut.key}>
                <td className="shortcuts-key">{shortcut.key}</td>
                <td className="shortcuts-description">{shortcut.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
