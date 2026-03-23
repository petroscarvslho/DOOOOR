export type ExamMode = 'normal' | 'alterado';

export type AttendanceForm = {
  patientName: string;
  patientBirthDate: string;
  patientContact: string;
  appointmentDate: string;
  visitTime: string;
  visitType: string;
  professionalName: string;
  painDuration: string;
  painTemporalClassification: string;
  painPrimaryLocation: string;
  painScore: string;
  pegPainAverage: string;
  pegEnjoyment: string;
  pegGeneralActivity: string;
  redFlags: string;
  allergies: string;
  anticoagulantStatus: string;
  infectionStatus: string;
  pregnancyStatus: string;
  relevantComorbidity: string;
  clinicalInstabilityStatus: string;
  newNeurologicalDeficitStatus: string;
  unexplainedWeightLossStatus: string;
  sphincterDysfunctionStatus: string;
  activeCancerHistoryStatus: string;
  relevantImmunosuppressionStatus: string;
  currentFeverStatus: string;
  currentChillsStatus: string;
  localSiteInfectionStatus: string;
  localSecretionStatus: string;
  localHyperemiaStatus: string;
  localEdemaStatus: string;
  localHeatStatus: string;
  localTendernessStatus: string;
  localPainFunctionalLimitationStatus: string;
  recentLocalProcedureExposureStatus: string;
  recentLocalTraumaStatus: string;
  riskContext: string;
  baselineDeficit: string;
  procedureAdditionalFactors: string;
  mainHypothesis: string;
  syndromeOrTargetRegion: string;
  initialClinicalPath: string;
  functionalGoal: string;
  evolutionSummary: string;
  previousVisitDate: string;
  previousVisitInterval: string;
  visitSequence: string;
  previousVisitComparison: string;
  caseEvolution: string;
  priorPlanResponse: string;
  priorPlanAdherence: string;
  painEvolutionSinceLastVisit: string;
  functionalEvolutionSinceLastVisit: string;
  nextSteps: string;
  careBranch: string;
  procedureTarget: string;
  procedureSide: string;
  procedureTechnique: string;
  procedureSolutionDilution: string;
  procedureVolume: string;
  procedureImmediateResponse: string;
  procedureIntercurrences: string;
  procedureChecklistStatus: string;
  procedureMinimumDocumentationStatus: string;
  procedureDischargeChecklistStatus: string;
  visitMinimumRecordStatus: string;
  finalStatus: string;
  dischargeGuidance: string;
  chiefComplaint: string;
  painTriggerRelief: string;
  painCharacter: string;
  painRadiation: string;
  painPattern: string;
  painOnset: string;
  currentHistory: string;
  examMode: ExamMode;
  examDetails: string;
  conduct: string;
  notes: string;
};

export type Templates = {
  normalExam: string;
  alteredExam: string;
  defaultConduct: string;
  stamp: string;
};

export type SavedAttendance = {
  id: string;
  patientKey: string;
  patientName: string;
  appointmentDate: string;
  chiefComplaint: string;
  savedAt: string;
  finalText: string;
  form: AttendanceForm;
};

export type PatientRecord = {
  id: string;
  patientKey: string;
  name: string;
  birthDate: string;
  contact: string;
  savedAt: string;
};

export type SectionKey = 'inicio' | 'atendimento' | 'protocolos' | 'bloqueios' | 'doses' | 'referencia' | 'pacientes' | 'historico' | 'editar';

export type StoredState = {
  version?: string;
  exportedAt?: string;
  form?: Partial<AttendanceForm>;
  templates?: Partial<Templates>;
  finalText?: string;
  history?: SavedAttendance[];
  patients?: PatientRecord[];
  backupMeta?: {
    type: 'importado' | 'exportado';
    at: string;
  };
};

export const STORAGE_KEY = 'dor.local.attendance.v1';

