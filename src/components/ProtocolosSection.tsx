import { useState, useMemo, useEffect, useCallback } from 'react';
import { type SectionKey } from '../types';
import { protocolosData } from '../data/protocolos';
import { bloqueiosData } from '../data/bloqueios';
import { dosesData } from '../data/doses';
import { instrumentosData } from '../data/instrumentos';

interface ProtocolosSectionProps {
  pendingSearch?: { section: string; term: string } | null;
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
  onClearPendingSearch?: () => void;
}

function getCategoryFromProtocol(title: string, id: string): string {
  const lower = title.toLowerCase() + id.toLowerCase();

  if (lower.includes('coluna') || lower.includes('lombalgia') || lower.includes('radiculopatia') || lower.includes('estenose')) {
    return 'Coluna';
  }
  if (lower.includes('cefaleia') || lower.includes('migranea') || lower.includes('migrânea')) {
    return 'Cefaleia';
  }
  if (lower.includes('neuropática') || lower.includes('neuropatica') || lower.includes('neuropatia') || lower.includes('crps')) {
    return 'Neuropática';
  }
  if (lower.includes('fibromialgia') || lower.includes('miofascial') || lower.includes('nocioplastica') || lower.includes('nocioplástica')) {
    return 'Musculoesquelética';
  }
  if (lower.includes('posoperatoria') || lower.includes('pós-operatoria') || lower.includes('pós-operatória') || lower.includes('perioperatório')) {
    return 'Perioperatório';
  }
  if (lower.includes('sacroiliaca') || lower.includes('sacroilíaca')) {
    return 'Articular';
  }

  return 'Outros';
}

