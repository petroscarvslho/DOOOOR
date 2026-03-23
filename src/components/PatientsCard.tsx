import { type AttendanceForm, type PatientRecord } from '../types';
import { formatDate, formatDateTime } from '../utils/formatters';

interface PatientsCardProps {
  form: AttendanceForm;
  patients: PatientRecord[];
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
  patientKey,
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
          <p className="card-meta">
            {patientStamp || 'Pacientes salvos localmente para reutilizar no atendimento.'}
          </p>
        </div>
        <span className="pill subtle">{patientItems.length} salvo(s)</span>
      </div>

      <div className="support-toolbar">
        <button
          className="secondary-button support-main-button"
          type="button"
          onClick={onSavePatient}
          disabled={!form.patientName.trim()}
        >
          Salvar paciente
        </button>
        <p className="support-toolbar-note">Ação principal desta área: guardar ou reaproveitar dados rápidos para o caso ativo.</p>
      </div>

      {patientFeedback ? <p className="status-note">{patientFeedback}</p> : null}

      <p className="history-copy support-copy">
        {patientKey
          ? 'A lista abaixo usa o nome atual do formulário como filtro.'
          : 'Digite o nome do paciente para filtrar ou escolha um dos últimos salvos.'}
      </p>

      {patientItems.length ? (
        <div className="history-list">
          {patientItems.map((entry) => (
            <article className="history-item support-item" key={entry.id}>
              <div className="history-item-top support-item-top">
                <div className="support-item-body">
                  <strong>{entry.name}</strong>
                  <p className="support-item-meta">
                    {entry.birthDate ? `Nascimento: ${formatDate(entry.birthDate)}` : 'Nascimento não informado'}
                  </p>
                  <p className="support-item-meta">{entry.contact || 'Contato não informado'}</p>
                  <p className="support-item-meta">Último salvamento: {formatDateTime(entry.savedAt)}</p>
                </div>
                <div className="item-actions support-item-actions">
                  <button
                    className="secondary-button support-main-button history-button"
                    type="button"
                    onClick={() => onLoadPatient(entry)}
                  >
                    Usar
                  </button>
                  <button
                    className="ghost-button danger-button support-danger-button history-button"
                    type="button"
                    onClick={() => onDeletePatient(entry)}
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
          <p>
            {patientKey
              ? 'Nenhum paciente salvo ainda com este nome.'
              : 'Nenhum paciente salvo no cadastro local.'}
          </p>
        </div>
      )}
    </article>
  );
}
