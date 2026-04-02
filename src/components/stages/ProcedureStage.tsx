import { memo, useEffect, useState } from 'react';
import type { AttendanceForm } from '../../types';
import type { Bloqueio } from '../../data/bloqueios';

interface Props {
  form: AttendanceForm;
  updateForm: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onFormChange?: () => void;
}

export const ProcedureStage = memo(function ProcedureStage({ form, updateForm, collapsed, onToggleCollapse, onFormChange }: Props) {
  const [bloqueios, setBloqueios] = useState<Bloqueio[]>([]);
  const [autoFillMessage, setAutoFillMessage] = useState('');
  const [openSubs, setOpenSubs] = useState<Set<string>>(new Set(['selecao', 'tecnica']));

  useEffect(() => {
    import('../../data/bloqueios').then(mod => setBloqueios(mod.bloqueiosData));
  }, []);

  const handleChange = <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => {
    updateForm(key, value);
    onFormChange?.();
  };

  const toggleSubsection = (subId: string) => {
    setOpenSubs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(subId)) {
        newSet.delete(subId);
      } else {
        newSet.add(subId);
      }
      return newSet;
    });
  };

  /** Auto-preenche campos do procedimento a partir de um bloqueio selecionado */
  const handleSelectBloqueio = (bloqueioId: string) => {
    const bloqueio = bloqueios.find((b) => b.id === bloqueioId);
    if (!bloqueio) return;
    handleChange('procedureTarget', bloqueio.alvo);
    handleChange('procedureTechnique', bloqueio.descricaoTecnica);
    handleChange('procedureSolutionDilution', bloqueio.solucao);
    handleChange('procedureVolume', bloqueio.volume);
    setAutoFillMessage(`Bloqueio "${bloqueio.titulo}" auto-preenchido com sucesso`);
    // Clear message after 3 seconds
    setTimeout(() => setAutoFillMessage(''), 3000);
  };

  return (
    <section id="attendance-stage-procedure" className="form-section form-stage stage-procedure field-span-2">
      <button
        className="form-stage-headline stage-header-toggle cursor-pointer"
        onClick={onToggleCollapse}
        type="button"
        aria-expanded={!collapsed}
        aria-controls="stage-content-5"
      >
        <span className="form-stage-index">6</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Procedimento</p>
          <h3>Ramo procedimental</h3>
        </div>
        <span className={`stage-collapse-indicator ${collapsed ? 'collapsed' : ''}`}>▼</span>
      </button>

      {!collapsed && (
        <div id="stage-content-5" className="form-grid">
          {/* Subsection 1: Seleção & Alvo */}
          <div className="procedure-subsection">
            <button
              type="button"
              className="procedure-sub-header cursor-pointer"
              onClick={() => toggleSubsection('selecao')}
              aria-expanded={openSubs.has('selecao')}
            >
              <span className="mr-1">
                {openSubs.has('selecao') ? '▼' : '▶'}
              </span>
              Seleção & Alvo
            </button>
            {openSubs.has('selecao') && (
              <div className="procedure-sub-content">
                <label className="field grid-span-full">
                  <span>Preencher a partir de bloqueio</span>
                  <select
                    value=""
                    onChange={(event) => {
                      if (event.target.value) handleSelectBloqueio(event.target.value);
                    }}
                  >
                    <option value="">Selecione um bloqueio para auto-preencher...</option>
                    {bloqueios.map((b) => (
                      <option key={b.id} value={b.id}>{b.titulo}</option>
                    ))}
                  </select>
                  {autoFillMessage && (
                    <div role="status" aria-live="polite" className="autofill-feedback">
                      {autoFillMessage}
                    </div>
                  )}
                </label>

                <label className="field">
                  <span>Alvo do procedimento</span>
                  <input
                    type="text"
                    placeholder="Ex: faceta lombar, epidural caudal, ponto gatilho"
                    value={form.procedureTarget}
                    onChange={(event) => handleChange('procedureTarget', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Lateralidade</span>
                  <select
                    value={form.procedureSide}
                    onChange={(event) => handleChange('procedureSide', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Direita">Direita</option>
                    <option value="Esquerda">Esquerda</option>
                    <option value="Bilateral">Bilateral</option>
                    <option value="Linha média">Linha média</option>
                  </select>
                </label>

                <label className="field">
                  <span>Checklist pré-procedimento</span>
                  <select
                    value={form.procedureChecklistStatus}
                    onChange={(event) => handleChange('procedureChecklistStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Conferido">Conferido</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Subsection 2: Técnica & Solução */}
          <div className="procedure-subsection">
            <button
              type="button"
              className="procedure-sub-header cursor-pointer"
              onClick={() => toggleSubsection('tecnica')}
              aria-expanded={openSubs.has('tecnica')}
            >
              <span className="mr-1">
                {openSubs.has('tecnica') ? '▼' : '▶'}
              </span>
              Técnica & Solução
            </button>
            {openSubs.has('tecnica') && (
              <div className="procedure-sub-content">
                <label className="field grid-span-full">
                  <span>Descrição técnica do procedimento</span>
                  <textarea
                    rows={5}
                    maxLength={4000}
                    placeholder="Auto-preenchido ao selecionar bloqueio. Edite conforme necessário."
                    value={form.procedureTechnique}
                    onChange={(event) => handleChange('procedureTechnique', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Solução / diluição</span>
                  <input
                    type="text"
                    placeholder="Ex: lidocaína 1% + dexametasona, SF 0,9% 5 ml"
                    value={form.procedureSolutionDilution}
                    onChange={(event) => handleChange('procedureSolutionDilution', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Volume</span>
                  <input
                    type="text"
                    placeholder="Ex: 3 ml, 5 ml, 10 ml"
                    value={form.procedureVolume}
                    onChange={(event) => handleChange('procedureVolume', event.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Subsection 3: Execução & Desfecho */}
          <div className="procedure-subsection">
            <button
              type="button"
              className="procedure-sub-header cursor-pointer"
              onClick={() => toggleSubsection('execucao')}
              aria-expanded={openSubs.has('execucao')}
            >
              <span className="mr-1">
                {openSubs.has('execucao') ? '▼' : '▶'}
              </span>
              Execução & Desfecho
            </button>
            {openSubs.has('execucao') && (
              <div className="procedure-sub-content">
                <label className="field">
                  <span>Resposta imediata</span>
                  <input
                    type="text"
                    placeholder="Ex: alívio de 70% da dor, dormência leve em raiz de L5, resposta excelente"
                    value={form.procedureImmediateResponse}
                    onChange={(event) => handleChange('procedureImmediateResponse', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Intercorrências</span>
                  <input
                    type="text"
                    placeholder="Ex: sem intercorrências, vasovagal leve com 20 seg de síncope, parestesia esperada durante injeção"
                    value={form.procedureIntercurrences}
                    onChange={(event) => handleChange('procedureIntercurrences', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Documentação mínima procedimental</span>
                  <select
                    value={form.procedureMinimumDocumentationStatus}
                    onChange={(event) => handleChange('procedureMinimumDocumentationStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Conferido">Conferido</option>
                  </select>
                </label>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
});
