import { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import { type SectionKey } from './types';
import { useAppState } from './hooks/useAppState';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Topbar } from './components/Topbar';
import { Sidebar } from './components/Sidebar';
import { HomeSection } from './components/HomeSection';
import { AttendanceSection } from './components/AttendanceSection';
import { SupportFrame } from './components/SupportFrame';
import { ShortcutsHelp } from './components/ShortcutsHelp';
import { SectionLoader } from './components/SectionLoader';
import { DATA_COUNTS } from './data/counts';
import { normalizeScaleValue } from './utils/formatters';

// Lazy load heavy section components
const ProtocolosSection = lazy(() => import('./components/ProtocolosSection'));
const BloqueiosSection = lazy(() => import('./components/BloqueiosSection'));
const DosesSection = lazy(() => import('./components/DosesSection'));
const InstrumentosSection = lazy(() => import('./components/InstrumentosSection'));
const ReferenciaSection = lazy(() => import('./components/ReferenciaSection'));

// Lazy load support card components
const PatientsCardLazy = lazy(() => import('./components/PatientsCard'));
const HistoryCardLazy = lazy(() => import('./components/HistoryCard'));
const TemplatesCardLazy = lazy(() => import('./components/TemplatesCard'));
const DocumentsSection = lazy(() => import('./components/DocumentsSection'));

