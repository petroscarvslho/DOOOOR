import { memo, useEffect } from 'react';
import type { AttendanceForm } from '../../types';

interface Props {
  form: AttendanceForm;
  updateForm: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onFormChange?: () => void;
}

export const ContextStage = memo(function ContextStage({ form, updateForm, collapsed, onToggleCollapse, onFormChange }: Props) {
  const handleChange = <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => {
    updateForm(key, value);
    onFormChange?.();
  };

  // Auto-fill date, time, and professional name on mount
  useEffect(() => {
    // Auto-fill appointment date with today's date if empty
    if (!form.appointmentDate) {
      const today = new Date().toISOString().split('T')[0];
      updateForm('appointmentDate', today);
    }

    // Auto-fill visit time with current time if empty
    if (!form.visitTime) {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      updateForm('visitTime', `${hours}:${minutes}`);
    }

    // Auto-fill professional name from localStorage if empty
    if (!form.professionalName) {
      const lastProfessional = localStorage.getItem('dor_last_professional');
      if (lastProfessional) {
        updateForm('professionalName', lastProfessional);
      }
    }
  }, []);

  const handleProfessionalNameBlur = (value: string) => {
    if (value) {
      localStorage.setItem('dor_last_professional', value);
    }
  };

  return (
    <section id="attendance-stage-context" className="form-section form-stage stage-context field-span-2">
      <button
        className="form-stage-headline stage-header-toggle cursor-pointer"
        onClick={onToggleCollapse}
        type="button"
        aria-expanded={!collapsed}
        aria-controls="stage-content-0"
      >
        <span className="form-stage-index">1</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Contexto</p>
          <h3>Contexto da visita</h3>
        </div>
        <span className={`stage-collapse-indicator ${collapsed ? 'collapsed' : ''}`}>▼</span>
      </button>

      {!collapsed && (
        <div id="stage-content-0" className="context-grid context-grid-expanded">
          <label className="field grid-span-full field-required">
            <span>Paciente <abbr className="required-mark" title="Obrigatório">*</abbr></span>
            <input
              type="text"
              aria-required="true"
              placeholder="Nome do paciente"
              value={form.patientName}
              onChange={(event) => handleChange('patientName', event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Nascimento</span>
            <input
              type="date"
              value={form.patientBirthDate}
              onChange={(event) => handleChange('patientBirthDate', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Contato</span>
            <input
              type="text"
              placeholder="Ex: (11) 98765-4321"
              value={form.patientContact}
              onChange={(event) => handleChange('patientContact', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Data</span>
            <input
              type="date"
              value={form.appointmentDate}
              onChange={(event) => handleChange('appointmentDate', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Hora da visita</span>
            <input
              type="time"
              value={form.visitTime}
              onChange={(event) => handleChange('visitTime', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Tipo de visita</span>
            <select
              value={form.visitType}
              onChange={(event) => handleChange('visitType', event.target.value)}
            >
              <option value="">Selecione</option>
              <option value="Primeira consulta">Primeira consulta</option>
              <option value="Retorno">Retorno</option>
              <option value="Intercorrência">Intercorrência</option>
            </select>
          </label>

          <label className="field">
            <span>Profissional</span>
            <input
              type="text"
              placeholder="Ex: Dra. Maria Silva"
              value={form.professionalName}
              onChange={(event) => handleChange('professionalName', event.target.value)}
              onBlur={(event) => handleProfessionalNameBlur(event.target.value)}
            />
          </label>
        </div>
      )}
    </section>
  );
});
