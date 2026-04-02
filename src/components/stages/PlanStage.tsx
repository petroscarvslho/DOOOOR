import { memo } from 'react';
import type { AttendanceForm } from '../../types';

interface Props {
  form: AttendanceForm;
  updateForm: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onFormChange?: () => void;
}

export const PlanStage = memo(function PlanStage({ form, updateForm, collapsed, onToggleCollapse, onFormChange }: Props) {
  const handleChange = <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => {
    updateForm(key, value);
    onFormChange?.();
  };

  const handleCareBranchChange = (newValue: string) => {
    if (form.careBranch === 'Procedimental' && newValue !== 'Procedimental') {
      const hasProc = form.procedureTarget || form.procedureTechnique || form.procedureSolutionDilution;
      if (hasProc && !window.confirm('Trocar ramo vai limpar dados do procedimento. Continuar?')) {
        return;
      }
    }
    handleChange('careBranch', newValue);
  };

  return (
    <section id="attendance-stage-plan" className="form-section form-stage stage-plan field-span-2">
      <button
        className="form-stage-headline stage-header-toggle cursor-pointer"
        onClick={onToggleCollapse}
        type="button"
        aria-expanded={!collapsed}
        aria-controls="stage-content-4"
      >
        <span className="form-stage-index">5</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Plano</p>
          <h3>Plano terapêutico</h3>
        </div>
        <span className={`stage-collapse-indicator ${collapsed ? 'collapsed' : ''}`}>▼</span>
      </button>

      {!collapsed && (
        <div id="stage-content-4" className="plan-grid">
          <label className="field">
            <span>Ramo terapêutico</span>
            <select
              value={form.careBranch}
              onChange={(event) => handleCareBranchChange(event.target.value)}
            >
              <option value="">Selecione</option>
              <option value="Conservador">Conservador</option>
              <option value="Procedimental">Procedimental</option>
            </select>
          </label>

          <label className="field grid-span-full">
            <span>Conduta principal</span>
            <textarea
              rows={4}
              maxLength={2000}
              placeholder="Ex: 1. Prescrever fisioterapia 2x/semana, 2. Iniciar anti-inflamatório durante 7 dias, 3. Bloqueio facetário de reavaliação em 2 semanas"
              value={form.conduct}
              onChange={(event) => handleChange('conduct', event.target.value)}
            />
            <div className="textarea-char-count">{form.conduct.length} caracteres</div>
          </label>

          <label className="field grid-span-full">
            <span>Próximos passos</span>
            <textarea
              rows={3}
              maxLength={2000}
              placeholder="Ex: retorno, ajuste terapêutico, reavaliação, solicitação de exame"
              value={form.nextSteps}
              onChange={(event) => handleChange('nextSteps', event.target.value)}
            />
            <div className="textarea-char-count">{form.nextSteps.length} caracteres</div>
          </label>

          {form.careBranch === 'Procedimental' && (
            <label className="field grid-span-full">
              <span>Fatores adicionais quando houver procedimento</span>
              <textarea
                rows={2}
                maxLength={2000}
                placeholder="Ex: evitar em caso de infecção local, repouso 48h pós-procedimento obrigatório, risco moderado de complicação vascular"
                value={form.procedureAdditionalFactors}
                onChange={(event) => handleChange('procedureAdditionalFactors', event.target.value)}
              />
            </label>
          )}
        </div>
      )}
    </section>
  );
});
