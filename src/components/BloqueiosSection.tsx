import { useState } from 'react';
import { bloqueiosData } from '../data/bloqueios';

export function BloqueiosSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function toggleExpand(id: string) {
    setExpandedId(expandedId === id ? null : id);
  }

  return (
    <div className="clinical-module">
      <div className="module-grid">
        {bloqueiosData.map((bloqueio) => (
          <div
            key={bloqueio.id}
            className={`module-item ${expandedId === bloqueio.id ? 'expanded' : ''}`}
          >
            <button
              className="module-item-header"
              type="button"
              onClick={() => toggleExpand(bloqueio.id)}
            >
              <div className="module-item-title">{bloqueio.titulo}</div>
              <div className="module-item-copy">{bloqueio.regiao}</div>
              <div className="module-item-indicator">
                {expandedId === bloqueio.id ? '▼' : '▶'}
              </div>
            </button>

            {expandedId === bloqueio.id && (
              <div className="module-detail">
                <div className="module-detail-section">
                  <h4>Indicação</h4>
                  <p>{bloqueio.indicacao}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Contraindicação</h4>
                  <p>{bloqueio.contraindicacao}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Técnica</h4>
                  <div className="technique-grid">
                    <div>
                      <strong>Posição:</strong> {bloqueio.posicao}
                    </div>
                    <div>
                      <strong>Alvo:</strong> {bloqueio.alvo}
                    </div>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Material e Solução</h4>
                  <div className="technique-grid">
                    <div>
                      <strong>Material:</strong> {bloqueio.material}
                    </div>
                    <div>
                      <strong>Solução:</strong> {bloqueio.solucao}
                    </div>
                    <div>
                      <strong>Volume:</strong> {bloqueio.volume}
                    </div>
                  </div>
                </div>

                <div className="module-detail-section">
                  <h4>Observações</h4>
                  <p>{bloqueio.observacoes}</p>
                </div>

                {bloqueio.alertas.length > 0 && (
                  <div className="module-detail-section">
                    <h4>Alertas</h4>
                    <div className="alert-box">
                      <ul>
                        {bloqueio.alertas.map((alerta, idx) => (
                          <li key={idx}>{alerta}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {bloqueio.protocolosRelacionados.length > 0 && (
                  <div className="module-detail-section">
                    <h4>Protocolos relacionados</h4>
                    <div className="module-tags">
                      {bloqueio.protocolosRelacionados.map((protId) => (
                        <span key={protId} className="module-tag">
                          {protId}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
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