function App() {
  const state = useAppState();
  const [pendingSearch, setPendingSearch] = useState<{ section: string; term: string } | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto-scroll to top when switching sections
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.activeSection]);

  // Handle cross-module navigation
  function handleNavigate(targetSection: string, searchTerm?: string) {
    if (searchTerm) {
      setPendingSearch({ section: targetSection, term: searchTerm });
    }
    state.setActiveSection(targetSection as SectionKey);
  }

  // Clear pending search
  function handleClearPendingSearch() {
    setPendingSearch(null);
  }

  // Handle instrument score changes
  function handleInstrumentScoreChange(
    instrumentId: string,
    score: number,
    max: number,
    label: string
  ) {
    const currentScores = state.form.instrumentScores ?? {};
    state.updateForm('instrumentScores', {
      ...currentScores,
      [instrumentId]: { score, max, label },
    });
  }

  // Keyboard shortcuts — use functional setState to avoid stale showShortcuts closure
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const isMod = event.ctrlKey || event.metaKey;

    // Global shortcuts (available everywhere)
    if (event.key === '?' && !isMod) {
      event.preventDefault();
      setShowShortcuts(prev => !prev);
      return;
    }

    // Section-specific shortcuts
    if (state.activeSection !== 'atendimento') {
      return;
    }

    if (isMod && event.key === 's') {
      event.preventDefault();
      state.handleSaveHistory();
    } else if (isMod && event.key === 'p') {
      event.preventDefault();
      state.handleGlobalPrint();
    } else if (isMod && event.key === 'z') {
      event.preventDefault();
      state.handleUndo();
    } else if ((isMod && event.shiftKey && event.key === 'Z') || (isMod && event.key === 'y')) {
      event.preventDefault();
      state.handleRedo();
    }
  }, [state.activeSection, state.handleSaveHistory, state.handleGlobalPrint, state.handleUndo, state.handleRedo]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const sectionMeta: Record<SectionKey, { title: string; tone: 'core' | 'support' }> = {
    inicio: { title: 'Home', tone: 'core' },
    atendimento: { title: 'Atendimento', tone: 'core' },
    protocolos: { title: 'Protocolos', tone: 'core' },
    bloqueios: { title: 'Bloqueios', tone: 'core' },
    doses: { title: 'Doses', tone: 'core' },
    instrumentos: { title: 'Instrumentos', tone: 'core' },
    referencia: { title: 'Ref. rápida', tone: 'core' },
    documentos: { title: 'Documentos', tone: 'core' },
    pacientes: { title: 'Pacientes', tone: 'support' },
    historico: { title: 'Histórico', tone: 'support' },
    editar: { title: 'Textos', tone: 'support' },
  };

  const activeSectionMeta = sectionMeta[state.activeSection];

  function renderSectionContent() {
    switch (state.activeSection) {
      case 'inicio':
        return (
          <HomeSection
            draftInProgress={state.draftInProgress}
            currentPatientName={state.currentPatientName}
            homeContinueLabel={state.homeContinueLabel}
            recentHistory={state.recentHistory}
            form={state.form}
            onSetActiveSection={(section: SectionKey) => state.setActiveSection(section)}
            onStartNewAttendance={state.handleStartNewAttendance}
            onOpenRecentAttendance={state.handleOpenRecentAttendance}
          />
        );
      case 'atendimento':
        return (
          <AttendanceSection
            form={state.form}
            finalText={state.finalText}
            copyFeedback={state.copyFeedback}
            statusMessage={state.statusMessage}
            onUpdateForm={state.updateForm}
            onUpdateScaleField={(field, value) => state.updateForm(field, normalizeScaleValue(value))}
            onSaveHistory={state.handleSaveHistory}
            onRefreshPreview={state.handleRefreshPreview}
            onCopy={state.handleCopy}
            onStartNewAttendance={state.handleStartNewAttendance}
            onSetFinalText={state.setFinalText}
            onUndo={state.handleUndo}
            onRedo={state.handleRedo}
            canUndo={state.canUndo}
            canRedo={state.canRedo}
            onNavigate={handleNavigate}
            historyItems={state.historyItems}
            onScoreChange={handleInstrumentScoreChange}
          />
        );
      case 'protocolos':
        return (
          <ErrorBoundary>
            <Suspense fallback={<SectionLoader label="Carregando protocolos..." />}>
              <ProtocolosSection pendingSearch={pendingSearch} onNavigate={handleNavigate} onClearPendingSearch={handleClearPendingSearch} />
            </Suspense>
          </ErrorBoundary>
        );
      case 'bloqueios':
        return (
          <ErrorBoundary>
            <Suspense fallback={<SectionLoader label="Carregando bloqueios..." />}>
              <BloqueiosSection pendingSearch={pendingSearch} onNavigate={handleNavigate} onClearPendingSearch={handleClearPendingSearch} />
            </Suspense>
          </ErrorBoundary>
        );
      case 'doses':
        return (
          <ErrorBoundary>
            <Suspense fallback={<SectionLoader label="Carregando doses..." />}>
              <DosesSection pendingSearch={pendingSearch} onNavigate={handleNavigate} onClearPendingSearch={handleClearPendingSearch} />
            </Suspense>
          </ErrorBoundary>
        );
      case 'instrumentos':
        return (
          <ErrorBoundary>
            <Suspense fallback={<SectionLoader label="Carregando instrumentos..." />}>
              <InstrumentosSection
                pendingSearch={pendingSearch}
                onNavigate={handleNavigate}
                onClearPendingSearch={handleClearPendingSearch}
                onScoreChange={handleInstrumentScoreChange}
              />
            </Suspense>
          </ErrorBoundary>
        );
      case 'referencia':
        return (
          <ErrorBoundary>
            <Suspense fallback={<SectionLoader label="Carregando referências..." />}>
              <ReferenciaSection pendingSearch={pendingSearch} onNavigate={handleNavigate} onClearPendingSearch={handleClearPendingSearch} />
            </Suspense>
          </ErrorBoundary>
        );
      case 'documentos':
        return (
          <ErrorBoundary>
            <Suspense fallback={<SectionLoader label="Carregando documentos..." />}>
              <DocumentsSection form={state.form} />
            </Suspense>
          </ErrorBoundary>
        );
      case 'pacientes':
        return (
          <SupportFrame>
            <ErrorBoundary>
              <Suspense fallback={<SectionLoader label="Carregando pacientes..." />}>
                <PatientsCardLazy
                  form={state.form}
                  patientKey={state.patientKey}
                  patientStamp={state.patientStamp}
                  patientFeedback={state.patientFeedback}
                  patientItems={state.patientItems}
                  onSavePatient={state.handleSavePatient}
                  onLoadPatient={state.handleLoadPatient}
                  onDeletePatient={state.handleDeletePatient}
                />
              </Suspense>
            </ErrorBoundary>
          </SupportFrame>
        );
      case 'historico':
        return (
          <SupportFrame>
            <ErrorBoundary>
              <Suspense fallback={<SectionLoader label="Carregando histórico..." />}>
                <HistoryCardLazy
                  entries={state.historyItems}
                  history={state.history}
                  patientKey={state.patientKey}
                  historyStamp={state.historyStamp}
                  summaryMode={false}
                  onLoadHistory={state.handleLoadHistory}
                  onDeleteHistory={state.handleDeleteHistory}
                  onOpenRecentAttendance={state.handleOpenRecentAttendance}
                  onExportAttendance={state.handleExportAttendance}
                  onExportAttendanceJSON={state.handleExportAttendanceJSON}
                  onExportHistoryCSV={state.handleExportHistoryCSV}
                />
              </Suspense>
            </ErrorBoundary>
          </SupportFrame>
        );
      case 'editar':
        return (
          <SupportFrame>
            <ErrorBoundary>
              <Suspense fallback={<SectionLoader label="Carregando textos..." />}>
                <TemplatesCardLazy templates={state.templates} onUpdateTemplate={state.updateTemplate} />
              </Suspense>
            </ErrorBoundary>
          </SupportFrame>
        );
      default:
        return null;
    }
  }

  return (
    <ErrorBoundary>
      <a href="#main-content" className="skip-to-content">Pular para conteúdo principal</a>
      <div className="app-shell">
        <Topbar
          activeSectionTitle={activeSectionMeta.title}
          backupStamp={state.backupStamp}
          globalTopFeedback={state.globalTopFeedback}
          importInputRef={state.importInputRef}
          patientName={state.form.patientName}
          lastSavedAt={state.lastSavedAt}
          onSetActiveSection={state.setActiveSection}
          onExportState={state.handleExportState}
          onImportClick={state.handleImportClick}
          onResetTemplates={state.handleResetTemplates}
          onResetApp={state.handleResetApp}
          onGlobalPrint={state.handleGlobalPrint}
          onImportState={state.handleImportState}
          onShowShortcuts={() => setShowShortcuts(true)}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <main id="main-content" role="main" className="page shell-page">
          <section className={`shell-layout shell-layout-${activeSectionMeta.tone}`}>
            <Sidebar
              tone={activeSectionMeta.tone}
              activeSection={state.activeSection}
              historyCount={state.history.length}
              patientsCount={state.patients.length}
              instrumentosCount={DATA_COUNTS.instrumentos}
              onSetActiveSection={(section) => {
                state.setActiveSection(section);
                setSidebarOpen(false);
              }}
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
            />

            <div className={`shell-content shell-content-${activeSectionMeta.tone}`}>
              {renderSectionContent()}
            </div>
          </section>
        </main>

        <ShortcutsHelp isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      </div>
    </ErrorBoundary>
  );
}

export default App;
