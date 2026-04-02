import { useState, useMemo, useEffect, useCallback } from 'react';
import { type SectionKey } from '../types';
import { bloqueiosData } from '../data/bloqueios';
import { protocolosData } from '../data/protocolos';
import { dosesData } from '../data/doses';

interface BloqueiosSectionProps {
  pendingSearch?: { section: string; term: string } | null;
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
  onClearPendingSearch?: () => void;
}

function shortRegionLabel(regiao: string): string {
  const lower = regiao.toLowerCase();
  if (lower.includes('generalizado')) return 'Pontos-gatilho';
  if (lower.includes('faceta') || lower.includes('ramo medial')) return 'Faceta / RFL';
  if (lower.includes('ganglião') || lower.includes('gânglios')) return 'Simpático';
  if (lower.includes('enteses') || lower.includes('articulações e enteses')) return 'Articulações';
  if (lower.includes('diversos')) return 'Periféricos';
  if (lower === 'coluna (lombar, torácica ou cervical)') return 'Coluna geral';
  if (lower === 'coluna (lombar ou cervical)') return 'Epidural';
  if (lower === 'coluna lombar') return 'Lombar';
  if (lower === 'coluna cervical') return 'Cervical';
  if (lower === 'coluna') return 'Coluna';
  if (lower.includes('sacroilíaca')) return 'Sacroilíaca';
  if (lower.includes('occipital')) return 'Occipital';
  if (lower.includes('supraescapular') || lower.includes('ombro') || lower.includes('glenoumeral') || lower.includes('subacromial')) return 'Ombro';
  if (lower.includes('glúteo') && lower.includes('sacra')) return 'Glúteo';
  if (lower.includes('virilha') || lower.includes('inguinal')) return 'Inguinal';
  if (lower.includes('lateral coxa')) return 'Coxa lateral';
  if (lower === 'crânio') return 'Crânio';
  // Short enough already
  return regiao;
}