export function ProtocolosSection({ pendingSearch, onNavigate, onClearPendingSearch }: ProtocolosSectionProps = {}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  useEffect(() => {
    if (pendingSearch?.section === 'protocolos' && pendingSearch.term) {
      setSearch(pendingSearch.term);
      onClearPendingSearch?.();
    }
  }, [pendingSearch, onClearPendingSearch]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  }, []);

  function parseCrosslinks(text: string): { bloqueios: string[]; doses: string[]; instrumentos: string[] } {
    const bloqueios: string[] = [];
    const doses: string[] = [];
    const instrumentos: string[] = [];
    const lowerText = text.toLowerCase();

    bloqueiosData.forEach(b => {
      if (lowerText.includes(b.id.replace(/-/g, ' '))) {
        bloqueios.push(b.id);
      }
    });

    dosesData.forEach(d => {
      const medicineNames = [d.nome.toLowerCase(), ...d.classe.toLowerCase().split(/[,;]/g).map(s => s.trim())];
      if (medicineNames.some(name => lowerText.includes(name))) {
        doses.push(d.id);
      }
    });

    // Detect instruments by abbreviation (DN4, PHQ-9, GAD-7, PCS, CSI, PGIC)
    instrumentosData.forEach(i => {
      const names = [i.nome.toLowerCase(), i.nomeCompleto.toLowerCase()];
      if (names.some(name => lowerText.includes(name))) {
        instrumentos.push(i.id);
      }
    });

    return {
      bloqueios: [...new Set(bloqueios)],
      doses: [...new Set(doses)],
      instrumentos: [...new Set(instrumentos)]
    };
  }

  const uniqueCategories = useMemo(() => {
    const categories = protocolosData
      .map(item => getCategoryFromProtocol(item.titulo, item.id))
      .filter((category, index, self) => self.indexOf(category) === index)
      .sort();
    return categories;
  }, []);

  const filteredData = protocolosData.filter(item => {
    const q = search.toLowerCase();
    const matchesSearch = (
      item.titulo.toLowerCase().includes(q) ||
      item.objetivo?.toLowerCase().includes(q) ||
      item.quandoUsar?.toLowerCase().includes(q) ||
      item.quandoEvitar?.toLowerCase().includes(q) ||
      item.alertas?.some(a => a.toLowerCase().includes(q)) ||
      item.passoAPasso?.some(p => p.toLowerCase().includes(q))
    );
    const itemCategory = getCategoryFromProtocol(item.titulo, item.id);
    const matchesFilter = !activeFilter || itemCategory === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="clinical-module">
      <div className="module-search">
        <input
          type="text"
          placeholder="Buscar protocolo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="module-search-input"
          aria-label="Buscar protocolos"
        />
        <span className="module-search-count">{filteredData.length} itens</span>
      </div>

      <div className="module-filter-row" role="tablist">
        <button
          className={`module-filter-pill ${!activeFilter ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveFilter(null)}
          aria-label={`Filtrar por Todas as categorias${!activeFilter ? ' (ativo)' : ''}`}
          role="tab"
          aria-selected={!activeFilter}
        >
          Todas as categorias
        </button>
        {uniqueCategories.map(category => (
          <button
            key={category}
            className={`module-filter-pill ${activeFilter === category ? 'active' : ''}`}
            type="button"
            onClick={() => setActiveFilter(category)}
            aria-label={`Filtrar por ${category}${activeFilter === category ? ' (ativo)' : ''}`}
            role="tab"
            aria-selected={activeFilter === category}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="module-list">
        {filteredData.length === 0 && (
          <div className="module-empty-state">
            <div className="module-empty-state-icon" aria-hidden="true">🔍</div>
            <div className="module-empty-state-text">Nenhum resultado encontrado</div>
            <div className="module-empty-state-hint">Tente ajustar o filtro ou termo de busca</div>
          </div>
        )}
        {filteredData.map((protocol) => {
          const category = getCategoryFromProtocol(protocol.titulo, protocol.id);
          return (
          <div
            key={protocol.id}
            className={`list-row ${expandedId === protocol.id ? 'list-row-expanded' : ''}`}
          >
            <button
              className="list-row-header"
              type="button"
              onClick={() => toggleExpand(protocol.id)}
              aria-expanded={expandedId === protocol.id}
            >
              <span className="list-row-category">{category}</span>
              <span className="list-row-title">{protocol.titulo}</span>
              <span className="list-row-desc">{protocol.objetivo}</span>
              <span className={`list-row-arrow ${expandedId === protocol.id ? 'open' : ''}`}>›</span>
            </button>

            {expandedId === protocol.id && (
              <div className="module-detail">
                <div className="module-detail-section">
                  <h4>Objetivo</h4>
                  <div className="module-detail-info-box">
                    {protocol.objetivo}
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Quando usar / Quando evitar</h4>
                  <div className="module-detail-side-by-side">
                    <div className="module-detail-side-by-side-item usar">
                      <h5>Quando usar</h5>
                      <p>{protocol.quandoUsar}</p>
                    </div>
                    <div className="module-detail-side-by-side-item evitar">
                      <h5>Quando evitar</h5>
                      <p>{protocol.quandoEvitar}</p>
                    </div>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Passo a passo</h4>
                  <ol className="module-steps-list">
                    {protocol.passoAPasso.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                {protocol.alertas.length > 0 && (
                  <div className="module-detail-section">
                    <h4>Alertas</h4>
                    <div className="module-detail-warning">
                      <ul className="m-0" style={{ paddingLeft: '1.2rem' }}>
                        {protocol.alertas.map((alerta, idx) => (
                          <li key={idx} className="text-sm mb-2" style={{ color: '#92400e' }}>{alerta}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {(() => {
                  const crosslinks = parseCrosslinks(protocol.relacionados.join(' ') + ' ' + protocol.titulo + ' ' + protocol.objetivo + ' ' + protocol.passoAPasso.join(' '));
                  const hasRelated = protocol.relacionados.length > 0 || crosslinks.bloqueios.length > 0 || crosslinks.doses.length > 0 || crosslinks.instrumentos.length > 0;
                  return hasRelated && (
                    <div className="module-crosslink-section">
                      <div className="module-crosslink-title">Módulos relacionados</div>
                      <div className="module-crosslink-pills">
                        {protocol.relacionados.map((relId) => {
                          const relProtocol = protocolosData.find((p) => p.id === relId);
                          return relProtocol ? (
                            <button
                              key={relId}
                              className="module-crosslink-pill"
                              type="button"
                              onClick={() => toggleExpand(relId)}
                            >
                              {relProtocol.titulo}
                            </button>
                          ) : null;
                        })}
                        {crosslinks.bloqueios.map((bloqueioId) => {
                          const bloqueio = bloqueiosData.find((b) => b.id === bloqueioId);
                          return bloqueio ? (
                            <button
                              key={bloqueioId}
                              className="module-crosslink-pill module-crosslink-pill-bloqueio"
                              type="button"
                              onClick={() => onNavigate?.('bloqueios', bloqueioId)}
                            >
                              {bloqueio.titulo}
                            </button>
                          ) : null;
                        })}
                        {crosslinks.doses.map((doseId) => {
                          const dose = dosesData.find((d) => d.id === doseId);
                          return dose ? (
                            <button
                              key={doseId}
                              className="module-crosslink-pill module-crosslink-pill-dose"
                              type="button"
                              onClick={() => onNavigate?.('doses', doseId)}
                            >
                              {dose.nome}
                            </button>
                          ) : null;
                        })}
                        {crosslinks.instrumentos.map((instrumentoId) => {
                          const instrumento = instrumentosData.find((i) => i.id === instrumentoId);
                          return instrumento ? (
                            <button
                              key={instrumentoId}
                              className="module-crosslink-pill module-crosslink-pill-instrumento"
                              type="button"
                              onClick={() => onNavigate?.('instrumentos', instrumentoId)}
                            >
                              {instrumento.nome}
                            </button>
                          ) : null;
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
          );
        })}
      </div>

      <div className="module-footer-disclaimer">
        Este conteúdo é referência operacional. Toda conduta deve ser individualizada conforme o contexto clínico.
      </div>
    </div>
  );
}

export default ProtocolosSection;
