import { memo, useState, useEffect } from 'react';
import type { AttendanceForm } from '../../types';

// Lazy-load condutas data
type DiagnosisInfo = { id: string; diagnostico: string; mecanismo: string; cid10: string[] };
let cachedDiagnoses: DiagnosisInfo[] | null = null;
let loadPromise: Promise<DiagnosisInfo[]> | null = null;

function loadDiagnoses(): Promise<DiagnosisInfo[]> {
  if (cachedDiagnoses) return Promise.resolve(cachedDiagnoses);
  if (loadPromise) return loadPromise;
  loadPromise = import('../../data/condutas').then(m => {
    const result = m.getAllDiagnoses();
    cachedDiagnoses = result;
    return result;
  });
  return loadPromise;
}

const MECANISMO_LABELS: Record<string, string> = {
  nociceptivo: 'Nociceptivo',
  neuropatico: 'Neuropático',
  nociplastico: 'Nociplástico',
  misto: 'Misto',
};

interface Props {
  form: AttendanceForm;
  updateForm: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onFormChange?: () => void;
}

export const SynthesisStage = memo(function SynthesisStage({ form, updateForm, collapsed, onToggleCollapse, onFormChange }: Props) {
  const [showEvolution, setShowEvolution] = useState(false);
  const [diagnoses, setDiagnoses] = useState<DiagnosisInfo[] | null>(cachedDiagnoses);

  useEffect(() => {
    if (!diagnoses) {
      loadDiagnoses().then(setDiagnoses);
    }
  }, [diagnoses]);

  const handleChange = <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => {
    updateForm(key, value);
    onFormChange?.();
  };

  const selectedDiag = diagnoses?.find(d => d.id === form.diagnosis);
  const hasInstrumentScores = form.instrumentScores && Object.keys(form.instrumentScores).length > 0;

  return (
    <section id="attendance-stage-summary" className="form-section form-stage stage-summary field-span-2">
      <button
        className="form-stage-headline stage-header-toggle cursor-pointer"
        onClick={onToggleCollapse}
        type="button"
        aria-expanded={!collapsed}
        aria-controls="stage-content-3"
      >
        <span className="form-stage-index">4</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Síntese</p>
          <h3>Síntese clínica</h3>
        </div>
        <span className={`stage-collapse-indicator ${collapsed ? 'collapsed' : ''}`}>▼</span>
      </button>

      {!collapsed && (
        <div id="stage-content-3" className="summary-grid">
          {hasInstrumentScores && (
            <div className="synthesis-instruments grid-span-full">
              <h4 className="synthesis-instruments-title">Instrumentos Aplicados</h4>
              <div className="synthesis-instruments-list">
                {Object.entries(form.instrumentScores ?? {}).map(([key, value]) => (
                  <div key={key} className="synthesis-instrument-item">
                    <span className="instrument-name">{key}</span>
                    <span className="instrument-score">{value.score}/{value.max}</span>
                    <span className="instrument-label">— {value.label}</span>
                  </div>
                ))}
              </div>
              <a href="#attendance-stage-instruments" className="synthesis-instruments-link">
                Abrir Instrumentos
              </a>
            </div>
          )}
        </div>
      )}

      {!collapsed && (
        <div className="summary-grid">
          {/* DIAGNOSIS SELECTOR */}
          <div className="field grid-span-full diagnosis-selector-field">
            {!diagnoses && (
              <div style={{ padding: '1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                <div className="section-loader-spinner" style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'center', gap: '0.25rem' }} aria-hidden="true">
                  <div className="section-loader-dot" />
                  <div className="section-loader-dot" />
                  <div className="section-loader-dot" />
                </div>
                <span>Carregando diagnósticos</span>
              </div>
            )}
            {diagnoses && (
              <label>
                <span>Diagnóstico</span>
                <select
                  className="diagnosis-select"
                  value={form.diagnosis}
                  onChange={(e) => {
                    handleChange('diagnosis', e.target.value);
                    // Auto-fill mainHypothesis if empty
                    const diag = diagnoses?.find(d => d.id === e.target.value);
                    if (diag && !form.mainHypothesis.trim()) {
                      handleChange('mainHypothesis', diag.diagnostico);
                    }
                  }}
                >
                  <option value="">Selecione o diagnóstico...</option>
                  {diagnoses?.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.diagnostico} — {MECANISMO_LABELS[d.mecanismo] || d.mecanismo} ({d.cid10.join(', ')})
                    </option>
                  ))}
                </select>
                {selectedDiag && (
                  <div className="diagnosis-badge-row">
                    <span className={`diagnosis-mechanism-badge mechanism-${selectedDiag.mecanismo}`}>
                      {MECANISMO_LABELS[selectedDiag.mecanismo]}
                    </span>
                    <span className="diagnosis-cid-badge">
                      CID-10: {selectedDiag.cid10.join(', ')}
                    </span>
                  </div>
                )}
              </label>
            )}
          </div>

          {/* GROUP 1: SÍNTESE DO CASO */}
          <label className="field grid-span-full">
            <span>Hipótese principal</span>
            <textarea
              rows={3}
              maxLength={2000}
              placeholder="Ex: lombalgia de origem mecânica com componente nociceptivo, síndrome do piriforme"
              value={form.mainHypothesis}
              onChange={(event) => handleChange('mainHypothesis', event.target.value)}
            />
            <div className="textarea-char-count">{form.mainHypothesis.length} caracteres</div>
          </label>

          <label className="field grid-span-full">
            <span>Síndrome ou região-alvo</span>
            <input
              type="text"
              placeholder="Ex: síndrome facetária lombar, cervicalgia mecânica, síndrome piriforme"
              value={form.syndromeOrTargetRegion}
              onChange={(event) => handleChange('syndromeOrTargetRegion', event.target.value)}
            />
          </label>

          <label className="field grid-span-full">
            <span>Caminho clínico inicial</span>
            <textarea
              rows={2}
              maxLength={2000}
              placeholder="Ex: Abordagem conservadora escalonada, intervencionista precoce..."
              value={form.initialClinicalPath}
              onChange={(event) => handleChange('initialClinicalPath', event.target.value)}
            />
            <div className="textarea-char-count">{form.initialClinicalPath.length} caracteres</div>
          </label>

          <label className="field grid-span-full">
            <span>Meta funcional</span>
            <textarea
              rows={3}
              maxLength={2000}
              placeholder="Ex: retorno ao trabalho, redução da dor em repouso, melhora da mobilidade"
              value={form.functionalGoal}
              onChange={(event) => handleChange('functionalGoal', event.target.value)}
            />
            <div className="textarea-char-count">{form.functionalGoal.length} caracteres</div>
          </label>
        </div>
      )}

      {/* GROUP 2: EVOLUÇÃO E ACOMPANHAMENTO (COLLAPSIBLE) */}
      {!collapsed && (
        <div className="synthesis-subgroup-collapsible">
          <button
            type="button"
            className="synthesis-subgroup-header"
            onClick={() => setShowEvolution(!showEvolution)}
            aria-expanded={showEvolution}
          >
            <span>Evolução e acompanhamento</span>
            <span className={`synthesis-subgroup-arrow ${showEvolution ? '' : 'collapsed'}`}>▼</span>
          </button>

          {showEvolution && (
            <div className="synthesis-subgroup-content">
              <label className="field grid-span-full">
                <span>Resumo de evolução livre</span>
                <textarea
                  rows={3}
                  maxLength={2000}
                  placeholder="Ex: melhora progressiva de 30% na dor em repouso com ganho funcional parcial (voltou a caminhar 20 min), porém ainda com restrição para atividades domésticas"
                  value={form.evolutionSummary}
                  onChange={(event) => handleChange('evolutionSummary', event.target.value)}
                />
              </label>

              <label className="field">
                <span>Data da última visita</span>
                <input
                  type="date"
                  value={form.previousVisitDate}
                  onChange={(event) => handleChange('previousVisitDate', event.target.value)}
                />
              </label>

              <label className="field">
                <span>Intervalo desde a última visita</span>
                <select
                  value={form.previousVisitInterval}
                  onChange={(event) => handleChange('previousVisitInterval', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Até 7 dias">Até 7 dias</option>
                  <option value="8 a 30 dias">8 a 30 dias</option>
                  <option value="1 a 3 meses">1 a 3 meses</option>
                  <option value="Mais de 3 meses">Mais de 3 meses</option>
                </select>
              </label>

              <label className="field">
                <span>Sequência no acompanhamento</span>
                <select
                  value={form.visitSequence}
                  onChange={(event) => handleChange('visitSequence', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Primeira visita">Primeira visita</option>
                  <option value="2ª visita">2ª visita</option>
                  <option value="3ª visita">3ª visita</option>
                  <option value="4ª visita ou mais">4ª visita ou mais</option>
                </select>
              </label>

              <label className="field">
                <span>Comparação com visita anterior</span>
                <select
                  value={form.previousVisitComparison}
                  onChange={(event) => handleChange('previousVisitComparison', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Primeira visita">Primeira visita</option>
                  <option value="Melhorou">Melhorou</option>
                  <option value="Sem mudança relevante">Sem mudança relevante</option>
                  <option value="Piorou">Piorou</option>
                </select>
              </label>

              <label className="field">
                <span>Evolução global do quadro</span>
                <select
                  value={form.caseEvolution}
                  onChange={(event) => handleChange('caseEvolution', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Favorável">Favorável</option>
                  <option value="Estável">Estável</option>
                  <option value="Desfavorável">Desfavorável</option>
                </select>
              </label>

              <label className="field">
                <span>Resposta ao plano anterior</span>
                <select
                  value={form.priorPlanResponse}
                  onChange={(event) => handleChange('priorPlanResponse', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Boa resposta">Boa resposta</option>
                  <option value="Resposta parcial">Resposta parcial</option>
                  <option value="Sem resposta relevante">Sem resposta relevante</option>
                  <option value="Intolerância ou piora">Intolerância ou piora</option>
                </select>
              </label>

              <label className="field">
                <span>Adesão ao plano anterior</span>
                <select
                  value={form.priorPlanAdherence}
                  onChange={(event) => handleChange('priorPlanAdherence', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Adequada">Adequada</option>
                  <option value="Parcial">Parcial</option>
                  <option value="Baixa ou ausente">Baixa ou ausente</option>
                  <option value="Não se aplica">Não se aplica</option>
                </select>
              </label>

              <label className="field">
                <span>Evolução da dor desde a última visita</span>
                <select
                  value={form.painEvolutionSinceLastVisit}
                  onChange={(event) => handleChange('painEvolutionSinceLastVisit', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Dor menor">Dor menor</option>
                  <option value="Dor estável">Dor estável</option>
                  <option value="Dor maior">Dor maior</option>
                </select>
              </label>

              <label className="field">
                <span>Evolução funcional desde a última visita</span>
                <select
                  value={form.functionalEvolutionSinceLastVisit}
                  onChange={(event) => handleChange('functionalEvolutionSinceLastVisit', event.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Funciona melhor">Funciona melhor</option>
                  <option value="Sem mudança funcional relevante">Sem mudança funcional relevante</option>
                  <option value="Funciona pior">Funciona pior</option>
                </select>
              </label>
            </div>
          )}
        </div>
      )}
    </section>
  );
});
