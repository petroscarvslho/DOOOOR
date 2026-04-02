import { useState, useMemo, useEffect, useCallback } from 'react';
import { type SectionKey } from '../types';
import { dosesData } from '../data/doses';
import { protocolosData } from '../data/protocolos';

interface DosesSectionProps {
  pendingSearch?: { section: string; term: string } | null;
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
  onClearPendingSearch?: () => void;
}

/* ── Color per category for visual grouping ── */
const CATEGORY_COLORS: Record<string, string> = {
  'Analgésicos':         '#2563eb',  // blue
  'AINEs':               '#0891b2',  // cyan
  'Opioides':            '#d44a4a',  // red
  'Antidepressivos':     '#7c3aed',  // purple
  'Anticonvulsivantes':  '#c4903a',  // amber
  'Anestésicos locais':  '#059669',  // green
  'Triptanos/Cefaleia':  '#be185d',  // pink
  'Outros':              '#64748b',  // slate
};

function getCategoryForClass(classe: string): string {
  for (const [cat, classes] of Object.entries(DOSE_CATEGORIES)) {
    if (classes.includes(classe)) return cat;
  }
  // Fallback: fuzzy match
  const lower = classe.toLowerCase();
  if (lower.includes('analgésico') && !lower.includes('aine')) return 'Analgésicos';
  if (lower.includes('aine')) return 'AINEs';
  if (lower.includes('opioide')) return 'Opioides';
  if (lower.includes('antidepressivo') || lower.includes('isrn')) return 'Antidepressivos';
  if (lower.includes('anticonvulsivante') || lower.includes('gabapentinoide')) return 'Anticonvulsivantes';
  if (lower.includes('anestésico')) return 'Anestésicos locais';
  if (lower.includes('triptano') || lower.includes('cefaleia') || lower.includes('5-ht')) return 'Triptanos/Cefaleia';
  return 'Outros';
}

const DOSE_CATEGORIES: Record<string, string[]> = {
  'Analgésicos': [
    'Analgésico central',
    'Analgésico-antipirético',
    'AINE / Antiagregante',
  ],
  'AINEs': [
    'AINE não seletivo',
    'AINE seletivo COX-2',
  ],
  'Opioides': [
    'Opioide fraco',
    'Opioide fraco (pró-fármaco)',
    'Opioide moderado + noradrenalina',
    'Opioide fraco + ISRN (inibição monoaminas)',
    'Opioide forte',
    'Opioide forte (agonista μ)',
    'Opioide forte (agonista parcial μ)',
    'Opioide forte (agonista μ, NMDA)',
  ],
  'Antidepressivos': [
    'Antidepressivo tricíclico',
    'Antidepressivo tricíclico (metabolito ativo)',
    'Inibidor recaptação serotonina-noradrenalina (ISRN)',
  ],
  'Anticonvulsivantes': [
    'Anticonvulsivante',
    'Anticonvulsivante (GABA, HDAC)',
    'Anticonvulsivante (múltiplos mecanismos)',
    'Gabapentinoide (ligando α2δ)',
  ],
  'Anestésicos locais': [
    'Anestésico local (amida)',
    'Anestésico local (amida, enantiômero S)',
    'Anestésico local (éster)',
    'Anestésico local tópico',
    'Anestésico/Adjuvante (antagonista NMDA)',
  ],
  'Triptanos/Cefaleia': [
    'Agonista 5-HT1B/1D (Tripitano)',
    'Profilático cefaleia (antagonista AT1)',
    'Profilático cefaleia (bloqueador canal cálcio)',
    'Profilático cefaleia em salvas (bloqueador canal cálcio)',
    'Beta-bloqueador não seletivo',
    'Anticorpo monoclonal',
    'Antiemético (antagonista dopamina periférica)',
    'Antiemético (antagonista dopamina)',
  ],
  'Outros': [
    'Agente dessensibilizante tópico',
    'Agente dessensibilizante tópico de alta dose',
    'Adjuvante / Neuroprotector',
    'Corticosteróide',
    'Corticosteróide sistêmico',
    'Relaxante muscular central',
    'Relaxante muscular (agonista GABA-B)',
    'Relaxante muscular (agonista α2-adrenérgico)',
    'Bifosfonato',
    'Osmoterapia / Proloterapia',
    'Tampão',
  ],
};

