// ⚠ DEAD CODE — Este componente não é importado em nenhum lugar.
// Mantido no disco por EPERM no fs montado. O Vite faz tree-shake.
// NÃO importar este arquivo.

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ClinicalSuggestion, SuggestionType } from '../hooks/useClinicalSuggestions';
import type { SectionKey } from '../types';

interface SuggestionsPanelProps {
  suggestions: ClinicalSuggestion[];
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
}

const TYPE_CONFIG: Record<SuggestionType, { label: string; section: SectionKey; className: string }> = {
  protocolo: { label: 'Protocolo', section: 'protocolos', className: 'suggestion-protocolo' },
  dose: { label: 'Dose', section: 'doses', className: 'suggestion-dose' },
  bloqueio: { label: 'Bloqueio', section: 'bloqueios', className: 'suggestion-bloqueio' },
  instrumento: { label: 'Instrumento', section: 'instrumentos', className: 'suggestion-instrumento' },
  redFlag: { label: 'Red Flag', section: 'referencia', className: 'suggestion-redflag' },
  referencia: { label: 'Referência', section: 'referencia', className: 'suggestion-referencia' },
};

export function SuggestionsPanel({ suggestions, onNavigate }: SuggestionsPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  // Reset dismissed state when the suggestion set changes significantly
  // (new IDs appear that weren't there before = context shift)
  const prevSuggestionIdsRef = useRef('');
  useEffect(() => {
    const currentIds = suggestions.map(s => `${s.type}:${s.id}`).sort().join(',');
    if (prevSuggestionIdsRef.current && currentIds !== prevSuggestionIdsRef.current) {
      setDismissedIds([]);
    }
    prevSuggestionIdsRef.current = currentIds;
  }, [suggestions]);

  const handleDismiss = useCallback((id: string, type: string) => {
    setDismissedIds(prev => [...prev, `${type}:${id}`]);
  }, []);

  const handleNavigate = useCallback((suggestion: ClinicalSuggestion) => {
    const config = TYPE_CONFIG[suggestion.type];
    // For instruments, use the instrument id directly; for others, use a keyword from the title
    const searchTerm = suggestion.type === 'instrumento'
      ? suggestion.id
      : suggestion.title.split(' ').slice(0, 3).join(' ');
    onNavigate?.(config.section, searchTerm);
  }, [onNavigate]);

  // Filter out dismissed suggestions
  const visible = suggestions.filter(s => !dismissedIds.includes(`${s.type}:${s.id}`));

  if (visible.length === 0) return null;

  // Group by type for organized display
  const redFlags = visible.filter(s => s.type === 'redFlag');
  const others = visible.filter(s => s.type !== 'redFlag');

  return (
    <div className="suggestions-panel" role="complementary" aria-label="Sugestões clínicas">
      <button
        type="button"
        className="suggestions-toggle"
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
      >
        <span className="suggestions-toggle-icon">{collapsed ? '▸' : '▾'}</span>
        <span className="suggestions-toggle-label">
          Sugestões
        </span>
        <span className="suggestions-count">{visible.length}</span>
      </button>

      {!collapsed && (
        <div className="suggestions-content">
          {/* Red flags always on top */}
          {redFlags.length > 0 && (
            <div className="suggestions-group suggestions-group-redflag">
              {redFlags.map(s => (
                <div key={`${s.type}:${s.id}`} className="suggestion-chip suggestion-redflag">
                  <div className="suggestion-chip-body">
                    <span className="suggestion-chip-badge">⚠</span>
                    <div className="suggestion-chip-text">
                      <span className="suggestion-chip-title">{s.title}</span>
                      <span className="suggestion-chip-reason">{s.reason}</span>
                    </div>
                  </div>
                  <div className="suggestion-chip-actions">
                    <button
                      type="button"
                      className="suggestion-action-btn"
                      onClick={() => handleNavigate(s)}
                      title="Ver detalhes"
                    >
                      Ver
                    </button>
                    <button
                      type="button"
                      className="suggestion-dismiss-btn"
                      onClick={() => handleDismiss(s.id, s.type)}
                      title="Dispensar"
                      aria-label={`Dispensar sugestão ${s.title}`}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Other suggestions */}
          {others.length > 0 && (
            <div className="suggestions-group">
              {others.map(s => {
                const config = TYPE_CONFIG[s.type];
                return (
                  <div key={`${s.type}:${s.id}`} className={`suggestion-chip ${config.className}`}>
                    <div className="suggestion-chip-body">
                      <span className="suggestion-type-label">{config.label}</span>
                      <div className="suggestion-chip-text">
                        <span className="suggestion-chip-title">{s.title}</span>
                        {s.detail && <span className="suggestion-chip-detail">{s.detail}</span>}
                      </div>
                    </div>
                    <div className="suggestion-chip-actions">
                      <button
                        type="button"
                        className="suggestion-action-btn"
                        onClick={() => handleNavigate(s)}
                        title={`Abrir ${config.label}`}
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        className="suggestion-dismiss-btn"
                        onClick={() => handleDismiss(s.id, s.type)}
                        title="Dispensar"
                        aria-label={`Dispensar sugestão ${s.title}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
