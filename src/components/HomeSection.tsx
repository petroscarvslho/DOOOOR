import { useMemo } from 'react';
import { type SavedAttendance, type AttendanceForm, type SectionKey } from '../types';
import { DATA_COUNTS } from '../data/counts';

interface HomeSectionProps {
  draftInProgress: boolean;
  currentPatientName: string;
  homeContinueLabel: string;
  recentHistory: SavedAttendance[];
  form?: AttendanceForm;
  onSetActiveSection: (section: SectionKey) => void;
  onStartNewAttendance: (openAttendanceSection: boolean) => void;
  onOpenRecentAttendance: (entry: SavedAttendance) => void;
}

export function HomeSection({
  draftInProgress,
  currentPatientName,
  homeContinueLabel,
  recentHistory,
  form,
  onSetActiveSection,
  onStartNewAttendance,
  onOpenRecentAttendance,
}: HomeSectionProps) {
  const moduleShortcuts = useMemo(() => [
    { key: 'protocolos' as SectionKey, label: 'Protocolos', icon: '📋', desc: 'Protocolos de decisão clínica baseados em evidência', count: DATA_COUNTS.protocolos, color: 'mod-blue' },
    { key: 'bloqueios' as SectionKey, label: 'Bloqueios', icon: '💉', desc: 'Técnicas por região anatômica com descrição ASRA/SBA', count: DATA_COUNTS.bloqueios, color: 'mod-teal' },
    { key: 'doses' as SectionKey, label: 'Doses', icon: '💊', desc: 'Medicamentos com diluição, cautela e NNT', count: DATA_COUNTS.doses, color: 'mod-amber' },
    { key: 'instrumentos' as SectionKey, label: 'Instrumentos', icon: '📊', desc: 'Escalas validadas: DN4, PHQ-9, PCS, ODI e mais', count: DATA_COUNTS.instrumentos, color: 'mod-purple' },
    { key: 'referencia' as SectionKey, label: 'Referência rápida', icon: '📖', desc: 'Emergência, checklists, red flags', count: DATA_COUNTS.referencia, color: 'mod-red' },
  ], []);

  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <section className="home-dashboard">
      {/* Welcome header */}
      <div className="home-welcome">
        <div className="home-welcome-left">
          <h1 className="home-welcome-title">Clínica da Dor</h1>
          <p className="home-welcome-date">{today}</p>
        </div>
        <div className="home-welcome-stats">
          <div className="home-welcome-stat">
            <span className="home-welcome-stat-num">{recentHistory.length}</span>
            <span className="home-welcome-stat-label">Atendimentos</span>
          </div>
          <div className="home-welcome-stat">
            <span className="home-welcome-stat-num">{DATA_COUNTS.protocolos + DATA_COUNTS.bloqueios + DATA_COUNTS.doses}</span>
            <span className="home-welcome-stat-label">Referências</span>
          </div>
          <div className="home-welcome-stat">
            <span className="home-welcome-stat-num">{DATA_COUNTS.instrumentos}</span>
            <span className="home-welcome-stat-label">Instrumentos</span>
          </div>
        </div>
      </div>

      {/* Ação principal - atendimento em andamento ou novo */}
      <div className="home-hero-card">
        {draftInProgress ? (
          <>
            <div className="home-hero-status">
              <span className="home-hero-badge">Em andamento</span>
            </div>
            <div className="home-hero-info">
              <h2 className="home-hero-name">{currentPatientName || 'Paciente não informado'}</h2>
              {form?.chiefComplaint && (
                <p className="home-hero-complaint">{form.chiefComplaint}</p>
              )}
              <div className="home-hero-meta">
                {form?.examMode && (
                  <span className="pill exam-mode">{form.examMode === 'normal' ? 'Exame normal' : 'Exame alterado'}</span>
                )}
                {form?.painScore && (
                  <span className="pill exam-mode">NRS {form.painScore}/10</span>
                )}
                {form?.careBranch && (
                  <span className="pill exam-mode">{form.careBranch}</span>
                )}
              </div>
            </div>
            <div className="home-hero-actions">
              <button
                className="primary-button home-hero-btn"
                type="button"
                onClick={() => onSetActiveSection('atendimento')}
                aria-label={`Continuar atendimento de ${currentPatientName}`}
              >
                {homeContinueLabel}
              </button>
              <button
                className="ghost-button caution-button"
                type="button"
                onClick={() => onStartNewAttendance(true)}
                aria-label="Reiniciar atendimento"
              >
                Reiniciar
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="home-hero-empty">
              <span className="home-hero-empty-icon" aria-hidden="true">+</span>
              <div>
                <h2 className="home-hero-name">Novo atendimento</h2>
                <p className="home-hero-complaint">Inicie uma consulta de dor crônica</p>
              </div>
            </div>
            <button
              className="primary-button home-hero-btn"
              type="button"
              onClick={() => onStartNewAttendance(true)}
              aria-label="Iniciar novo atendimento"
            >
              Iniciar atendimento
            </button>
          </>
        )}
      </div>

      {/* Módulos clínicos - grid 3+2 */}
      <div className="home-section-label">Módulos clínicos</div>
      <div className="home-module-grid">
        {moduleShortcuts.map((mod) => (
          <button
            key={mod.key}
            className={`home-module-card ${mod.color}`}
            type="button"
            onClick={() => onSetActiveSection(mod.key)}
            aria-label={`${mod.label} (${mod.count} itens)`}
          >
            <span className="home-module-icon" aria-hidden="true">{mod.icon}</span>
            <div className="home-module-content">
              <div className="home-module-top-row">
                <strong>{mod.label}</strong>
                <span className="home-module-count">{mod.count}</span>
              </div>
              <span className="home-module-desc">{mod.desc}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Últimos atendimentos */}
      <div className="home-section-label">Últimos atendimentos</div>
      {recentHistory.length > 0 ? (
        <div className="home-recent card">
          <div className="home-recent-list">
            {recentHistory.slice(0, 5).map((entry) => (
              <div key={entry.id} className="home-recent-item">
                <div className="home-recent-main">
                  <button
                    className="home-recent-button"
                    type="button"
                    onClick={() => onOpenRecentAttendance(entry)}
                    aria-label={`Abrir atendimento de ${entry.form.patientName || 'Sem nome'}`}
                  >
                    <strong>{entry.form.patientName || 'Sem nome'}</strong>
                    {entry.form.chiefComplaint && (
                      <span className="home-recent-complaint">{entry.form.chiefComplaint}</span>
                    )}
                  </button>
                </div>
                <div className="home-recent-meta">
                  <span className="home-recent-date">
                    {new Date(entry.savedAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: '2-digit',
                    })}
                  </span>
                  <button
                    className="home-recent-resume"
                    type="button"
                    title="Retomar atendimento"
                    onClick={() => onOpenRecentAttendance(entry)}
                    aria-label={`Retomar atendimento de ${entry.form.patientName || 'Sem nome'}`}
                  >
                    Retomar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-state-icon">📋</p>
          <p><strong>Nenhum atendimento recente</strong></p>
          <p className="empty-state-hint">Comece um novo atendimento para vê-lo aqui.</p>
        </div>
      )}
    </section>
  );
}