export function DosesSection({ pendingSearch, onNavigate, onClearPendingSearch }: DosesSectionProps = {}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('');

  useEffect(() => {
    if (pendingSearch?.section === 'doses' && pendingSearch.term) {
      setSearch(pendingSearch.term);
      onClearPendingSearch?.();
    }
  }, [pendingSearch, onClearPendingSearch]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  }, []);

  function findProtocolsUsingMedication(medicineName: string): string[] {
    return protocolosData
      .filter(p => p.relacionados.some(rel => rel.toLowerCase().includes(medicineName.toLowerCase())))
      .map(p => p.id);
  }

  const filteredData = useMemo(() => {
    return dosesData.filter(item => {
      const q = search.toLowerCase();
      const matchesSearch = item.nome.toLowerCase().includes(q) ||
        item.classe?.toLowerCase().includes(q) ||
        item.usos?.toLowerCase().includes(q) ||
        item.doseResumo?.toLowerCase().includes(q) ||
        item.cautela?.toLowerCase().includes(q);

      let matchesFilter = true;
      if (activeFilter !== '') {
        const classesInCategory = DOSE_CATEGORIES[activeFilter] || [];
        matchesFilter = classesInCategory.includes(item.classe);
      }

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  return (
    <div className="clinical-module">
      <div className="module-search">
        <input
          type="text"
          placeholder="Buscar medicamento..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="module-search-input"
          aria-label="Buscar medicamentos"
        />
        <span className="module-search-count">{filteredData.length} itens</span>
      </div>
      <div className="module-filter-row" role="tablist">
        <button
          className={`module-filter-pill ${activeFilter === '' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveFilter('')}
          aria-label={`Filtrar por Todos${activeFilter === '' ? ' (ativo)' : ''}`}
          role="tab"
          aria-selected={activeFilter === ''}
        >
          Todos
        </button>
        {Object.keys(DOSE_CATEGORIES).map((category) => (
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
      <div className="dose-legend">
        {Object.entries(CATEGORY_COLORS).map(([cat, col]) => (
          <span key={cat} className="dose-legend-item">
            <span className="dose-color-dot" style={{ background: col }} aria-hidden="true" />
            {cat}
          </span>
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
        {filteredData.map((dose) => {
          const cat = getCategoryForClass(dose.classe);
          const color = CATEGORY_COLORS[cat] || '#64748b';
          return (
          <div
            key={dose.id}
            className={`list-row ${expandedId === dose.id ? 'list-row-expanded' : ''}`}
            style={{ '--dose-color': color } as React.CSSProperties}
          >
            <button
              className="list-row-header dose-row-header"
              type="button"
              onClick={() => toggleExpand(dose.id)}
              aria-expanded={expandedId === dose.id}
              aria-label={`${dose.nome} — ${expandedId === dose.id ? 'recolher' : 'expandir'}`}
            >
              <span className="dose-color-dot" style={{ background: color }} aria-hidden="true" />
              <span className="list-row-title">{dose.nome}</span>
              <span className="list-row-desc">{dose.usos}</span>
              <span className={`list-row-arrow ${expandedId === dose.id ? 'open' : ''}`}>›</span>
            </button>

            {expandedId === dose.id && (
              <div className="module-detail">
                <div className="module-detail-section">
                  <h4>Dose resumida</h4>
                  <div className="module-detail-highlight">
                    <p className="m-0 text-base font-medium" style={{ color: '#1e293b' }}>{dose.doseResumo}</p>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Apresentação</h4>
                  <p>{dose.apresentacao}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Usos</h4>
                  <p>{dose.usos}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Diluição padrão</h4>
                  <div className="module-detail-highlight">
                    <p className="m-0" style={{ fontSize: '0.9rem', color: '#334155' }}>{dose.diluicaoPadrao}</p>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Cautela</h4>
                  <div className="module-detail-warning">
                    {dose.cautela}
                  </div>
                </div>

                {dose.nnt && (
                  <div className="module-detail-section">
                    <div className="dose-nnt-row">
                      <span>NNT:</span>
                      <span className="dose-nnt-badge" aria-label="Number Needed to Treat — menor valor = melhor evidência">
                        {dose.nnt}
                      </span>
                    </div>
                  </div>
                )}

                <div className="module-detail-section">
                  <h4>Observação</h4>
                  <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{dose.observacao}</p>
                </div>

                {(() => {
                  const protocolIds = findProtocolsUsingMedication(dose.nome);
                  return protocolIds.length > 0 && (
                    <div className="module-crosslink-section">
                      <div className="module-crosslink-title">Protocolos que usam</div>
                      <div className="module-crosslink-pills">
                        {protocolIds.map((protId) => {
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

export default DosesSection;
