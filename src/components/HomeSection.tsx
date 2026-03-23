import { type SavedAttendance } from '../types';
import { type SectionKey } from '../types';

interface HomeSectionProps {
  draftInProgress: boolean;
  currentPatientName: string;
  currentAppointmentDateLabel: string;
  homeDraftPillLabel: string;
  homeContinueLabel: string;
  history: SavedAttendance[];
  patients: Array<{ id: string; patientKey: string; name: string; birthDate: string; contact: string; savedAt: string }>;
  recentHistory: SavedAttendance[];
  onSetActiveSection: (section: SectionKey) => void;
  onStartNewAttendance: (openAttendanceSection: boolean) => void;
  onLoadHistory: (entry: SavedAttendance) => void;
  onOpenRecentAttendance: (entry: SavedAttendance) => void;
}

export function HomeSection({
  draftInProgress,
  currentPatientName,
  homeContinueLabel,
  history,
  patients,
  recentHistory,
  onSetActiveSection,
  onStartNewAttendance,
  onOpenRecentAttendance,
}: HomeSectionProps) {
  return (
    <section className="home-dashboard">
      {/* Ação principal */}
      <div className="home-action-card card">
        {draftInProgress ? (
          <>
            <div className="home-action-info">
              <span className="pill subtle">Caso ativo</span>
              <strong>{currentPatientName || 'Paciente não informado'}</strong>
            </div>
            <div className="home-action-buttons">
              <button
                className="primary-button"
                type="button"
                onClick={() => onSetActiveSection('atendimento')}
              >
                {homeContinueLabel}
              </button>
              <button
                className="ghost-button caution-button"
                type="button"
                onClick={() => onStartNewAttendance(true)}
              >
                Reiniciar
              </button>
            </div>
          </>
        ) : (
          <div className="home-action-info">
            <span className="home-welcome-text">Nenhum caso em andamento</span>
            <button
              className="primary-button"
              type="button"
              onClick={() => onStartNewAttendance(true)}
            >
              Novo atendimento
            </button>
          </div>
        )}
      </div>

      {/* Atalhos dos módulos clínicos */}
      <div className="home-modules-grid">
        {([
          { key: 'protocolos' as SectionKey, label: 'Protocolos', desc: 'Decisão clínica' },
          { key: 'bloqueios' as SectionKey, label: 'Bloqueios', desc: 'Técnica por região' },
          { key: 'doses' as SectionKey, label: 'Doses', desc: 'Diluição e volume' },
          { key: 'referencia' as SectionKey, label: 'Ref. rápida', desc: 'Emergência e LAST' },
        ]).map((mod) => (
          <button
            key={mod.key}
            className="home-module-shortcut card"
            type="button"
            onClick={() => onSetActiveSection(mod.key)}
          >
            <strong>{mod.label}</strong>
            <span>{mod.desc}</span>
          </button>
        ))}
      </div>

      {/* Stats compactos */}
      <div className="home-stats-row">
        <button className="home-stat card" type="button" onClick={() => onSetActiveSection('historico')}>
          <strong>{history.length}</strong>
          <span>Atendimentos</span>
        </button>
        <button className="home-stat card" type="button" onClick={() => onSetActiveSection('pacientes')}>
          <strong>{patients.length}</strong>
          <span>Pacientes</span>
        </button>
      </div>

      {/* Últimos atendimentos */}
      {recentHistory.length > 0 && (
        <div className="home-recent card">
          <h3>Recentes</h3>
          <div className="home-recent-list">
            {recentHistory.slice(0, 5).map((entry) => (
              <button
                key={entry.savedAt}
                className="home-recent-item"
                type="button"
                onClick={() => onOpenRecentAttendance(entry)}
              >
                <strong>{entry.form.patientName || 'Sem nome'}</strong>
                <span>{new Date(entry.savedAt).toLocaleDateString('pt-BR')}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
