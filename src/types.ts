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
  examRegion: string;
  examDetails: string;
  conduct: string;
  notes: string;
  diagnosis: string;
  instrumentScores?: Record<string, { score: number; max: number; label: string }>;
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

export type SectionKey = 'inicio' | 'atendimento' | 'protocolos' | 'bloqueios' | 'doses' | 'instrumentos' | 'referencia' | 'documentos' | 'pacientes' | 'historico' | 'editar';

export type StoredState = {
  schemaVersion?: number;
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
  icon: string;
  description: string;
  group: 'core' | 'support';
}> = [
  { key: 'inicio', label: 'Home', icon: '🏠', description: 'Entrada operacional e retomada rápida', group: 'core' },
  { key: 'atendimento', label: 'Atendimento', icon: '📝', description: 'Caso ativo, plano e fechamento', group: 'core' },
  { key: 'protocolos', label: 'Protocolos', icon: '📋', description: 'Decisão clínica por cenário', group: 'core' },
  { key: 'bloqueios', label: 'Bloqueios', icon: '💉', description: 'Execução técnica por região', group: 'core' },
  { key: 'doses', label: 'Doses', icon: '💊', description: 'Diluição, volume e segurança', group: 'core' },
  { key: 'instrumentos', label: 'Instrumentos', icon: '📊', description: 'Avaliação clínica validada', group: 'core' },
  { key: 'referencia', label: 'Ref. rápida', icon: '📖', description: 'Emergência, LAST e checklists', group: 'core' },
  { key: 'documentos', label: 'Documentos', icon: '📄', description: 'Atestados, relatórios e encaminhamentos', group: 'core' },
  { key: 'historico', label: 'Histórico', icon: '📂', description: 'Retomada de atendimentos salvos', group: 'support' },
  { key: 'pacientes', label: 'Pacientes', icon: '👤', description: 'Cadastro local de apoio', group: 'support' },
  { key: 'editar', label: 'Textos', icon: '⚙️', description: 'Modelos locais e carimbo', group: 'support' },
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
  examRegion: '',
  examDetails: '',
  conduct: '',
  notes: '',
  diagnosis: '',
  instrumentScores: {},
};

export const defaultTemplates: Templates = {
  normalExam:
    'Paciente em bom estado geral, lúcido, orientado no tempo e espaço, cooperativo, afebril, eupneico, corado, hidratado, acianótico, anictérico. Sinais vitais estáveis e compatíveis com a faixa etária. Exame físico direcionado para a queixa de dor: ausência de deformidades, edema, hiperemia ou sinais flogísticos na região da queixa. Palpação sem reprodução de dor incapacitante. Amplitude de movimento preservada e funcional. Marcha sem antálgica. Exame neurológico sumário: força muscular global preservada, sensibilidade preservada nos dermátomos relevantes, reflexos profundos presentes e simétricos. Sem sinais de alarme (déficit neurológico progressivo, disfunção esfincteriana, síndrome de cauda equina). Exame físico direcionado dentro dos limites da normalidade, sem achados que contraindiquem o plano terapêutico proposto.',
  alteredExam:
    'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame físico direcionado compatíveis com a queixa atual, exigindo correlação clínica detalhada.',
  defaultConduct:
    'Orientações gerais, ajuste terapêutico conforme avaliação clínica e reavaliação conforme evolução.',
  stamp:
    '__________________________________\nDr(a). Nome do Profissional\nCRM/UF 00000\nEspecialidade',
};

// Note: draftInProgress logic lives in useFormState hook (single source of truth)
