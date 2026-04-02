import { useState, useMemo, useEffect, useCallback } from 'react';
import { type SectionKey } from '../types';
import { instrumentosData } from '../data/instrumentos';

interface InstrumentosSectionProps {
  pendingSearch?: { section: string; term: string } | null;
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
  onClearPendingSearch?: () => void;
  onScoreChange?: (instrumentId: string, score: number, max: number, label: string) => void;
}

/* ── Domain mapping for visual icons ── */
interface DomainInfo {
  icon: string;
  label: string;
  color: string;
  bg: string;
}

const DOMAIN_MAP: Record<string, DomainInfo> = {
  // Pain assessment
  'dn4':              { icon: '⚡', label: 'Neuropática', color: '#ea580c', bg: '#fff7ed' },
  'nrs':              { icon: '📏', label: 'Intensidade', color: '#c4903a', bg: '#fffbeb' },
  'peg':              { icon: '📋', label: 'Impacto',     color: '#c4903a', bg: '#fffbeb' },
  'bpi':              { icon: '📋', label: 'Impacto',     color: '#c4903a', bg: '#fffbeb' },
  'bpi-interferencia':{ icon: '📋', label: 'Impacto',     color: '#c4903a', bg: '#fffbeb' },
  // Psychological
  'phq-9':            { icon: '🧠', label: 'Humor',       color: '#7c3aed', bg: '#f5f3ff' },
  'gad-7':            { icon: '🧠', label: 'Ansiedade',   color: '#7c3aed', bg: '#f5f3ff' },
  'pcs-bp':           { icon: '🧠', label: 'Catastrofização', color: '#7c3aed', bg: '#f5f3ff' },
  // Central sensitization
  'csi-bp':           { icon: '🔴', label: 'Sensibilização', color: '#d44a4a', bg: '#fef2f2' },
  // Functional
  'odi':              { icon: '🦴', label: 'Lombar',      color: '#2563eb', bg: '#eff6ff' },
  'odi-completo':     { icon: '🦴', label: 'Lombar',      color: '#2563eb', bg: '#eff6ff' },
  'rmdq':             { icon: '🦴', label: 'Lombar',      color: '#2563eb', bg: '#eff6ff' },
  // Movement/fear
  'tampa-scale':      { icon: '🏃', label: 'Cinesiofobia', color: '#059669', bg: '#ecfdf5' },
  'tsk-11':           { icon: '🏃', label: 'Cinesiofobia', color: '#059669', bg: '#ecfdf5' },
  // Opioid risk
  'ort':              { icon: '💊', label: 'Risco opioide', color: '#be185d', bg: '#fdf2f8' },
  // Evolution
  'pgic':             { icon: '📈', label: 'Evolução',    color: '#0d9488', bg: '#f0fdfa' },
  // Diagnosis
  'budapest':         { icon: '🔍', label: 'Diagnóstico', color: '#4f46e5', bg: '#eef2ff' },
};

function getDomain(id: string): DomainInfo {
  // Try exact match first, then prefix match
  if (DOMAIN_MAP[id]) return DOMAIN_MAP[id];
  // Match by known instrument name patterns
  const lower = id.toLowerCase();
  if (lower.includes('dn4')) return DOMAIN_MAP['dn4'];
  if (lower.includes('phq')) return DOMAIN_MAP['phq-9'];
  if (lower.includes('gad')) return DOMAIN_MAP['gad-7'];
  if (lower.includes('pcs')) return DOMAIN_MAP['pcs-bp'];
  if (lower.includes('csi')) return DOMAIN_MAP['csi-bp'];
  if (lower.includes('pgic')) return DOMAIN_MAP['pgic'];
  if (lower.includes('nrs')) return DOMAIN_MAP['nrs'];
  if (lower.includes('peg')) return DOMAIN_MAP['peg'];
  if (lower.includes('ort')) return DOMAIN_MAP['ort'];
  if (lower.includes('odi')) return DOMAIN_MAP['odi'];
  if (lower.includes('rmdq')) return DOMAIN_MAP['rmdq'];
  if (lower.includes('bpi')) return DOMAIN_MAP['bpi'];
  if (lower.includes('tampa') || lower.includes('tsk')) return DOMAIN_MAP['tampa-scale'];
  if (lower.includes('budapest')) return DOMAIN_MAP['budapest'];
  return { icon: '📝', label: 'Escala', color: '#64748b', bg: '#f8fafc' };
}

