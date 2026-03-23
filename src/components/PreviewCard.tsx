import { type AttendanceForm } from '../types';

interface PreviewCardProps {
  form: AttendanceForm;
  finalText: string;
  copyFeedback: string;
  statusMessage: string;
  onSaveHistory: () => void;
  onRefreshPreview: () => void;
  onCopy: () => void;
  onStartNewAttendance: () => void;
  onSetFinalText: (text: string) => void;
}

export function PreviewCard({
  form,
  finalText,
  copyFeedback,
  statusMessage,
  onSaveHistory,
  onRefreshPreview,
  onCopy,
  onStartNewAttendance,
  onSetFinalText,
}: PreviewCardProps) {
  return (
    <article className="card preview-card preview-card-support card-emphasis">
      <div className="preview-actions preview-actions-stack preview-actions-clinical">
        <button
          className="primary-button preview-action-save"
          type="button"
          onClick={onSaveHistory}
          disabled={!form.patientName.trim()}
        >
          Salvar
        </button>
        <button className="secondary-button preview-action-refresh" type="button" onClick={onRefreshPreview}>
          Atualizar
        </button>
        <button className="ghost-button preview-action-copy" type="button" onClick={onCopy}>
          {copyFeedback || 'Copiar'}
        </button>
        <button
          className="ghost-button caution-button preview-action-reset"
          type="button"
          title="Descartar o caso atual e abrir um novo atendimento"
          onClick={onStartNewAttendance}
        >
          Novo
        </button>
      </div>

      {statusMessage ? <p className="status-note">{statusMessage}</p> : null}

      <textarea
        className="final-textarea"
        rows={22}
        value={finalText}
        onChange={(event) => onSetFinalText(event.target.value)}
        placeholder="Preencha o formulário para gerar o texto clínico..."
      />
    </article>
  );
}