export function BloqueiosSection({ pendingSearch, onNavigate, onClearPendingSearch }: BloqueiosSectionProps = {}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  useEffect(() => {
    if (pendingSearch?.section === 'bloqueios' && pendingSearch.term) {
      setSearch(pendingSearch.term);
      onClearPendingSearch?.();
    }
  }, [pendingSearch, onClearPendingSearch]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  }, []);

  function extractDoseReferences(text: string): string[] {
    const doses: string[] = [];
    dosesData.forEach(d => {
      const medicineNames = [d.nome.toLowerCase(), ...d.classe.toLowerCase().split(/[,;]/g).map(s => s.trim())];
      if (medicineNames.some(name => text.toLowerCase().includes(name))) {
        doses.push(d.id);
      }
    });
    return [...new Set(doses)];
  }

  const uniqueRegions = useMemo(() => {
    const seen = new Set<string>();
    const labels: string[] = [];
    for (const item of bloqueiosData) {
      const label = shortRegionLabel(item.regiao);
      if (label && !seen.has(label)) {
        seen.add(label);
        labels.push(label);
      }
    }
    return labels.sort();
  }, []);

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    const filtered = bloqueiosData.filter(item => {
      const matchesSearch = (
        item.titulo.toLowerCase().includes(q) ||
        item.regiao?.toLowerCase().includes(q) ||
        item.indicacao?.toLowerCase().includes(q) ||
        item.alvo?.toLowerCase().includes(q) ||
        item.alertas?.some(a => a.toLowerCase().includes(q))
      );
      const matchesFilter = !activeFilter || shortRegionLabel(item.regiao) === activeFilter;
      return matchesSearch && matchesFilter;
    });
    return filtered.sort((a, b) => {
      const regionA = shortRegionLabel(a.regiao);
      const regionB = shortRegionLabel(b.regiao);
      if (regionA !== regionB) return regionA.localeCompare(regionB, 'pt-BR');
      return a.titulo.localeCompare(b.titulo, 'pt-BR');
    });
  }, [search, activeFilter]);

  return (
    <div className="clinical-module">
      <div className="module-search">
        <input
          type="text"
          placeholder="Buscar bloqueio..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="module-search-input"
          aria-label="Buscar bloqueios"
        />
        <span className="module-search-count">{filteredData.length} itens</span>
      </div>

      <div className="module-filter-row" role="tablist">
        <button
          className={`module-filter-pill ${!activeFilter ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveFilter(null)}
          aria-label={`Filtrar por Todas as regiões${!activeFilter ? ' (ativo)' : ''}`}
          role="tab"
          aria-selected={!activeFilter}
        >
          Todas as regiões
        </button>
        {uniqueRegions.map(label => (
          <button
            key={label}
            className={`module-filter-pill ${activeFilter === label ? 'active' : ''}`}
            type="button"
            onClick={() => setActiveFilter(label)}
            aria-label={`Filtrar por ${label}${activeFilter === label ? ' (ativo)' : ''}`}
            role="tab"
            aria-selected={activeFilter === label}
          >
            {label}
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
        {filteredData.map((bloqueio) => (
          <div
            key={bloqueio.id}
            className={`list-row ${expandedId === bloqueio.id ? 'list-row-expanded' : ''}`}
          >
            <button
              className="list-row-header"
              type="button"
              onClick={() => toggleExpand(bloqueio.id)}
              aria-expanded={expandedId === bloqueio.id}
              aria-label={`${bloqueio.titulo} — ${expandedId === bloqueio.id ? 'recolher' : 'expandir'}`}
            >
              <span className="list-row-category">{shortRegionLabel(bloqueio.regiao)}</span>
              <span className="list-row-title">{bloqueio.titulo}</span>
              <span className="list-row-desc">{bloqueio.indicacao}</span>
              <span className={`list-row-arrow ${expandedId === bloqueio.id ? 'open' : ''}`}>›</span>
            </button>

            {expandedId === bloqueio.id && (
              <div className="module-detail">
                <div className="module-detail-section">
                  <h4>Indicação / Contraindicação</h4>
                  <div className="module-detail-side-by-side">
                    <div className="module-detail-side-by-side-item usar">
                      <h5>Indicação</h5>
                      <p>{bloqueio.indicacao}</p>
                    </div>
                    <div className="module-detail-side-by-side-item evitar">
                      <h5>Contraindicação</h5>
                      <p>{bloqueio.contraindicacao}</p>
                    </div>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Técnica</h4>
                  <div className="module-detail-grid">
                    <div className="module-detail-grid-item">
                      <span className="module-detail-label">Posição</span>
                      <span className="module-detail-value">{bloqueio.posicao}</span>
                    </div>
                    <div className="module-detail-grid-item">
                      <span className="module-detail-label">Alvo</span>
                      <span className="module-detail-value">{bloqueio.alvo}</span>
                    </div>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Material e Solução</h4>
                  <div className="module-detail-grid-item" style={{ marginBottom: '0.5rem' }}>
                    <span className="module-detail-label">Material</span>
                    <span className="module-detail-value">{bloqueio.material}</span>
                  </div>
                  <div className="module-detail-highlight">
                    <div style={{ marginBottom: '0.4rem' }}>
                      <span className="module-detail-label d-block">Solução + Volume</span>
                      <span className="module-detail-value d-block text-base font-medium">{bloqueio.solucao}</span>
                      <span className="module-detail-value d-block">{bloqueio.volume}</span>
                    </div>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Observações</h4>
                  <p className="text-sm text-slate-500">{bloqueio.observacoes}</p>
                </div>

                {bloqueio.alertas.length > 0 && (
                  <div className="module-detail-section">
                    <h4>Alertas</h4>
                    <div className="module-detail-warning">
                      <ul className="m-0" style={{ paddingLeft: '1.2rem' }}>
                        {bloqueio.alertas.map((alerta, idx) => (
                          <li key={idx} className="text-sm mb-2" style={{ color: '#92400e' }}>{alerta}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {(() => {
                  const medicationRefs = extractDoseReferences(bloqueio.solucao);
                  const hasRelated = bloqueio.protocolosRelacionados.length > 0 || medicationRefs.length > 0;
                  return hasRelated && (
                    <>
                      {bloqueio.protocolosRelacionados.length > 0 && (
                        <div className="module-crosslink-section">
                          <div className="module-crosslink-title">Protocolos relacionados</div>
                          <div className="module-crosslink-pills">
                            {bloqueio.protocolosRelacionados.map((protId) => {
                              const protocol = protocolosData.find((p) => p.id === protId);
                              return protocol ? (
                                <button
                                  key={protId}
                                  className="module-crosslink-pill"
                                  type="button"
                                  onClick={() => onNavigate?.('protocolos', protId)}
                                >
                                  {protocol.titulo}
                                </button>
                              ) : (
                                <button
                                  key={protId}
                                  className="module-crosslink-pill"
                                  type="button"
                                  onClick={() => onNavigate?.('protocolos', protId)}
                                >
                                  {protId}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {medicationRefs.length > 0 && (
                        <div className="module-crosslink-section">
                          <div className="module-crosslink-title">Medicações utilizadas</div>
                          <div className="module-crosslink-pills">
                            {medicationRefs.map((doseId) => {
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
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="module-footer-disclaimer">
        Este conteúdo é referência operacional. Toda conduta deve ser individualizada conforme o contexto clínico.
      </div>
    </div>
  );
}

export default BloqueiosSection;
