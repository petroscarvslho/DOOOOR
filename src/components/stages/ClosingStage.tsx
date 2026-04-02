import { memo } from 'react';
import type { AttendanceForm } from '../../types';

interface Props {
  form: AttendanceForm;
  updateForm: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onFormChange?: () => void;
  procedureBranchActive?: boolean;
}

export const ClosingStage = memo(function ClosingStage({ form, updateForm, collapsed, onToggleCollapse, onFormChange, procedureBranchActive }: Props) {
  const handleChange = <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => {
    updateForm(key, value);
    onFormChange?.();
  };

  const incompleteChecklists = [];
  if (procedureBranchActive) {
    if (form.procedureChecklistStatus && form.procedureChecklistStatus !== 'Conferido') {
      incompleteChecklists.push('Checklist pré-procedimento incompleto');
    }
    if (form.procedureMinimumDocumentationStatus && form.procedureMinimumDocumentationStatus !== 'Conferido') {
      incompleteChecklists.push('Documentação mínima incompleta');
    }
    if (form.procedureDischargeChecklistStatus && form.procedureDischargeChecklistStatus !== 'Conferido') {
      incompleteChecklists.push('Checklist de alta pós-procedimento incompleto');
    }
  }

  return (
    <section id="attendance-stage-closing" className="form-section form-stage stage-closing field-span-2">
      <button
        className="form-stage-headline stage-header-toggle cursor-pointer"
        onClick={onToggleCollapse}
        type="button"
        aria-expanded={!collapsed}
        aria-controls="stage-content-6"
      >
        <span className="form-stage-index">7</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Encerramento</p>
          <h3>Alta / encerramento</h3>
        </div>
        <span className={`stage-collapse-indicator ${collapsed ? 'collapsed' : ''}`}>▼</span>
      </button>

      {!collapsed && (
        <div id="stage-content-6">
          <>
            {incompleteChecklists.length > 0 && (
              <div className="closing-warnings grid-span-full" role="alert" aria-live="assertive">
                {incompleteChecklists.map((warning, index) => (
                  <div key={index} className="closing-warning">
                    <span className="warning-icon" aria-hidden="true">⚠</span>
                    <span className="warning-text">{warning}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="closing-grid">
          {procedureBranchActive ? (
            <label className="field">
              <span>Checklist de alta procedimental</span>
              <select
                value={form.procedureDischargeChecklistStatus}
                onChange={(event) => handleChange('procedureDischargeChecklistStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Pendente">Pendente</option>
                <option value="Conferido">Conferido</option>
              </select>
            </label>
          ) : null}

          <label className="field">
            <span>Registro mínimo da visita</span>
            <select
              value={form.visitMinimumRecordStatus}
              onChange={(event) => handleChange('visitMinimumRecordStatus', event.target.value)}
            >
              <option value="">Selecione</option>
              <option value="Pendente">Pendente</option>
              <option value="Conferido">Conferido</option>
            </select>
          </label>

          <label className="field">
            <span>Status final</span>
            <select
              value={form.finalStatus}
              onChange={(event) => handleChange('finalStatus', event.target.value)}
            >
              <option value="">Selecione</option>
              <option value="Alta com orientações">Alta com orientações</option>
              <option value="Em acompanhamento">Em acompanhamento</option>
              <option value="Retorno programado">Retorno programado</option>
              <option value="Encaminhado">Encaminhado</option>
            </select>
          </label>

          <label className="field">
            <span>Orientações</span>
            <textarea
              rows={3}
              maxLength={2000}
              placeholder="Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação"
              value={form.dischargeGuidance}
              onChange={(event) => handleChange('dischargeGuidance', event.target.value)}
            />
            <div className="textarea-char-count">{form.dischargeGuidance.length} caracteres</div>
          </label>

          <label className="field">
            <span>Observações</span>
            <textarea
              rows={4}
              maxLength={2000}
              placeholder="Ex: solicitou encaminhamento para fisioterapia, paciente relata importante melhora psicológica, aguardando resultado de ressonância para revisão do diagnóstico"
              value={form.notes}
              onChange={(event) => handleChange('notes', event.target.value)}
            />
            <div className="textarea-char-count">{form.notes.length} caracteres</div>
          </label>
            </div>
          </>
        </div>
      )}
    </section>
  );
});
