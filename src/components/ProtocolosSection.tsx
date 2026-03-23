import { useState } from 'react';
import { protocolosData } from '../data/protocolos';

export function ProtocolosSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function toggleExpand(id: string) {
    setExpandedId(expandedId === id ? null : id);
  }

  return (
    <div className="clinical-module">
      <div className="module-grid">
        {protocolosData.map((protocol) => (
          <div
            key={protocol.id}
            className={`module-item ${expandedId === protocol.id ? 'expanded' : ''}`}
          >
            <button
              className="module-item-header"
              type="button"
              onClick={() => toggleExpand(protocol.id)}
            >
              <div className="module-item-title">{protocol.titulo}</div>
              <div className="module-item-copy">{protocol.objetivo}</div>
              <div className="module-item-indicator">
                {expandedId === protocol.id ? '▼' : '▶'}
              </div>
            </button>

            {expandedId === protocol.id && (
              <div className="module-detail">
                <div className="module-detail-section">
                  <h4>Quando usar</h4>
                  <p>{protocol.quandoUsar}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Quando evitar</h4>
                  <p>{protocol.quandoEvitar}</p>
                </div>

                <div className="module-detail-section">
                  <h4>Passo a passo</h4>
                  <ol className="step-list">
                    {protocol.passoAPasso.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                {protocol.alertas.length > 0 && (
                  <div className="module-detail-section">
                    <h4>Alertas</h4>
                    <div className="alert-box">
                      <ul>
                        {protocol.alertas.map((alerta, idx) => (
                          <li key={idx}>{alerta}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {protocol.relacionados.length > 0 && (
                  <div className="module-detail-section">
                    <h4>Relacionados</h4>
                    <div className="module-tags">
                      {protocol.relacionados.map((relId) => {
                        const relProtocol = protocolosData.find((p) => p.id === relId);
                        return relProtocol ? (
                          <span
                            key={relId}
                            className="module-tag"
                            onClick={() => toggleExpand(relId)}
                            role="button"
                            tabIndex={0}
                          >
                            {relProtocol.titulo}
                          </span>
                        ) : null;
                      })}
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
