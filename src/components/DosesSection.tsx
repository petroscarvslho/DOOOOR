import { useState } from 'react';
import { dosesData } from '../data/doses';

export function DosesSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function toggleExpand(id: string) {
    setExpandedId(expandedId === id ? null : id);
  }

  return (
    <div className="clinical-module">
      <div className="module-grid">
        {dosesData.map((dose) => (
          <div
            key={dose.id}
            className={`module-item ${expandedId === dose.id ? 'expanded' : ''}`}
          >
            <button
              className="module-item-header"
              type="button"
              onClick={() => toggleExpand(dose.id)}
            >
              <div className="module-item-title">{dose.nome}</div>
              <div className="module-item-copy">{dose.classe}</div>
              <div className="module-item-indicator">
                {expandedId === dose.id ? '▼' : '▶'}
              </div>
            </button>

            {expandedId === dose.id && (
              <div className="module-detail">
                <div className="module-detail-section">
                  <h4>Apresentação</h4>
                  <p>{dose.apresentacao}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Usos</h4>
                  <p>{dose.usos}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Dose resumida</h4>
                  <p className="dose-highlight">{dose.doseResumo}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Diluição padrão</h4>
                  <p className="dose-highlight">{dose.diluicaoPadrao}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Cautela</h4>
                  <div className="alert-box">
                    <p>{dose.cautela}</p>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Observação</h4>
                  <p>{dose.observacao}</p>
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
