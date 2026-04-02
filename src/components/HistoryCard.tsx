import { type SavedAttendance } from '../types';
import { formatDate, formatDateTime } from '../utils/formatters';

interface HistoryCardProps {
  entries: SavedAttendance[];
  history: SavedAttendance[];
  patientKey: string;
  historyStamp: string;
  summaryMode?: boolean;
  onLoadHistory: (entry: SavedAttendance) => void;
  onDeleteHistory: (entry: SavedAttendance) => void;
  onOpenRecentAttendance?: (entry: SavedAttendance) => void;
  onExportAttendance?: (entry: SavedAttendance) => void;
  onExportAttendanceJSON?: (entry: SavedAttendance) => void;
  onExportHistoryCSV?: () => void;
}

export function HistoryCard({
  entries,
  history,
  patientKey,
  historyStamp,
  summaryMode = false,
  onLoadHistory,
  onDeleteHistory,
  onOpenRecentAttendance,
  onExportAttendance,
  onExportAttendanceJSON,
  onExportHistoryCSV,
}: HistoryCardProps) {
  const heading = summaryMode ? 'Histórico recente' : patientKey ? 'Atendimentos do paciente' : 'Últimos salvos';
  const meta = summaryMode
    ? 'Retome rapidamente atendimentos já salvos no formulário.'
    : historyStamp || 'Salvos localmente.';
  const countLabel = summaryMode
    ? entries.length === 0
      ? 'Sem recentes'
      : entries.length === 1
        ? '1 recente'
        : `${entries.length} recentes`
    : patientKey
      ? `${entries.length} registro(s)`
      : `${history.length} no total`;

  return (
    <article
      className={
        summaryMode
          ? 'card history-card support-card history-card-summary history-card-home-summary'
          : 'card history-card support-card'
      }
    >
      <div className="card-header">
        <div>
          <p className="card-kicker">Histórico</p>
          <h2>{heading}</h2>
          <p className="card-meta">{meta}</p>
        </div>
        <span className="pill subtle">{countLabel}</span>
      </div>

      {!summaryMode && onExportHistoryCSV && entries.length > 0 ? (
        <div className="support-toolbar">
          <button
            className="secondary-button support-main-button"
            type="button"
            onClick={onExportHistoryCSV}
            title="Exportar histórico como CSV"
          >
            Exportar CSV
          </button>
        </div>
      ) : null}

      {entries.length ? (
        <div className={summaryMode ? 'history-list history-list-summary' : 'history-list'}>
          {entries.map((entry) => (
            <article
              className={
                summaryMode ? 'history-item support-item history-item-summary' : 'history-item support-item'
              }
              key={entry.id}
            >
              <div
                className={
                  summaryMode ? 'history-item-top support-item-top history-item-top-summary' : 'history-item-top support-item-top'
                }
              >
                <div className={summaryMode ? 'support-item-body support-item-body-summary' : 'support-item-body'}>
                  <strong>{entry.patientName}</strong>
                  <p className="support-item-meta">
                    {formatDate(entry.appointmentDate)} • salvo em {formatDateTime(entry.savedAt)}
                  </p>
                </div>
                <div className="item-actions support-item-actions">
                  <button
                    className={
                      summaryMode
                        ? 'secondary-button history-button history-button-summary'
                        : 'secondary-button support-main-button history-button'
                    }
                    type="button"
                    title={`Retomar atendimento salvo de ${entry.patientName}`}
                    onClick={() =>
                      summaryMode && onOpenRecentAttendance
                        ? onOpenRecentAttendance(entry)
                        : onLoadHistory(entry)
                    }
                  >
                    {summaryMode ? 'Retomar atendimento' : 'Retomar'}
                  </button>
                  {!summaryMode && onExportAttendance ? (
                    <button
                      className="ghost-button history-button"
                      type="button"
                      onClick={() => onExportAttendance(entry)}
                      title="Exportar atendimento como texto"
                    >
                      📄
                    </button>
                  ) : null}
                  {!summaryMode && onExportAttendanceJSON ? (
                    <button
                      className="secondary-button history-button"
                      type="button"
                      onClick={() => onExportAttendanceJSON(entry)}
                      title="Exportar atendimento como JSON"
                    >
                      JSON
                    </button>
                  ) : null}
                  {!summaryMode ? (
                    <button
                      className="ghost-button danger-button support-danger-button history-button"
                      type="button"
                      onClick={() => onDeleteHistory(entry)}
                      aria-label={`Remover atendimento de ${entry.patientName}`}
                    >
                      Remover
                    </button>
                  ) : null}
                </div>
              </div>
              <p className={summaryMode ? 'history-complaint support-item-note support-item-note-summary' : 'history-complaint support-item-note'}>
                {entry.chiefComplaint
                  ? entry.chiefComplaint.length > 80
                    ? entry.chiefComplaint.substring(0, 80) + '…'
                    : entry.chiefComplaint
                  : 'Sem queixa principal registrada.'}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className={summaryMode ? 'empty-state empty-state-summary' : 'empty-state'}>
          <p className="empty-state-icon">📋</p>
          <p><strong>Nenhum atendimento salvo</strong></p>
          <p className="empty-state-hint">Complete um atendimento e clique em "Salvar" para registrar no histórico.</p>
        </div>
      )}
    </article>
  );
}

export default HistoryCard;