export const shellSections: Array<{
  key: SectionKey;
  label: string;
  description: string;
  group: 'core' | 'support';
}> = [
  { key: 'inicio', label: 'Home', description: 'Entrada operacional e retomada rápida', group: 'core' },
  { key: 'atendimento', label: 'Atendimento', description: 'Caso ativo, plano e fechamento', group: 'core' },
  { key: 'protocolos', label: 'Protocolos', description: 'Decisão clínica por cenário', group: 'core' },
  { key: 'bloqueios', label: 'Bloqueios', description: 'Execução técnica por região', group: 'core' },
  { key: 'doses', label: 'Doses', description: 'Diluição, volume e segurança', group: 'core' },
  { key: 'referencia', label: 'Ref. rápida', description: 'Emergência, LAST e checklists', group: 'core' },
  { key: 'historico', label: 'Histórico', description: 'Retomada de atendimentos salvos', group: 'support' },
  { key: 'pacientes', label: 'Pacientes', description: 'Cadastro local de apoio', group: 'support' },
  { key: 'editar', label: 'Textos', description: 'Modelos locais e carimbo', group: 'support' },
];

export function getCurrentDateInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export function getCurrentTimeInputValue() {
  return new Date().toTimeString().slice(0, 5);
}

export const defaultForm: AttendanceForm = {
  patientName: '',
  patientBirthDate: '',
  patientContact: '',
  appointmentDate: getCurrentDateInputValue(),
  visitTime: getCurrentTimeInputValue(),
  visitType: '',
  professionalName: '',
  painDuration: '',
  painTemporalClassification: '',
  painPrimaryLocation: '',
  painScore: '',
  pegPainAverage: '',
  pegEnjoyment: '',
  pegGeneralActivity: '',
  redFlags: '',
  allergies: '',
  anticoagulantStatus: '',
  infectionStatus: '',
  pregnancyStatus: '',
  relevantComorbidity: '',
  clinicalInstabilityStatus: '',
  newNeurologicalDeficitStatus: '',
  unexplainedWeightLossStatus: '',
  sphincterDysfunctionStatus: '',
  activeCancerHistoryStatus: '',
  relevantImmunosuppressionStatus: '',
  currentFeverStatus: '',
  currentChillsStatus: '',
  localSiteInfectionStatus: '',
  localSecretionStatus: '',
  localHyperemiaStatus: '',
  localEdemaStatus: '',
  localHeatStatus: '',
  localTendernessStatus: '',
  localPainFunctionalLimitationStatus: '',
  recentLocalProcedureExposureStatus: '',
  recentLocalTraumaStatus: '',
  riskContext: '',
  baselineDeficit: '',
  procedureAdditionalFactors: '',
  mainHypothesis: '',
  syndromeOrTargetRegion: '',
  initialClinicalPath: '',
  functionalGoal: '',
  evolutionSummary: '',
  previousVisitDate: '',
  previousVisitInterval: '',
  visitSequence: '',
  previousVisitComparison: '',
  caseEvolution: '',
  priorPlanResponse: '',
  priorPlanAdherence: '',
  painEvolutionSinceLastVisit: '',
  functionalEvolutionSinceLastVisit: '',
  nextSteps: '',
  careBranch: '',
  procedureTarget: '',
  procedureSide: '',
  procedureTechnique: '',
  procedureSolutionDilution: '',
  procedureVolume: '',
  procedureImmediateResponse: '',
  procedureIntercurrences: '',
  procedureChecklistStatus: '',
  procedureMinimumDocumentationStatus: '',
  procedureDischargeChecklistStatus: '',
  visitMinimumRecordStatus: '',
  finalStatus: '',
  dischargeGuidance: '',
  chiefComplaint: '',
  painTriggerRelief: '',
  painCharacter: '',
  painRadiation: '',
  painPattern: '',
  painOnset: '',
  currentHistory: '',
  examMode: 'normal',
  examDetails: '',
  conduct: '',
  notes: '',
};

