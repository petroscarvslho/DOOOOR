import { useState, useCallback, useEffect } from 'react';
import type { ClinicalInstrument } from '../data/instrumentos';

interface InlineInstrumentProps {
  instrument: ClinicalInstrument;
  onScoreChange?: (instrumentId: string, score: number, max: number, label: string) => void;
  onClose?: () => void;
}

export function InlineInstrument({ instrument, onScoreChange, onClose }: InlineInstrumentProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const handleAnswer = useCallback((questionId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  }, []);

  const score = instrument.questoes.reduce((sum, q) => {
    const v = answers[q.id];
    return sum + (v !== undefined ? v : 0);
  }, 0);

  const isAnswered = instrument.questoes.some(q => answers[q.id] !== undefined);
  const allAnswered = instrument.questoes.every(q => answers[q.id] !== undefined);

  const interpretation = instrument.interpretacao.find(i => {
    const range = i.faixa.split('-').map(s => s.trim());
    const minStr = range[0].match(/\d+/)?.[0];
    const maxStr = range[range.length - 1].match(/\d+/)?.[0];
    const min = minStr ? parseInt(minStr) : 0;
    const max = maxStr ? parseInt(maxStr) : 999;
    return score >= min && score <= max;
  });

  // Notify parent of score changes
  useEffect(() => {
    if (isAnswered) {
      onScoreChange?.(instrument.id, score, instrument.pontuacaoMaxima, instrument.nome);
    }
  }, [score, isAnswered, instrument.id, instrument.pontuacaoMaxima, instrument.nome, onScoreChange]);

  const handleClear = () => {
    setAnswers({});
  };

  const handleCopy = () => {
    const text = `${instrument.nome}: ${score}/${instrument.pontuacaoMaxima}${
      interpretation ? ` — ${interpretation.significado}` : ''
    }`;
    navigator.clipboard.writeText(text).catch(() => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (_) { /* silent */ }
    });
  };

  return (
    <div className="inline-instrument">
      <div className="inline-instrument-header">
        <div className="inline-instrument-title">
          <strong>{instrument.nome}</strong>
          <span className="inline-instrument-subtitle">{instrument.nomeCompleto}</span>
        </div>
        {onClose && (
          <button type="button" className="inline-instrument-close" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        )}
      </div>

      <div className="inline-instrument-questions">
        {instrument.questoes.map((question, qIdx) => (
          <div key={question.id} className="inline-q">
            <div className="inline-q-text">
              <span className="inline-q-num">{qIdx + 1}.</span>
              {question.text}
            </div>
            <div className="inline-q-options">
              {question.options.map(option => (
                <label
                  key={`${question.id}-${option.value}`}
                  className={`inline-q-option ${answers[question.id] === option.value ? 'inline-q-option-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name={`inline-${question.id}`}
                    value={option.value}
                    checked={answers[question.id] === option.value}
                    onChange={() => handleAnswer(question.id, option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {isAnswered && (
        <div className="inline-instrument-result">
          <div className="inline-instrument-score">
            <span>Pontuação:</span>
            <strong>{score}/{instrument.pontuacaoMaxima}</strong>
            {!allAnswered && (
              <span className="inline-instrument-partial">({Object.keys(answers).length}/{instrument.questoes.length} respondidas)</span>
            )}
          </div>
          <div className="inline-instrument-bar">
            <div
              className="inline-instrument-bar-fill"
              style={{ width: `${(score / instrument.pontuacaoMaxima) * 100}%` }}
            />
          </div>
          {allAnswered && interpretation && (
            <div className="inline-instrument-interp">
              <span className="inline-interp-range">{interpretation.faixa}</span>
              <span className="inline-interp-text">{interpretation.significado}</span>
            </div>
          )}
          <div className="inline-instrument-actions">
            <button type="button" className="inline-btn-secondary" onClick={handleClear}>Limpar</button>
            <button type="button" className="inline-btn-primary" onClick={handleCopy}>Copiar resultado</button>
          </div>
        </div>
      )}
    </div>
  );
}
