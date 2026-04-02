import { useState, useEffect, useCallback, useRef } from 'react';
import type { ClinicalSuggestion } from '../hooks/useClinicalSuggestions';
import type { SectionKey, AttendanceForm } from '../types';
import type { Protocol } from '../data/protocolos';
import type { Dose } from '../data/doses';
import type { Bloqueio } from '../data/bloqueios';
import type { ClinicalInstrument } from '../data/instrumentos';
import type { Referencia } from '../data/referencia';
import type { ClinicalPathway } from '../data/condutas';
import { InlineInstrument } from './InlineInstrument';

interface ClinicalPathwayPanelProps {
  suggestions: ClinicalSuggestion[];
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
  // Diagnosis-driven pathway
  diagnosis?: string;
  form?: AttendanceForm;
  onApplyToForm?: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
  onScoreChange?: (instrumentId: string, score: number, max: number, label: string) => void;
}

interface FullClinicalData {
  protocolos: Protocol[];
  doses: Dose[];
  bloqueios: Bloqueio[];
  referencia: Referencia[];
  instrumentos: ClinicalInstrument[];
}

interface PathwayPhase {
  id: string;
  title: string;
  icon: string;
  className: string;
  items: ClinicalSuggestion[];
}

// Module-level cache
let cachedFullData: FullClinicalData | null = null;
let fullDataPromise: Promise<FullClinicalData> | null = null;

function loadFullData(): Promise<FullClinicalData> {
  if (cachedFullData) return Promise.resolve(cachedFullData);
  if (fullDataPromise) return fullDataPromise;

  fullDataPromise = Promise.all([
    import('../data/protocolos'),
    import('../data/doses'),
    import('../data/bloqueios'),
    import('../data/referencia'),
    import('../data/instrumentos'),
  ]).then(([p, d, b, r, i]) => {
    cachedFullData = {
      protocolos: (p as any).protocolosData || [],
      doses: (d as any).dosesData || [],
      bloqueios: (b as any).bloqueiosData || [],
      referencia: (r as any).referenciaData || [],
      instrumentos: (i as any).instrumentosData || [],
    };
    return cachedFullData;
  }).catch(err => {
    console.error('[DOR] Error loading clinical data:', err);
    return {
      protocolos: [],
      doses: [],
      bloqueios: [],
      referencia: [],
      instrumentos: [],
    };
  });

  return fullDataPromise;
}

// Lazy load conduta
let condutaPromise: Promise<any> | null = null;

function loadConduta(diagnosisId: string): Promise<ClinicalPathway | undefined> {
  if (!condutaPromise) {
    condutaPromise = import('../data/condutas');
  }
  return condutaPromise.then(m => m.findConduta(diagnosisId));
}

/** Look up cautela from doses data for a given doseId */
function getDrugCautela(doseId: string, doses: Dose[]): string | null {
  if (!doseId || doses.length === 0) return null;
  const dose = doses.find(d => d.id === doseId);
  return dose?.cautela || null;
}

function groupByPhase(suggestions: ClinicalSuggestion[]): PathwayPhase[] {
  const redFlags = suggestions.filter(s => s.type === 'redFlag');
  const instruments = suggestions.filter(s => s.type === 'instrumento');
  const doses = suggestions.filter(s => s.type === 'dose');
  const bloqueios = suggestions.filter(s => s.type === 'bloqueio');
  const protocolos = suggestions.filter(s => s.type === 'protocolo');
  const referencia = suggestions.filter(s => s.type === 'referencia');

  const phases: PathwayPhase[] = [];

  if (redFlags.length > 0) {
    phases.push({ id: 'redflag', title: 'Red flags', icon: '⚠', className: 'pathway-phase-danger', items: redFlags });
  }
  if (instruments.length > 0) {
    phases.push({ id: 'investigacao', title: 'Investigação', icon: '🔍', className: 'pathway-phase-purple', items: instruments });
  }
  if (doses.length > 0) {
    phases.push({ id: 'farmaco', title: 'Conduta farmacológica', icon: '💊', className: 'pathway-phase-amber', items: doses });
  }
  if (bloqueios.length > 0) {
    phases.push({ id: 'procedimental', title: 'Conduta procedimental', icon: '🎯', className: 'pathway-phase-teal', items: bloqueios });
  }
  if (protocolos.length > 0) {
    phases.push({ id: 'protocolo', title: 'Protocolos', icon: '📋', className: 'pathway-phase-blue', items: protocolos });
  }
  if (referencia.length > 0) {
    phases.push({ id: 'referencia', title: 'Referência', icon: '📖', className: 'pathway-phase-slate', items: referencia });
  }

  return phases;
}

