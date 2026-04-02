import { useState, useMemo, useEffect } from 'react';
import { type SectionKey } from '../types';
import { referenciaData } from '../data/referencia';

interface ReferenciaSectionProps {
  pendingSearch?: { section: string; term: string } | null;
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
  onClearPendingSearch?: () => void;
}

const CATEGORY_ORDER = ['emergencia', 'checklist', 'redFlag', 'fluxo', 'instrumento'] as const;

const CATEGORY_LABELS: Record<string, string> = {
  emergencia: 'Emergência',
  checklist: 'Checklist',
  redFlag: 'Red Flag',
  fluxo: 'Fluxo',
  instrumento: 'Instrumento',
};

export function ReferenciaSection({ pendingSearch, onNavigate, onClearPendingSearch }: ReferenciaSectionProps = {}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('');

  useEffect(() => {
    if (pendingSearch?.section === 'referencia' && pendingSearch.term) {
      setSearch(pendingSearch.term);
      onClearPendingSearch?.();
    }
  }, [pendingSearch, onClearPendingSearch]);

  function toggleExpand(id: string) {
    setExpandedId(expandedId === id ? null : id);
  }

  const filteredData = referenciaData.filter(item => {
    const q = search.toLowerCase();
    const matchesSearch = item.titulo.toLowerCase().includes(q) ||
      item.categoria?.toLowerCase().includes(q) ||
      item.alertaDestaque?.toLowerCase().includes(q) ||
      item.itens?.some(i => i.toLowerCase().includes(q));
    const matchesFilter = activeFilter === '' || item.categoria === activeFilter;
    return matchesSearch && matchesFilter;
  });

  // Group filtered items by category
  const groupedData = useMemo(() => {
    const groups: { category: string; label: string; items: typeof filteredData }[] = [];
    for (const cat of CATEGORY_ORDER) {
      const items = filteredData.filter(item => item.categoria === cat);
      if (items.length > 0) {
        groups.push({ category: cat, label: CATEGORY_LABELS[cat] || cat, items });
      }
    }
    return groups;
  }, [filteredData]);

  return (
    <div className="clinical-module">
      <div className="module-search">
        <input
          type="text"
          placeholder="Buscar referência..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="module-search-input"
          aria-label="Buscar referências"
        />
        <span className="module-search-count">{filteredData.length} itens</span>
      </div>
      <div className="module-filter-row" role="tablist">
        <button
          className={`module-filter-pill ${activeFilter === '' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveFilter('')}
          role="tab"
          aria-selected={activeFilter === ''}
        >
          Todos
        </button>
        {CATEGORY_ORDER.map((cat) => (
          <button
            key={cat}
            className={`module-filter-pill ${activeFilter === cat ? 'active' : ''}`}
            type="button"
            onClick={() => setActiveFilter(cat)}
            role="tab"
            aria-selected={activeFilter === cat}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {filteredData.length === 0 && (
        <div className="module-empty-state">
          <div className="module-empty-state-icon" aria-hidden="true">🔍</div>
          <div className="module-empty-state-text">Nenhum resultado encontrado</div>
          <div className="module-empty-state-hint">Tente ajustar o filtro ou termo de busca</div>
        </div>
      )}

      {groupedData.map(group => (
        <div key={group.category} className="module-group">
          <div className="module-group-header">
            <span className="module-group-label">{group.label}</span>
            <span className="module-group-count">{group.items.length}</span>
          </div>
          <div className="module-list">
            {group.items.map((ref) => (
              <div
                key={ref.id}
                className={`list-row ${expandedId === ref.id ? 'list-row-expanded' : ''}`}
              >
                <button
                  className="list-row-header list-row-header-compact"
                  type="button"
                  onClick={() => toggleExpand(ref.id)}
                  aria-expanded={expandedId === ref.id}
                >
                  <span className="list-row-title">{ref.titulo}</span>
                  <span className={`list-row-arrow ${expandedId === ref.id ? 'open' : ''}`}>›</span>
                </button>

                {expandedId === ref.id && (
                  <div className="module-detail">
                    {ref.alertaDestaque && (
                      <div className="module-detail-section">
                        <div className="alert-highlight">
                          <strong>Alerta importante:</strong> {ref.alertaDestaque}
                        </div>
                      </div>
                    )}

                    <div className="module-detail-section">
                      {ref.categoria === 'fluxo' ? (
                        <div className="fluxo-content">
                          {ref.itens.map((item, idx) => {
                            if (item === '') return <br key={idx} />;
                            return (
                              <div key={idx} className="fluxo-line">
                                {item}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <ul className="reference-list">
                          {ref.itens.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {ref.categoria === 'instrumento' && (
                      <div className="module-detail-section">
                        <button
                          className="primary-button"
                          type="button"
                          onClick={() => {
                            const searchTerm = ref.id.replace(/^instrumento-/, '');
                            onNavigate?.('instrumentos', searchTerm);
                          }}
                        >
                          Abrir no módulo Instrumentos
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="module-footer-disclaimer">
        Este conteúdo é referência operacional. Toda conduta deve ser individualizada conforme o contexto clínico.
      </div>
    </div>
  );
}

export default ReferenciaSection;
