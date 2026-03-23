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
}: HistoryCardProps) {
  const heading = summaryMode ? 'Histórico recente' : patientKey ? 'Atendimentos do paciente' : 'Últimos salvos';
  const meta = summaryMode
    ? 'Retome rapidamente atendimentos já salvos no formulário.'
    : historyStamp || 'Atendimentos salvos localmente para carregar de volta no formulário.';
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

      {!summaryMode ? (
        <>
          <p className="history-copy support-copy">
            {patientKey
              ? 'Filtrado automaticamente pelo nome informado no atendimento atual.'
              : 'Digite o nome do paciente para ver apenas o histórico dele.'}
          </p>
          <p className="support-toolbar-note">Ação principal desta área: carregar um registro salvo e devolver o caso ao núcleo clínico.</p>
        </>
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
                    title={summaryMode ? `Retomar atendimento salvo de ${entry.patientName}` : undefined}
                    onClick={() =>
                      summaryMode && onOpenRecentAttendance
                        ? onOpenRecentAttendance(entry)
                        : onLoadHistory(entry)
                    }
                  >
                    {summaryMode ? 'Retomar atendimento' : 'Carregar'}
                  </button>
                  {!summaryMode ? (
                    <button
                      className="ghost-button danger-button support-danger-button history-button"
                      type="button"
                      onClick={() => onDeleteHistory(entry)}
                    >
                      Remover
                    </button>
                  ) : null}
                </div>
              </div>
              <p className={summaryMode ? 'history-complaint support-item-note support-item-note-summary' : 'history-complaint support-item-note'}>
                {entry.chiefComplaint || 'Sem queixa principal registrada.'}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className={summaryMode ? 'empty-state empty-state-summary' : 'empty-state'}>
          <p>
            {summaryMode
              ? 'Nenhum atendimento salvo ainda para retomar.'
              : patientKey
                ? 'Nenhum atendimento salvo ainda para este paciente.'
                : 'Nenhum atendimento salvo no histórico local.'}
          </p>
        </div>
      )}
    </article>
  );
}
