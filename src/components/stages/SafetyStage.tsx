import { memo, useState } from 'react';
import type { AttendanceForm } from '../../types';

interface Props {
  form: AttendanceForm;
  updateForm: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onFormChange?: () => void;
}

export const SafetyStage = memo(function SafetyStage({ form, updateForm, collapsed, onToggleCollapse, onFormChange }: Props) {
  const [openSubs, setOpenSubs] = useState<Set<string>>(new Set(['redflags']));

  const toggleSub = (id: string) => {
    setOpenSubs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleChange = <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => {
    updateForm(key, value);
    onFormChange?.();
  };

  return (
    <section id="attendance-stage-safety" className="form-section form-stage stage-safety field-span-2">
      <button
        className="form-stage-headline stage-header-toggle cursor-pointer"
        onClick={onToggleCollapse}
        type="button"
        aria-expanded={!collapsed}
        aria-controls="stage-content-2"
      >
        <span className="form-stage-index">3</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Segurança</p>
          <h3>Segurança clínica</h3>
        </div>
        <span className={`stage-collapse-indicator ${collapsed ? 'collapsed' : ''}`}>▼</span>
      </button>

      {!collapsed && (
        <div id="stage-content-2" className="safety-groups">
          {/* Subsection 1: Red flags e sinais maiores */}
          <div className={`safety-subsection safety-subsection-danger ${openSubs.has('redflags') ? 'open' : ''}`}>
            <button
              type="button"
              className="safety-subsection-header"
              onClick={() => toggleSub('redflags')}
              aria-expanded={openSubs.has('redflags')}
            >
              <span className="safety-subsection-title">Red flags e sinais maiores</span>
              <span className={`safety-subsection-arrow ${openSubs.has('redflags') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {openSubs.has('redflags') && (
              <div className="safety-subsection-content">
                <label className="field">
                  <span>Instabilidade clínica</span>
                  <select
                    value={form.clinicalInstabilityStatus}
                    onChange={(event) => handleChange('clinicalInstabilityStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Suspeita">Suspeita</option>
                    <option value="Presente">Presente</option>
                    <option value="Em avaliação">Em avaliação</option>
                  </select>
                </label>

                <label className="field">
                  <span>Déficit neurológico novo</span>
                  <select
                    value={form.newNeurologicalDeficitStatus}
                    onChange={(event) => handleChange('newNeurologicalDeficitStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Suspeita">Suspeita</option>
                    <option value="Presente">Presente</option>
                    <option value="Em avaliação">Em avaliação</option>
                  </select>
                </label>

                <label className="field">
                  <span>Perda ponderal inexplicada</span>
                  <select
                    value={form.unexplainedWeightLossStatus}
                    onChange={(event) => handleChange('unexplainedWeightLossStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Suspeita">Suspeita</option>
                    <option value="Presente">Presente</option>
                    <option value="Em avaliação">Em avaliação</option>
                  </select>
                </label>

                <label className="field">
                  <span>Disfunção esfincteriana</span>
                  <select
                    value={form.sphincterDysfunctionStatus}
                    onChange={(event) => handleChange('sphincterDysfunctionStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Suspeita">Suspeita</option>
                    <option value="Presente">Presente</option>
                    <option value="Em avaliação">Em avaliação</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Subsection 2: Riscos sistemicos */}
          <div className={`safety-subsection ${openSubs.has('systemic') ? 'open' : ''}`}>
            <button
              type="button"
              className="safety-subsection-header"
              onClick={() => toggleSub('systemic')}
              aria-expanded={openSubs.has('systemic')}
            >
              <span className="safety-subsection-title">Riscos sistemicos</span>
              <span className={`safety-subsection-arrow ${openSubs.has('systemic') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {openSubs.has('systemic') && (
              <div className="safety-subsection-content">
                <label className="field">
                  <span>Anticoagulante</span>
                  <select
                    value={form.anticoagulantStatus}
                    onChange={(event) => handleChange('anticoagulantStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Infecção</span>
                  <select
                    value={form.infectionStatus}
                    onChange={(event) => handleChange('infectionStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Suspeita">Suspeita</option>
                    <option value="Confirmada">Confirmada</option>
                  </select>
                </label>

                <label className="field">
                  <span>Gestação</span>
                  <select
                    value={form.pregnancyStatus}
                    onChange={(event) => handleChange('pregnancyStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field grid-span-full">
                  <span>Comorbidade relevante</span>
                  <textarea
                    rows={2}
                    maxLength={2000}
                    placeholder="Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento"
                    value={form.relevantComorbidity}
                    onChange={(event) => handleChange('relevantComorbidity', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>História oncológica ativa</span>
                  <select
                    value={form.activeCancerHistoryStatus}
                    onChange={(event) => handleChange('activeCancerHistoryStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Imunossupressão relevante</span>
                  <select
                    value={form.relevantImmunosuppressionStatus}
                    onChange={(event) => handleChange('relevantImmunosuppressionStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Subsection 3: Sinais locais */}
          <div className={`safety-subsection ${openSubs.has('local') ? 'open' : ''}`}>
            <button
              type="button"
              className="safety-subsection-header"
              onClick={() => toggleSub('local')}
              aria-expanded={openSubs.has('local')}
            >
              <span className="safety-subsection-title">Sinais locais</span>
              <span className={`safety-subsection-arrow ${openSubs.has('local') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {openSubs.has('local') && (
              <div className="safety-subsection-content">
                <label className="field">
                  <span>Febre atual</span>
                  <select
                    value={form.currentFeverStatus}
                    onChange={(event) => handleChange('currentFeverStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Calafrios atuais</span>
                  <select
                    value={form.currentChillsStatus}
                    onChange={(event) => handleChange('currentChillsStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Infecção local no sítio</span>
                  <select
                    value={form.localSiteInfectionStatus}
                    onChange={(event) => handleChange('localSiteInfectionStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Suspeita">Suspeita</option>
                    <option value="Confirmada">Confirmada</option>
                  </select>
                </label>

                <label className="field">
                  <span>Secreção local</span>
                  <select
                    value={form.localSecretionStatus}
                    onChange={(event) => handleChange('localSecretionStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Hiperemia local</span>
                  <select
                    value={form.localHyperemiaStatus}
                    onChange={(event) => handleChange('localHyperemiaStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Edema local</span>
                  <select
                    value={form.localEdemaStatus}
                    onChange={(event) => handleChange('localEdemaStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Calor local</span>
                  <select
                    value={form.localHeatStatus}
                    onChange={(event) => handleChange('localHeatStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Dor local à palpação</span>
                  <select
                    value={form.localTendernessStatus}
                    onChange={(event) => handleChange('localTendernessStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Limitação funcional por dor local</span>
                  <select
                    value={form.localPainFunctionalLimitationStatus}
                    onChange={(event) => handleChange('localPainFunctionalLimitationStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Exposição recente a procedimento no local</span>
                  <select
                    value={form.recentLocalProcedureExposureStatus}
                    onChange={(event) => handleChange('recentLocalProcedureExposureStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field">
                  <span>Trauma local recente</span>
                  <select
                    value={form.recentLocalTraumaStatus}
                    onChange={(event) => handleChange('recentLocalTraumaStatus', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </label>

                <label className="field grid-span-full">
                  <span>Alergias</span>
                  <textarea
                    rows={2}
                    maxLength={2000}
                    placeholder="Ex: penicilina (anafilaxia), iodo, latex, dipirona"
                    value={form.allergies}
                    onChange={(event) => handleChange('allergies', event.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Subsection 4: Contexto complementar */}
          <div className={`safety-subsection ${openSubs.has('context') ? 'open' : ''}`}>
            <button
              type="button"
              className="safety-subsection-header"
              onClick={() => toggleSub('context')}
              aria-expanded={openSubs.has('context')}
            >
              <span className="safety-subsection-title">Contexto complementar</span>
              <span className={`safety-subsection-arrow ${openSubs.has('context') ? '' : 'collapsed'}`}>▼</span>
            </button>
            {openSubs.has('context') && (
              <div className="safety-subsection-content">
                <label className="field grid-span-full">
                  <span>Contexto de risco</span>
                  <textarea
                    rows={2}
                    maxLength={2000}
                    placeholder="Ex: imobilização prolongada, procedimento recente, estado geral comprometido"
                    value={form.riskContext}
                    onChange={(event) => handleChange('riskContext', event.target.value)}
                  />
                </label>

                <label className="field grid-span-full">
                  <span>Déficit basal</span>
                  <textarea
                    rows={2}
                    maxLength={2000}
                    placeholder="Limitações prévias relevantes para o caso atual"
                    value={form.baselineDeficit}
                    onChange={(event) => handleChange('baselineDeficit', event.target.value)}
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
});