// ── URGENCY STYLES ──
const URGENCY_CLASSES: Record<string, string> = {
  emergencia: 'urgency-emergency',
  urgente: 'urgency-urgent',
  eletivo: 'urgency-elective',
};

export function ClinicalPathwayPanel({
  suggestions,
  onNavigate: _onNavigate,
  diagnosis,
  form,
  onApplyToForm,
  onScoreChange,
}: ClinicalPathwayPanelProps) {
  const [fullData, setFullData] = useState<FullClinicalData | null>(cachedFullData);
  const [collapsed, setCollapsed] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const prevSuggestionsRef = useRef<ClinicalSuggestion[]>([]);
  const [inlineInstrumentId, setInlineInstrumentId] = useState<string | null>(null);

  // Diagnosis-driven pathway state
  const [conduta, setConduta] = useState<ClinicalPathway | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['redflags', 'farmaco']));
  const [appliedItems, setAppliedItems] = useState<Set<string>>(new Set());

  // Load full clinical data on mount
  useEffect(() => {
    if (!fullData) {
      loadFullData().then(setFullData);
    }
  }, [fullData]);

  // Load conduta when diagnosis changes
  useEffect(() => {
    if (diagnosis) {
      loadConduta(diagnosis).then(c => {
        setConduta(c || null);
        setAppliedItems(new Set());
        // Auto-expand key sections
        setExpandedSections(new Set(['redflags', 'farmaco', 'examefisico']));
      });
    } else {
      setConduta(null);
    }
  }, [diagnosis]);

  // Reset dismissed when suggestions change significantly
  useEffect(() => {
    const prevIds = new Set(prevSuggestionsRef.current.map(s => `${s.type}:${s.id}`));
    const currentIds = new Set(suggestions.map(s => `${s.type}:${s.id}`));
    if (prevIds.size !== currentIds.size || Array.from(prevIds).some(id => !currentIds.has(id))) {
      setDismissedIds([]);
      setExpandedItems(new Set());
    }
    prevSuggestionsRef.current = suggestions;
  }, [suggestions]);

  const toggleExpanded = useCallback((key: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  const toggleSection = useCallback((key: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  const dismiss = useCallback((id: string, type: string) => {
    setDismissedIds(prev => [...prev, `${type}:${id}`]);
  }, []);

  const markApplied = useCallback((key: string) => {
    setAppliedItems(prev => new Set(prev).add(key));
  }, []);

  const visibleSuggestions = suggestions.filter(
    s => !dismissedIds.includes(`${s.type}:${s.id}`)
  );

  const phases = groupByPhase(visibleSuggestions);

  // ── Apply helpers ──
  const applyToConduct = useCallback((text: string) => {
    if (!onApplyToForm) return;
    const current = form?.conduct?.trim() || '';
    const newText = current ? `${current}\n${text}` : text;
    onApplyToForm('conduct', newText);
  }, [onApplyToForm, form?.conduct]);

  const applyToProcedure = useCallback((bloqueioId: string) => {
    if (!fullData || !onApplyToForm) return;
    const bloq = fullData.bloqueios.find(b => b.id === bloqueioId);
    if (!bloq) return;
    onApplyToForm('procedureTarget', bloq.alvo);
    onApplyToForm('procedureTechnique', bloq.descricaoTecnica || bloq.titulo);
    onApplyToForm('procedureSolutionDilution', bloq.solucao);
    onApplyToForm('procedureVolume', bloq.volume);
    onApplyToForm('careBranch', 'Procedimental');
  }, [fullData, onApplyToForm]);

  const applyExamTemplate = useCallback((items: ClinicalPathway['exameFisico']) => {
    if (!onApplyToForm) return;
    const text = items.map(e => `${e.manobra}: ${e.interpretacao}`).join('\n');
    onApplyToForm('examDetails', text);
  }, [onApplyToForm]);

  // ── Render detail for keyword-based suggestions (existing logic) ──
  const renderDetail = (suggestion: ClinicalSuggestion) => {
    if (!fullData) {
      return <div className="pathway-detail"><p className="pathway-loading">Carregando...</p></div>;
    }

    const { type, id } = suggestion;

    if (type === 'protocolo') {
      const proto = fullData.protocolos.find(p => p.id === id);
      if (!proto) return null;
      return (
        <div className="pathway-detail">
          <p className="pathway-detail-objective">{proto.objetivo}</p>
          <div className="pathway-detail-section">
            <strong>Passo a passo</strong>
            <ol className="pathway-steps">
              {proto.passoAPasso.map((step, i) => <li key={i}>{step}</li>)}
            </ol>
          </div>
          {proto.alertas.length > 0 && (
            <div className="pathway-detail-section pathway-detail-alerts">
              <strong>Alertas</strong>
              <ul>{proto.alertas.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </div>
          )}
        </div>
      );
    }

    if (type === 'dose') {
      const dose = fullData.doses.find(d => d.id === id);
      if (!dose) return null;
      return (
        <div className="pathway-detail">
          <div className="pathway-dose-grid">
            <div className="pathway-dose-field">
              <span className="pathway-dose-label">Dose</span>
              <span className="pathway-dose-value">{dose.doseResumo}</span>
            </div>
            <div className="pathway-dose-field">
              <span className="pathway-dose-label">Diluição</span>
              <span className="pathway-dose-value">{dose.diluicaoPadrao}</span>
            </div>
            <div className="pathway-dose-field">
              <span className="pathway-dose-label">Apresentação</span>
              <span className="pathway-dose-value">{dose.apresentacao}</span>
            </div>
            {dose.nnt && (
              <div className="pathway-dose-field">
                <span className="pathway-dose-label">NNT</span>
                <span className="pathway-dose-value">{dose.nnt}</span>
              </div>
            )}
          </div>
          {dose.cautela && (
            <div className="pathway-detail-caution"><strong>Cautela:</strong> {dose.cautela}</div>
          )}
        </div>
      );
    }

    if (type === 'bloqueio') {
      const bloq = fullData.bloqueios.find(b => b.id === id);
      if (!bloq) return null;
      return (
        <div className="pathway-detail">
          <div className="pathway-dose-grid">
            <div className="pathway-dose-field">
              <span className="pathway-dose-label">Alvo</span>
              <span className="pathway-dose-value">{bloq.alvo}</span>
            </div>
            <div className="pathway-dose-field">
              <span className="pathway-dose-label">Solução</span>
              <span className="pathway-dose-value">{bloq.solucao}</span>
            </div>
            <div className="pathway-dose-field">
              <span className="pathway-dose-label">Volume</span>
              <span className="pathway-dose-value">{bloq.volume}</span>
            </div>
            <div className="pathway-dose-field">
              <span className="pathway-dose-label">Posição</span>
              <span className="pathway-dose-value">{bloq.posicao}</span>
            </div>
          </div>
          {bloq.descricaoTecnica && (
            <div className="pathway-detail-section">
              <strong>Técnica (ASRA/SBA)</strong>
              <p className="pathway-technique">{bloq.descricaoTecnica}</p>
            </div>
          )}
          {bloq.alertas.length > 0 && (
            <div className="pathway-detail-section pathway-detail-alerts">
              <strong>Alertas</strong>
              <ul>{bloq.alertas.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </div>
          )}
        </div>
      );
    }

    if (type === 'redFlag' || type === 'referencia') {
      const ref = fullData.referencia.find(r => r.id === id);
      if (!ref) return null;
      return (
        <div className="pathway-detail">
          {ref.alertaDestaque && <p className="pathway-redflag-highlight">{ref.alertaDestaque}</p>}
          <ul className="pathway-redflag-items">
            {ref.itens?.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      );
    }

    if (type === 'instrumento') {
      const inst = fullData.instrumentos.find(i => i.id === id);
      if (inlineInstrumentId === id && inst) {
        return (
          <div className="pathway-detail pathway-detail-instrument">
            <InlineInstrument
              instrument={inst}
              onScoreChange={onScoreChange}
              onClose={() => setInlineInstrumentId(null)}
            />
          </div>
        );
      }
      return (
        <div className="pathway-detail">
          <p>{suggestion.reason}</p>
          {inst && <p className="pathway-instrument-meta">{inst.tempoEstimado} · {inst.questoes.length} perguntas</p>}
          <button type="button" className="pathway-apply-btn" onClick={() => setInlineInstrumentId(id)}>
            Aplicar {suggestion.title} aqui
          </button>
        </div>
      );
    }

    return null;
  };

  // ── Render diagnosis-driven pathway ──
  const renderCondutaPanel = () => {
    if (!conduta) return null;

    return (
      <div className="conduta-pathway">
        <div className="conduta-header">
          <h4 className="conduta-title">
            Roteiro: {conduta.diagnostico}
          </h4>
          <span className={`conduta-mechanism mechanism-${conduta.mecanismo}`}>
            {conduta.mecanismo === 'nociceptivo' ? 'Nociceptivo' :
             conduta.mecanismo === 'neuropatico' ? 'Neuropático' :
             conduta.mecanismo === 'nociplastico' ? 'Nociplástico' : 'Misto'}
          </span>
        </div>

        {/* RED FLAGS */}
        {conduta.redFlags.length > 0 && (
          <div className="conduta-section conduta-section-danger">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('redflags')}>
              <span>⚠ Red Flags ({conduta.redFlags.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('redflags') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('redflags') && (
              <div className="conduta-section-content">
                {conduta.redFlags.map((rf, i) => (
                  <div key={i} className={`conduta-redflag-item ${URGENCY_CLASSES[rf.urgencia] || ''}`}>
                    <div className="conduta-redflag-desc">{rf.descricao}</div>
                    <div className="conduta-redflag-action">→ {rf.acao}</div>
                    <span className={`conduta-urgency-badge ${URGENCY_CLASSES[rf.urgencia] || ''}`}>
                      {rf.urgencia === 'emergencia' ? 'EMERGÊNCIA' : rf.urgencia === 'urgente' ? 'URGENTE' : 'Eletivo'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EXAME FÍSICO */}
        {conduta.exameFisico.length > 0 && (
          <div className="conduta-section conduta-section-purple">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('examefisico')}>
              <span>🔍 Exame Físico Sugerido ({conduta.exameFisico.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('examefisico') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('examefisico') && (
              <div className="conduta-section-content">
                {conduta.exameFisico.map((ef, i) => (
                  <div key={i} className="conduta-exam-item">
                    <strong>{ef.manobra}</strong>
                    <span className="conduta-exam-interp">{ef.interpretacao}</span>
                  </div>
                ))}
                {onApplyToForm && (
                  <button
                    type="button"
                    className={`conduta-apply-btn ${appliedItems.has('exam') ? 'applied' : ''}`}
                    onClick={() => {
                      applyExamTemplate(conduta.exameFisico);
                      markApplied('exam');
                    }}
                  >
                    {appliedItems.has('exam') ? '✓ Aplicado ao exame' : 'Aplicar ao exame físico'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* INSTRUMENTOS */}
        {conduta.instrumentos.length > 0 && (
          <div className="conduta-section conduta-section-purple">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('instrumentos')}>
              <span>📋 Instrumentos Recomendados ({conduta.instrumentos.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('instrumentos') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('instrumentos') && (
              <div className="conduta-section-content">
                {conduta.instrumentos.map(instId => {
                  const inst = fullData?.instrumentos.find(i => i.id === instId);
                  if (inlineInstrumentId === instId && inst) {
                    return (
                      <InlineInstrument
                        key={instId}
                        instrument={inst}
                        onScoreChange={onScoreChange}
                        onClose={() => setInlineInstrumentId(null)}
                      />
                    );
                  }
                  return (
                    <button
                      key={instId}
                      type="button"
                      className="conduta-instrument-btn"
                      onClick={() => setInlineInstrumentId(instId)}
                    >
                      Aplicar {inst?.nome || instId.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* EXAMES COMPLEMENTARES */}
        {conduta.examesComplementares.length > 0 && (
          <div className="conduta-section conduta-section-blue">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('exames')}>
              <span>🔬 Exames Complementares ({conduta.examesComplementares.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('exames') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('exames') && (
              <div className="conduta-section-content">
                {conduta.examesComplementares.map((ex, i) => (
                  <div key={i} className="conduta-exam-request">
                    <div className="conduta-exam-name">
                      {ex.exame}
                      <span className={`conduta-priority-badge priority-${ex.prioridade}`}>
                        {ex.prioridade === 'sempre' ? 'Sempre' : ex.prioridade === 'condicional' ? 'Condicional' : 'Opcional'}
                      </span>
                    </div>
                    <div className="conduta-exam-indication">{ex.indicacao}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FARMACOTERAPIA */}
        <div className="conduta-section conduta-section-amber">
          <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('farmaco')}>
            <span>💊 Farmacoterapia</span>
            <span className={`conduta-arrow ${expandedSections.has('farmaco') ? '' : 'collapsed'}`}>▼</span>
          </button>
          {expandedSections.has('farmaco') && (
            <div className="conduta-section-content">
              {conduta.farmacologia.primeiraLinha.length > 0 && (
                <div className="conduta-farmaco-group">
                  <h5 className="conduta-farmaco-line">1ª Linha</h5>
                  {conduta.farmacologia.primeiraLinha.map((f, i) => {
                    const cautela = getDrugCautela(f.doseId, fullData?.doses || []);
                    return (
                    <div key={i} className="conduta-farmaco-item">
                      <div className="conduta-farmaco-header">
                        <strong>{f.nome}</strong>
                        <span className="conduta-farmaco-dose">{f.posologia}</span>
                      </div>
                      {f.nota && <div className="conduta-farmaco-nota">{f.nota}</div>}
                      {cautela && <div className="conduta-farmaco-cautela">⚠ {cautela}</div>}
                      {onApplyToForm && (
                        <button
                          type="button"
                          className={`conduta-apply-btn-small ${appliedItems.has(`f1-${i}`) ? 'applied' : ''}`}
                          onClick={() => {
                            const text = `${f.nome} ${f.posologia}${f.nota ? ` (${f.nota})` : ''}`;
                            applyToConduct(text);
                            markApplied(`f1-${i}`);
                          }}
                        >
                          {appliedItems.has(`f1-${i}`) ? '✓' : 'Aplicar'}
                        </button>
                      )}
                    </div>
                    );
                  })}
                </div>
              )}
              {conduta.farmacologia.segundaLinha.length > 0 && (
                <div className="conduta-farmaco-group">
                  <h5 className="conduta-farmaco-line">2ª Linha</h5>
                  {conduta.farmacologia.segundaLinha.map((f, i) => {
                    const cautela = getDrugCautela(f.doseId, fullData?.doses || []);
                    return (
                    <div key={i} className="conduta-farmaco-item">
                      <div className="conduta-farmaco-header">
                        <strong>{f.nome}</strong>
                        <span className="conduta-farmaco-dose">{f.posologia}</span>
                      </div>
                      {f.nota && <div className="conduta-farmaco-nota">{f.nota}</div>}
                      {cautela && <div className="conduta-farmaco-cautela">⚠ {cautela}</div>}
                      {onApplyToForm && (
                        <button
                          type="button"
                          className={`conduta-apply-btn-small ${appliedItems.has(`f2-${i}`) ? 'applied' : ''}`}
                          onClick={() => {
                            const text = `${f.nome} ${f.posologia}${f.nota ? ` (${f.nota})` : ''}`;
                            applyToConduct(text);
                            markApplied(`f2-${i}`);
                          }}
                        >
                          {appliedItems.has(`f2-${i}`) ? '✓' : 'Aplicar'}
                        </button>
                      )}
                    </div>
                    );
                  })}
                </div>
              )}
              {conduta.farmacologia.terceiraLinha.length > 0 && (
                <div className="conduta-farmaco-group">
                  <h5 className="conduta-farmaco-line">3ª Linha</h5>
                  {conduta.farmacologia.terceiraLinha.map((f, i) => {
                    const cautela = getDrugCautela(f.doseId, fullData?.doses || []);
                    return (
                    <div key={i} className="conduta-farmaco-item">
                      <div className="conduta-farmaco-header">
                        <strong>{f.nome}</strong>
                        <span className="conduta-farmaco-dose">{f.posologia}</span>
                      </div>
                      {f.nota && <div className="conduta-farmaco-nota">{f.nota}</div>}
                      {cautela && <div className="conduta-farmaco-cautela">⚠ {cautela}</div>}
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* PROCEDIMENTOS */}
        {conduta.procedimentos.length > 0 && (
          <div className="conduta-section conduta-section-teal">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('procedimentos')}>
              <span>🎯 Procedimentos ({conduta.procedimentos.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('procedimentos') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('procedimentos') && (
              <div className="conduta-section-content">
                {conduta.procedimentos.map((proc, i) => (
                  <div key={i} className="conduta-procedure-item">
                    <strong>{proc.nome}</strong>
                    <div className="conduta-procedure-indication">{proc.indicacao}</div>
                    <div className="conduta-procedure-timing">Timing: {proc.timing}</div>
                    {onApplyToForm && (
                      <button
                        type="button"
                        className={`conduta-apply-btn ${appliedItems.has(`proc-${i}`) ? 'applied' : ''}`}
                        onClick={() => {
                          applyToProcedure(proc.bloqueioId);
                          markApplied(`proc-${i}`);
                        }}
                      >
                        {appliedItems.has(`proc-${i}`) ? '✓ Aplicado' : 'Auto-preencher procedimento'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ENCAMINHAMENTOS */}
        {conduta.encaminhamentos.length > 0 && (
          <div className="conduta-section conduta-section-blue">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('encaminhamentos')}>
              <span>📤 Encaminhamentos ({conduta.encaminhamentos.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('encaminhamentos') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('encaminhamentos') && (
              <div className="conduta-section-content">
                {conduta.encaminhamentos.map((enc, i) => (
                  <div key={i} className="conduta-referral-item">
                    <strong>{enc.especialidade}</strong>
                    <span className="conduta-referral-indication">{enc.indicacao}</span>
                    <span className={`conduta-urgency-badge ${URGENCY_CLASSES[enc.urgencia] || ''}`}>
                      {enc.urgencia === 'emergencia' ? 'EMERGÊNCIA' : enc.urgencia === 'urgente' ? 'URGENTE' : 'Eletivo'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* NÃO FARMACOLÓGICO */}
        {conduta.naoFarmacologico.length > 0 && (
          <div className="conduta-section conduta-section-green">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('naofarmaco')}>
              <span>🏃 Não farmacológico ({conduta.naoFarmacologico.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('naofarmaco') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('naofarmaco') && (
              <div className="conduta-section-content">
                <ul className="conduta-list">
                  {conduta.naoFarmacologico.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* EVITAR */}
        {conduta.evitar.length > 0 && (
          <div className="conduta-section conduta-section-danger">
            <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('evitar')}>
              <span>⛔ Evitar ({conduta.evitar.length})</span>
              <span className={`conduta-arrow ${expandedSections.has('evitar') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {expandedSections.has('evitar') && (
              <div className="conduta-section-content">
                <ul className="conduta-avoid-list">
                  {conduta.evitar.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* FOLLOW-UP */}
        <div className="conduta-section conduta-section-slate">
          <button type="button" className="conduta-section-toggle" onClick={() => toggleSection('followup')}>
            <span>📅 Follow-up</span>
            <span className={`conduta-arrow ${expandedSections.has('followup') ? '' : 'collapsed'}`}>▼</span>
          </button>
          {expandedSections.has('followup') && (
            <div className="conduta-section-content conduta-followup">
              <div><strong>Intervalo:</strong> {conduta.followUp.intervaloSugerido}</div>
              <div><strong>Sucesso:</strong> {conduta.followUp.criterioSucesso}</div>
              <div><strong>Falha:</strong> {conduta.followUp.criterioFalha}</div>
              <div><strong>Encaminhar se:</strong> {conduta.followUp.criterioEncaminhamento}</div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const hasContent = phases.length > 0 || conduta !== null;

  if (!hasContent) {
    return null;
  }

  return (
    <div className="clinical-pathway" role="complementary" aria-label="Guia clínico">
      <button
        type="button"
        className="pathway-toggle"
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
      >
        <span className="pathway-toggle-icon">{collapsed ? '▸' : '▾'}</span>
        <span className="pathway-toggle-label">
          {conduta ? `Roteiro: ${conduta.diagnostico}` : 'Guia clínico'}
        </span>
        <span className="pathway-count">
          {conduta ? '📋' : visibleSuggestions.length}
        </span>
      </button>

      {!collapsed && (
        <>
          {/* Loading state while data loads */}
          {!fullData && visibleSuggestions.length > 0 && (
            <div className="pathway-loading" style={{ padding: '1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
              <div className="section-loader-spinner" style={{ marginBottom: '0.5rem' }} aria-hidden="true">
                <div className="section-loader-dot" />
                <div className="section-loader-dot" />
                <div className="section-loader-dot" />
              </div>
              <span>Carregando sugestões</span>
            </div>
          )}

          {/* Diagnosis-driven pathway (priority) */}
          {renderCondutaPanel()}

          {/* Keyword-based suggestions (below) */}
          {phases.length > 0 && (
            <div className="pathway-phases">
              {conduta && <h5 className="pathway-keyword-separator">Sugestões adicionais</h5>}
              {phases.map(phase => (
                <div key={phase.id} className={`pathway-phase ${phase.className}`}>
                  <div className="pathway-phase-header">
                    <span className="pathway-phase-icon">{phase.icon}</span>
                    <span className="pathway-phase-title">{phase.title}</span>
                    <span className="pathway-phase-count">{phase.items.length}</span>
                  </div>
                  <div className="pathway-phase-items">
                    {phase.items.map(s => {
                      const key = `${s.type}:${s.id}`;
                      const isExpanded = expandedItems.has(key);

                      return (
                        <div key={key} className={`pathway-item ${isExpanded ? 'expanded' : ''}`}>
                          <button type="button" className="pathway-item-header" onClick={() => toggleExpanded(key)}>
                            <div className="pathway-item-info">
                              <span className="pathway-item-title">{s.title}</span>
                              <span className="pathway-item-reason">{s.reason}</span>
                            </div>
                            <div className="pathway-item-actions">
                              <span className={`pathway-item-arrow ${isExpanded ? '' : 'collapsed'}`}>▼</span>
                              <button
                                type="button"
                                className="pathway-dismiss-btn"
                                onClick={e => { e.stopPropagation(); dismiss(s.id, s.type); }}
                                title="Dispensar"
                                aria-label={`Dispensar ${s.title}`}
                              >
                                ✕
                              </button>
                            </div>
                          </button>
                          {isExpanded && renderDetail(s)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
