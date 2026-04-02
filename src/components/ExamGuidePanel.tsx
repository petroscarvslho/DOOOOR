import { useState, useEffect, useCallback } from 'react';
import type { ExamGuideData, ExamGuideStep, ExamTest } from '../data/examGuide';

interface ExamGuidePanelProps {
  regionId: string;
}

function TestCard({ test }: { test: ExamTest }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`exam-guide-test ${open ? 'exam-guide-test-open' : ''}`}>
      <button
        type="button"
        className="exam-guide-test-header"
        onClick={() => setOpen(!open)}
      >
        <span className="exam-guide-test-name">{test.nome}</span>
        <span className={`exam-guide-test-arrow ${open ? 'open' : ''}`}>›</span>
      </button>
      {open && (
        <div className="exam-guide-test-body">
          <div className="exam-guide-test-field">
            <span className="exam-guide-test-label">Como fazer:</span>
            <p>{test.como}</p>
          </div>
          <div className="exam-guide-test-field">
            <span className="exam-guide-test-label exam-guide-label-positive">Positivo:</span>
            <p>{test.positivo}</p>
          </div>
          <div className="exam-guide-test-field">
            <span className="exam-guide-test-label exam-guide-label-meaning">Significado:</span>
            <p>{test.significado}</p>
          </div>
          {test.dica && (
            <div className="exam-guide-test-tip">
              <span>💡</span> {test.dica}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StepCard({ step, index }: { step: ExamGuideStep; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`exam-guide-step ${expanded ? 'exam-guide-step-expanded' : ''}`}>
      <button
        type="button"
        className="exam-guide-step-header"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="exam-guide-step-icon" aria-hidden="true">{step.icone}</span>
        <span className="exam-guide-step-num">{index + 1}</span>
        <span className="exam-guide-step-title">{step.titulo}</span>
        <span className={`exam-guide-step-arrow ${expanded ? 'open' : ''}`}>▼</span>
      </button>
      {expanded && (
        <div className="exam-guide-step-body">
          <p className="exam-guide-step-desc">{step.descricao}</p>

          <div className="exam-guide-checklist">
            <span className="exam-guide-checklist-label">O que observar:</span>
            <ul>
              {step.oQueBuscar.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          {step.dica && (
            <div className="exam-guide-tip">
              <span>💡</span> {step.dica}
            </div>
          )}

          {step.testes && step.testes.length > 0 && (
            <div className="exam-guide-tests">
              <span className="exam-guide-tests-label">Testes especiais:</span>
              {step.testes.map((test, i) => (
                <TestCard key={i} test={test} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ExamGuidePanel({ regionId }: ExamGuidePanelProps) {
  const [guide, setGuide] = useState<ExamGuideData | null>(null);
  const [collapsed, setCollapsed] = useState(true);
  const [loading, setLoading] = useState(false);

  const loadGuide = useCallback(() => {
    if (!regionId) return;
    setLoading(true);
    import('../data/examGuide').then(mod => {
      const found = mod.examGuideData.find(g => g.regiaoId === regionId);
      setGuide(found || null);
      setLoading(false);
    }).catch(() => {
      setGuide(null);
      setLoading(false);
    });
  }, [regionId]);

  useEffect(() => {
    loadGuide();
    setCollapsed(true); // reset on region change
  }, [loadGuide]);

  if (!regionId || loading) return null;
  if (!guide) return null;

  return (
    <div className="exam-guide-panel">
      <button
        type="button"
        className="exam-guide-toggle"
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
      >
        <span className="exam-guide-toggle-icon">📖</span>
        <span className="exam-guide-toggle-text">
          Guia do exame — {guide.resumo}
        </span>
        <span className={`exam-guide-toggle-arrow ${collapsed ? '' : 'open'}`}>▸</span>
      </button>

      {!collapsed && (
        <div className="exam-guide-content">
          <div className="exam-guide-positioning">
            <span className="exam-guide-positioning-label">Posicionamento:</span>
            <span>{guide.posicionamento}</span>
          </div>

          <div className="exam-guide-steps">
            {guide.etapas.map((step, i) => (
              <StepCard key={i} step={step} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