export const defaultTemplates: Templates = {
  normalExam:
    'Paciente em bom estado geral, lúcido, orientado, afebril, sem sinais de alarme ao exame físico direcionado.',
  alteredExam:
    'Paciente com alterações ao exame físico direcionado compatíveis com a queixa atual, exigindo correlação clínica.',
  defaultConduct:
    'Orientações gerais, ajuste terapêutico conforme avaliação clínica e reavaliação conforme evolução.',
  stamp:
    '__________________________________\nDr(a). Nome do Profissional\nCRM/UF 00000\nEspecialidade',
};

export function hasDraftInProgress(form: AttendanceForm): boolean {
  const currentPatientName = form.patientName.trim();
  return Boolean(
    currentPatientName ||
      form.patientBirthDate ||
      form.patientContact.trim() ||
      form.visitTime ||
      form.visitType ||
      form.professionalName.trim() ||
      form.painDuration ||
      form.painTemporalClassification ||
      form.painPrimaryLocation.trim() ||
      form.painScore ||
      form.pegPainAverage ||
      form.pegEnjoyment ||
      form.pegGeneralActivity ||
      form.redFlags.trim() ||
      form.allergies.trim() ||
      form.anticoagulantStatus ||
      form.infectionStatus ||
      form.pregnancyStatus ||
      form.relevantComorbidity.trim() ||
      form.clinicalInstabilityStatus ||
      form.newNeurologicalDeficitStatus ||
      form.unexplainedWeightLossStatus ||
      form.sphincterDysfunctionStatus ||
      form.activeCancerHistoryStatus ||
      form.relevantImmunosuppressionStatus ||
      form.currentFeverStatus ||
      form.currentChillsStatus ||
      form.localSiteInfectionStatus ||
      form.localSecretionStatus ||
      form.localHyperemiaStatus ||
      form.localEdemaStatus ||
      form.localHeatStatus ||
      form.localTendernessStatus ||
      form.localPainFunctionalLimitationStatus ||
      form.recentLocalProcedureExposureStatus ||
      form.recentLocalTraumaStatus ||
      form.riskContext.trim() ||
      form.baselineDeficit.trim() ||
      (form.careBranch === 'Procedimental' && form.procedureAdditionalFactors.trim()) ||
      form.mainHypothesis.trim() ||
      form.syndromeOrTargetRegion.trim() ||
      form.initialClinicalPath ||
      form.functionalGoal.trim() ||
      form.evolutionSummary.trim() ||
      form.previousVisitDate ||
      form.previousVisitInterval ||
      form.visitSequence ||
      form.previousVisitComparison ||
      form.caseEvolution ||
      form.priorPlanResponse ||
      form.priorPlanAdherence ||
      form.painEvolutionSinceLastVisit ||
      form.functionalEvolutionSinceLastVisit ||
      form.nextSteps.trim() ||
      form.careBranch ||
      (form.careBranch === 'Procedimental' && form.procedureTarget.trim()) ||
      (form.careBranch === 'Procedimental' && form.procedureSide) ||
      (form.careBranch === 'Procedimental' && form.procedureTechnique.trim()) ||
      (form.careBranch === 'Procedimental' && form.procedureSolutionDilution.trim()) ||
      (form.careBranch === 'Procedimental' && form.procedureVolume.trim()) ||
      (form.careBranch === 'Procedimental' && form.procedureImmediateResponse.trim()) ||
      (form.careBranch === 'Procedimental' && form.procedureIntercurrences.trim()) ||
      (form.careBranch === 'Procedimental' && form.procedureChecklistStatus) ||
      (form.careBranch === 'Procedimental' && form.procedureMinimumDocumentationStatus) ||
      (form.careBranch === 'Procedimental' && form.procedureDischargeChecklistStatus) ||
      form.visitMinimumRecordStatus ||
      form.finalStatus ||
      form.dischargeGuidance.trim() ||
      form.chiefComplaint.trim() ||
      form.painTriggerRelief.trim() ||
      form.painCharacter.trim() ||
      form.painRadiation.trim() ||
      form.painPattern ||
      form.painOnset ||
      form.currentHistory.trim() ||
      form.examDetails.trim() ||
      form.conduct.trim() ||
      form.notes.trim(),
  );
}
