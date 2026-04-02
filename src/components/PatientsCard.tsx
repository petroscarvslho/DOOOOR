import { type AttendanceForm, type PatientRecord } from '../types';
import { formatDate } from '../utils/formatters';

interface PatientsCardProps {
  form: AttendanceForm;
  patientKey: string;
  patientStamp: string;
  patientFeedback: string;
  patientItems: PatientRecord[];
  onSavePatient: () => void;
  onLoadPatient: (entry: PatientRecord) => void;
  onDeletePatient: (entry: PatientRecord) => void;
}

export function PatientsCard({
  form,
  patientKey: _patientKey,
  patientStamp,
  patientFeedback,
  patientItems,
  onSavePatient,
  onLoadPatient,
  onDeletePatient,
}: PatientsCardProps) {
  return (
    <article className="card support-card">
      <div className="card-header">
        <div>
          <p className="card-kicker">Pacientes</p>
          <h2>Cadastro local</h2>
          <p className="card-meta">{patientStamp || 'Salvos localmente.'}</p>
        </div>
        <span className="pill subtle">{patientItems.length} salvo(s)</span>
      </div>

      <div className="support-toolbar">
        <button
          className="secondary-button support-main-button"
          type="button"
          onClick={onSavePatient}
          disabled={!form.patientName.trim()}
          aria-label="Salvar dados do paciente atual"
        >
          Salvar paciente
        </button>
      </div>

      {patientFeedback ? <p className="status-note">{patientFeedback}</p> : null}

      {patientItems.length ? (
        <div className="history-list">
          {patientItems.map((entry) => (
            <article className="history-item support-item" key={entry.id}>
              <div className="history-item-top support-item-top">
                <div className="support-item-body">
                  <strong>{entry.name}</strong>
                  <p className="support-item-meta">
                    {entry.birthDate ? formatDate(entry.birthDate) : '—'}
                  </p>
                  {entry.contact && <p className="support-item-meta patient-contact">{entry.contact}</p>}
                </div>
                <div className="item-actions support-item-actions">
                  <button
                    className="secondary-button support-main-button history-button"
                    type="button"
                    onClick={() => onLoadPatient(entry)}
                    aria-label={`Usar dados de ${entry.name}`}
                  >
                    Usar
                  </button>
                  <button
                    className="ghost-button danger-button support-danger-button history-button"
                    type="button"
                    onClick={() => onDeletePatient(entry)}
                    aria-label={`Remover paciente ${entry.name}`}
                  >
                    Remover
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-state-icon">👤</p>
          <p><strong>Nenhum paciente salvo</strong></p>
          <p className="empty-state-hint">Preencha um atendimento e clique em "Salvar paciente" para vê-lo aqui.</p>
        </div>
      )}
    </article>
  );
}

export default PatientsCard;