export function InstrumentosSection({
  pendingSearch,
  onNavigate: _onNavigate,
  onClearPendingSearch,
  onScoreChange,
}: InstrumentosSectionProps = {}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (pendingSearch?.section === 'instrumentos' && pendingSearch.term) {
      setSearch(pendingSearch.term);
      onClearPendingSearch?.();
    }
  }, [pendingSearch, onClearPendingSearch]);

  useEffect(() => {
    if (Object.keys(answers).length === 0) return;
    instrumentosData.forEach(instrument => {
      const hasAnswers = instrument.questoes.some(q => answers[q.id] !== undefined);
      if (hasAnswers) {
        const newScore = instrument.questoes.reduce((sum, q) => {
          const v = answers[q.id];
          return sum + (v !== undefined ? v : 0);
        }, 0);
        onScoreChange?.(instrument.id, newScore, instrument.pontuacaoMaxima, instrument.nome);
      }
    });
  }, [answers, onScoreChange]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  }, []);

  const handleAnswerChange = useCallback((questionId: string, value: number, _instrumentId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  }, []);

  const calculateScore = useCallback((instrumentId: string): number => {
    const instrument = instrumentosData.find(i => i.id === instrumentId);
    if (!instrument) return 0;
    return instrument.questoes.reduce((sum, question) => {
      const value = answers[question.id];
      return sum + (value !== undefined ? value : 0);
    }, 0);
  }, [answers]);

  const clearAnswers = useCallback((instrumentId: string) => {
    const confirmed = window.confirm('Limpar todas as respostas deste instrumento?');
    if (!confirmed) return;
    const instrument = instrumentosData.find(i => i.id === instrumentId);
    if (!instrument) return;
    const questionIds = instrument.questoes.map(q => q.id);
    setAnswers(prev => {
      const newAnswers = { ...prev };
      questionIds.forEach(id => { delete newAnswers[id]; });
      return newAnswers;
    });
  }, []);

  const copyResult = useCallback((instrumentId: string) => {
    const instrument = instrumentosData.find(i => i.id === instrumentId);
    if (!instrument) return;
    const score = calculateScore(instrumentId);
    const interpretation = instrument.interpretacao.find(i => {
      const range = i.faixa.split('-').map(s => s.trim());
      const minStr = range[0].match(/\d+/)?.[0];
      const maxStr = range[range.length - 1].match(/\d+/)?.[0];
      const min = minStr ? parseInt(minStr) : 0;
      const max = maxStr ? parseInt(maxStr) : 999;
      return score >= min && score <= max;
    });
    const text = `${instrument.nome}: ${score}/${instrument.pontuacaoMaxima}${
      interpretation ? ` — ${interpretation.significado}` : ''
    }`;
    navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback(instrument.nome);
      setTimeout(() => setCopyFeedback(null), 2000);
    }).catch(() => {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (success) {
          setCopyFeedback(instrument.nome);
          setTimeout(() => setCopyFeedback(null), 2000);
        }
      } catch (_e) { /* silent */ }
    });
  }, [calculateScore]);

  const filteredData = useMemo(() => instrumentosData.filter(item => {
    const q = search.toLowerCase();
    return (
      item.nome.toLowerCase().includes(q) ||
      item.nomeCompleto.toLowerCase().includes(q) ||
      item.objetivo.toLowerCase().includes(q) ||
      item.quandoAplicar.toLowerCase().includes(q)
    );
  }), [search]);

  return (
    <div className="clinical-module">
      <div className="module-search">
        <input
          type="text"
          placeholder="Buscar instrumento (DN4, PHQ-9, GAD-7, PCS, CSI, PGIC)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="module-search-input"
          aria-label="Buscar instrumentos"
        />
        <span className="module-search-count">{filteredData.length} itens</span>
      </div>

      {filteredData.length === 0 && (
        <div className="module-empty-state">
          <div className="module-empty-state-icon" aria-hidden="true">🔍</div>
          <div className="module-empty-state-text">Nenhum resultado encontrado</div>
          <div className="module-empty-state-hint">Tente ajustar o filtro ou termo de busca</div>
        </div>
      )}

      <div className="instrument-cards">
        {filteredData.map((instrument) => {
          const domain = getDomain(instrument.id);
          const score = calculateScore(instrument.id);
          const isAnswered = instrument.questoes.some(q => answers[q.id] !== undefined);
          const isExpanded = expandedId === instrument.id;
          const interpretation = instrument.interpretacao.find(i => {
            const range = i.faixa.split('-').map(s => s.trim());
            const minStr = range[0].match(/\d+/)?.[0];
            const maxStr = range[range.length - 1].match(/\d+/)?.[0];
            const min = minStr ? parseInt(minStr) : 0;
            const max = maxStr ? parseInt(maxStr) : 999;
            return score >= min && score <= max;
          });

          return (
            <div key={instrument.id} className={`instrument-card ${isExpanded ? 'instrument-card-expanded' : ''}`}>
              <button
                className="instrument-card-header"
                type="button"
                onClick={() => toggleExpand(instrument.id)}
                aria-expanded={isExpanded}
                style={{ '--inst-color': domain.color, '--inst-bg': domain.bg } as React.CSSProperties}
              >
                <span className="instrument-card-icon" aria-hidden="true">{domain.icon}</span>
                <div className="instrument-card-info">
                  <div className="instrument-card-top">
                    <span className="instrument-card-name">{instrument.nome}</span>
                    {isAnswered && (
                      <span className="instrument-card-score" style={{ color: domain.color }}>
                        {score}/{instrument.pontuacaoMaxima}
                      </span>
                    )}
                  </div>
                  <span className="instrument-card-objective">{instrument.objetivo}</span>
                  <div className="instrument-card-meta">
                    <span className="instrument-card-domain" style={{ color: domain.color }}>{domain.label}</span>
                    <span className="instrument-card-time">{instrument.tempoEstimado}</span>
                  </div>
                </div>
                <span className={`instrument-card-arrow ${isExpanded ? 'open' : ''}`}>›</span>
              </button>

              {isExpanded && (
                <div className="module-detail">
                  <div className="module-detail-section">
                    <h4>Quando aplicar</h4>
                    <p>{instrument.quandoAplicar}</p>
                  </div>

                  <div className="module-detail-section">
                    <h4>Tempo estimado</h4>
                    <p>{instrument.tempoEstimado}</p>
                  </div>

                  {instrument.observacoes.length > 0 && (
                    <div className="module-detail-section">
                      <h4>Observações</h4>
                      <ul>
                        {instrument.observacoes.map((obs, idx) => (
                          <li key={idx}>{obs}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="module-detail-section">
                    <h4>{instrument.nomeCompleto}</h4>

                    {instrument.questoes.map((question) => (
                      <div key={question.id} className="instrument-question">
                        <label className="instrument-question-text">{question.text}</label>
                        <div className="instrument-options">
                          {question.options.map((option) => (
                            <label
                              key={`${question.id}-${option.value}`}
                              className={`instrument-option ${
                                answers[question.id] === option.value ? 'instrument-option-selected' : ''
                              }`}
                            >
                              <input
                                type="radio"
                                name={question.id}
                                value={option.value}
                                checked={answers[question.id] === option.value}
                                onChange={() => handleAnswerChange(question.id, option.value, instrument.id)}
                              />
                              <span>{option.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}

                    {isAnswered && (
                      <div className="instrument-score-section">
                        <div className="instrument-score-display">
                          Pontuação: <strong>{score}/{instrument.pontuacaoMaxima}</strong>
                        </div>
                        <div className="instrument-score-bar">
                          <div
                            className="instrument-score-bar-fill"
                            style={{ width: `${(score / instrument.pontuacaoMaxima) * 100}%` }}
                          ></div>
                        </div>
                        {interpretation && (
                          <div className="instrument-interpretacao">
                            <div className="instrument-interpretacao-faixa">{interpretation.faixa}</div>
                            <div className="instrument-interpretacao-text">{interpretation.significado}</div>
                          </div>
                        )}
                      </div>
                    )}

                    {isAnswered && (
                      <div className="instrument-actions">
                        <button type="button" className="secondary-button" onClick={() => clearAnswers(instrument.id)}>
                          Limpar
                        </button>
                        <button type="button" className="primary-button" onClick={() => copyResult(instrument.id)}>
                          {copyFeedback === instrument.nome ? 'Copiado!' : 'Copiar resultado'}
                        </button>
                      </div>
                    )}
                  </div>

                  {instrument.referencias.length > 0 && (
                    <div className="module-detail-section">
                      <h4>Referências</h4>
                      <ul className="reference-list">
                        {instrument.referencias.map((ref, idx) => (
                          <li key={idx}>{ref}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="module-footer-disclaimer">
        Estes instrumentos são ferramentas de triagem validadas. Todas as avaliações devem ser interpretadas no contexto clínico completo. Não substituem julgamento clínico profissional.
      </div>
    </div>
  );
}

export default InstrumentosSection;
