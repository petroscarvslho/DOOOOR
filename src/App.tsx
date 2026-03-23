import { type SectionKey, shellSections } from './types';
import { useAppState } from './hooks/useAppState';
import { Topbar } from './components/Topbar';
import { Hero } from './components/Hero';
import { Sidebar } from './components/Sidebar';
import { HomeSection } from './components/HomeSection';
import { AttendanceSection } from './components/AttendanceSection';
import { PatientsCard } from './components/PatientsCard';
import { HistoryCard } from './components/HistoryCard';
import { TemplatesCard } from './components/TemplatesCard';
import { SupportFrame } from './components/SupportFrame';
import { ProtocolosSection } from './components/ProtocolosSection';
import { BloqueiosSection } from './components/BloqueiosSection';
import { DosesSection } from './components/DosesSection';
import { ReferenciaSection } from './components/ReferenciaSection';
import { protocolosData } from './data/protocolos';
import { bloqueiosData } from './data/bloqueios';
import { dosesData } from './data/doses';
import { referenciaData } from './data/referencia';
import { normalizeScaleValue } from './utils/formatters';

function App() {
  const state = useAppState();

  const sectionMeta: Record<
    SectionKey,
    {
      eyebrow: string;
      title: string;
      copy: string;
      badges: string[];
      roleLabel: string;
      roleCopy: string;
      tone: 'core' | 'support';
    }
  > = {
    inicio: {
      eyebrow: 'Entrada operacional',
      title: 'Home',
      copy: 'Retome rapidamente o caso ativo, abra um novo atendimento e use o app a partir do núcleo clínico.',
      badges: ['Núcleo clínico', 'Fluxo rápido', `${state.history.length} atendimento(s)`],
      roleLabel: 'Home entra',
      roleCopy: 'Abre o caso ativo, aponta o núcleo clínico e mantém o apoio local em segundo plano.',
      tone: 'core',
    },
    atendimento: {
      eyebrow: 'Caso ativo',
      title: 'Atendimento',
      copy: 'Conduza o caso ativo, registre o mínimo clínico e feche o atendimento no mesmo fluxo.',
      badges: ['Núcleo clínico', 'Registro mínimo', 'Impressão'],
      roleLabel: 'Atendimento conduz',
      roleCopy: 'É aqui que o caso acontece: segurança, síntese, plano, procedimento e fechamento.',
      tone: 'core',
    },
    pacientes: {
      eyebrow: 'Apoio local',
      title: 'Pacientes',
      copy: 'Mantenha o cadastro local de apoio enquanto a arquitetura principal continua centrada em Home e Atendimento.',
      badges: ['Apoio local', 'Legado útil', `${state.patients.length} salvo(s)`],
      roleLabel: 'Pacientes apoiam',
      roleCopy: 'Sustenta preenchimento e reaproveitamento rápido de dados, sem virar eixo principal.',
      tone: 'support',
    },
    historico: {
      eyebrow: 'Apoio local',
      title: 'Histórico',
      copy: 'Retome atendimentos salvos sem tirar o foco do núcleo clínico do produto.',
      badges: ['Apoio local', 'Legado útil', `${state.history.length} salvo(s)`],
      roleLabel: 'Histórico retoma',
      roleCopy: 'Traz casos salvos de volta para o núcleo clínico sem competir com a condução do atendimento.',
      tone: 'support',
    },
    protocolos: {
      eyebrow: 'Decisão clínica',
      title: 'Protocolos',
      copy: 'Organize o raciocínio clínico por cenário e padronize a conduta antes de tratar.',
      badges: ['Núcleo clínico', 'Diretrizes', `${protocolosData.length} protocolos`],
      roleLabel: 'Protocolos padronizam',
      roleCopy: 'Ajudam a decidir a conduta antes de executar, sem substituir o julgamento clínico.',
      tone: 'core',
    },
    bloqueios: {
      eyebrow: 'Execução técnica',
      title: 'Bloqueios',
      copy: 'Consulte alvo, técnica, material e dose por região antes de executar.',
      badges: ['Núcleo clínico', 'Por região', `${bloqueiosData.length} procedimentos`],
      roleLabel: 'Bloqueios executam',
      roleCopy: 'Guiam a execução técnica por região, sem substituir a decisão clínica.',
      tone: 'core',
    },
    doses: {
      eyebrow: 'Apoio numérico',
      title: 'Doses',
      copy: 'Confira diluição, concentração, volume e cautelas antes de preparar.',
      badges: ['Núcleo clínico', 'Farmacologia', `${dosesData.length} medicamentos`],
      roleLabel: 'Doses conferem',
      roleCopy: 'Apoio numérico e de segurança para preparar medicações sem erro.',
      tone: 'core',
    },
    referencia: {
      eyebrow: 'Consulta sob pressão',
      title: 'Ref. rápida',
      copy: 'LAST, emergência, checklist de alta e red flags — tudo num lugar só.',
      badges: ['Núcleo clínico', 'Segurança', `${referenciaData.length} referências`],
      roleLabel: 'Referência apoia',
      roleCopy: 'Consulta rápida sob pressão, sem competir com Protocolos.',
      tone: 'core',
    },
    editar: {
      eyebrow: 'Apoio local',
      title: 'Textos',
      copy: 'Ajuste os modelos locais que ainda sustentam o fluxo atual, sem transformar isso em módulo principal.',
      badges: ['Apoio local', 'Legado útil', 'Modelos locais'],
      roleLabel: 'Textos sustentam',
      roleCopy: 'Mantém os modelos locais que ainda apoiam o texto final e a impressão do fluxo atual.',
      tone: 'support',
    },
  };

  const activeSectionMeta = sectionMeta[state.activeSection];

  function renderSectionContent() {
    switch (state.activeSection) {
      case 'inicio':
        return (
          <HomeSection
            draftInProgress={state.draftInProgress}
            currentPatientName={state.currentPatientName}
            currentAppointmentDateLabel={state.currentAppointmentDateLabel}
            homeDraftPillLabel={state.homeDraftPillLabel}
            homeContinueLabel={state.homeContinueLabel}
            history={state.history}
            patients={state.patients}
            recentHistory={state.recentHistory}
            onSetActiveSection={(section: SectionKey) => state.setActiveSection(section)}
            onStartNewAttendance={state.handleStartNewAttendance}
            onLoadHistory={state.handleLoadHistory}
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
          />
        );
      case 'protocolos':
        return <ProtocolosSection />;
      case 'bloqueios':
        return <BloqueiosSection />;
      case 'doses':
        return <DosesSection />;
      case 'referencia':
        return <ReferenciaSection />;
      case 'pacientes':
        return (
          <SupportFrame
            title="Cadastro de apoio ao caso"
            copy="Use o cadastro local para preencher o atendimento com mais rapidez, sem transformar esta área em eixo principal do produto."
            signal="Apoia o caso ativo"
            content={
              <PatientsCard
                form={state.form}
                patients={state.patients}
                patientKey={state.patientKey}
                patientStamp={state.patientStamp}
                patientFeedback={state.patientFeedback}
                patientItems={state.patientItems}
                onSavePatient={state.handleSavePatient}
                onLoadPatient={state.handleLoadPatient}
                onDeletePatient={state.handleDeletePatient}
              />
            }
          />
        );
      case 'historico':
        return (
          <SupportFrame
            title="Retomada local de atendimentos"
            copy="Use o histórico salvo para retomar registros e devolver o caso ao núcleo clínico quando precisar continuar a condução."
            signal="Retoma e devolve"
            content={
              <HistoryCard
                entries={state.historyItems}
                history={state.history}
                patientKey={state.patientKey}
                historyStamp={state.historyStamp}
                summaryMode={false}
                onLoadHistory={state.handleLoadHistory}
                onDeleteHistory={state.handleDeleteHistory}
                onOpenRecentAttendance={state.handleOpenRecentAttendance}
              />
            }
          />
        );
      case 'editar':
        return (
          <SupportFrame
            title="Textos locais de sustentação"
            copy="Os modelos locais ajudam a fechar o texto final e a impressão, mas continuam sendo apoio e não condução do atendimento."
            signal="Sustenta a saída"
            content={<TemplatesCard templates={state.templates} onUpdateTemplate={state.updateTemplate} />}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div className="app-shell">
      <Topbar
        activeSectionTitle={activeSectionMeta.title}
        backupStamp={state.backupStamp}
        globalTopFeedback={state.globalTopFeedback}
        importInputRef={state.importInputRef}
        onSetActiveSection={state.setActiveSection}
        onExportState={state.handleExportState}
        onImportClick={state.handleImportClick}
        onResetTemplates={state.handleResetTemplates}
        onGlobalPrint={state.handleGlobalPrint}
        onImportState={state.handleImportState}
      />

      <main className="page shell-page">
        <section className={`shell-layout shell-layout-${activeSectionMeta.tone}`}>
          <Sidebar
            tone={activeSectionMeta.tone}
            activeSection={state.activeSection}
            onSetActiveSection={state.setActiveSection}
          />

          <div className={`shell-content shell-content-${activeSectionMeta.tone}`}>
            {renderSectionContent()}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
