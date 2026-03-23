import { useState } from 'react';
import { referenciaData } from '../data/referencia';

export function ReferenciaSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function toggleExpand(id: string) {
    setExpandedId(expandedId === id ? null : id);
  }

  function getCategoryLabel(categoria: string): string {
    const labels: Record<string, string> = {
      emergencia: 'Emergência',
      checklist: 'Checklist',
      redFlag: 'Red Flag',
      fluxo: 'Fluxo',
    };
    return labels[categoria] || categoria;
  }

  function getCategoryColor(categoria: string): string {
    const colors: Record<string, string> = {
      emergencia: 'category-emergencia',
      checklist: 'category-checklist',
      redFlag: 'category-redflag',
      fluxo: 'category-fluxo',
    };
    return colors[categoria] || '';
  }

  return (
    <div className="clinical-module">
      <div className="module-grid">
        {referenciaData.map((ref) => (
          <div
            key={ref.id}
            className={`module-item ${expandedId === ref.id ? 'expanded' : ''}`}
          >
            <button
              className="module-item-header"
              type="button"
              onClick={() => toggleExpand(ref.id)}
            >
              <div className="module-item-category">
                <span className={`category-badge ${getCategoryColor(ref.categoria)}`}>
                  {getCategoryLabel(ref.categoria)}
                </span>
              </div>
              <div className="module-item-title">{ref.titulo}</div>
              <div className="module-item-indicator">
                {expandedId === ref.id ? '▼' : '▶'}
              </div>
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
