import type { AttendanceForm } from '../types';

/**
 * Extra fields not in AttendanceForm that the user fills per-document
 */
export interface DocumentExtraFields {
  // Professional info (persisted in localStorage)
  professionalCRM: string;
  professionalRQE: string;
  professionalContact: string;
  professionalAddress: string;
  professionalSpecialty: string;
  // Patient extras
  patientCPF: string;
  patientDocument: string;
  // Atestado specific
  afastamentoDias: string;
  afastamentoDiasExtenso: string;
  afastamentoInicio: string;
  // Declaração specific
  horaSaida: string;
  // Relatório specific
  finalidadeRelatorio: string;
  destinatarioRelatorio: string;
  autorizacaoCompartilhamento: string;
  cidAutorizado: boolean;
  diagnosisCID: string;
  functionalLimitations: string;
  reavaliacao: string;
  // Procedimento specific
  conservativeTreatmentFailure: string;
  procedureObjective: string;
  procedureJustification: string;
  postProcedurePlan: string;
  // Encaminhamento specific
  specialistType: string;
  specialistName: string;
  referralReason: string;
  referralObjective: string;
  referralNotes: string;
  // Receituário e Solicitação specific
  requestedExams: string;
  examJustification: string;
  // Generic
  localData: string;
}

export const defaultExtraFields: DocumentExtraFields = {
  professionalCRM: '',
  professionalRQE: '',
  professionalContact: '',
  professionalAddress: '',
  professionalSpecialty: '',
  patientCPF: '',
  patientDocument: '',
  afastamentoDias: '',
  afastamentoDiasExtenso: '',
  afastamentoInicio: '',
  horaSaida: '',
  finalidadeRelatorio: '',
  destinatarioRelatorio: '',
  autorizacaoCompartilhamento: '[ ] sim  [ ] não  [ ] não aplicável',
  cidAutorizado: false,
  diagnosisCID: '',
  functionalLimitations: '',
  reavaliacao: '',
  conservativeTreatmentFailure: '',
  procedureObjective: '',
  procedureJustification: '',
  postProcedurePlan: '',
  specialistType: '',
  specialistName: '',
  referralReason: '',
  referralObjective: '',
  referralNotes: '',
  requestedExams: '',
  examJustification: '',
  localData: '',
};

/** Saved document history entry */
export interface SavedDocument {
  id: string;
  templateId: string;
  templateTitle: string;
  patientName: string;
  generatedAt: string;
  textPreview: string;
}

const DOCUMENT_HISTORY_KEY = 'dor_document_history';
const MAX_DOCUMENT_HISTORY = 50;

const PROFESSIONAL_STORAGE_KEY = 'dor_professional_info';

/** Load saved document history from localStorage */
export function loadDocumentHistory(): SavedDocument[] {
  try {
    const saved = localStorage.getItem(DOCUMENT_HISTORY_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    console.error('[DOR] Failed to load document history');
  }
  return [];
}

/** Save document to history */
export function saveDocumentToHistory(doc: Omit<SavedDocument, 'id'>): void {
  try {
    const history = loadDocumentHistory();
    const newDoc: SavedDocument = {
      ...doc,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    };
    const updated = [newDoc, ...history].slice(0, MAX_DOCUMENT_HISTORY);
    localStorage.setItem(DOCUMENT_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    console.error('[DOR] Failed to save document to history');
  }
}

/** Delete document from history */
export function deleteDocumentFromHistory(id: string): void {
  try {
    const history = loadDocumentHistory();
    const updated = history.filter(d => d.id !== id);
    localStorage.setItem(DOCUMENT_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    console.error('[DOR] Failed to delete document from history');
  }
}

/** Load saved professional info from localStorage */
export function loadProfessionalInfo(): Partial<DocumentExtraFields> {
  try {
    const saved = localStorage.getItem(PROFESSIONAL_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    console.error('[DOR] Failed to load professional info');
  }
  return {};
}

/** Save professional info to localStorage */
export function saveProfessionalInfo(info: Partial<DocumentExtraFields>): void {
  try {
    const current = loadProfessionalInfo();
    localStorage.setItem(PROFESSIONAL_STORAGE_KEY, JSON.stringify({
      ...current,
      professionalCRM: info.professionalCRM ?? current.professionalCRM ?? '',
      professionalRQE: info.professionalRQE ?? current.professionalRQE ?? '',
      professionalContact: info.professionalContact ?? current.professionalContact ?? '',
      professionalAddress: info.professionalAddress ?? current.professionalAddress ?? '',
    }));
  } catch {
    console.error('[DOR] Failed to save professional info');
  }
}

/** Format instrument scores into readable text */
function formatInstrumentScores(scores: Record<string, { score: number; max: number; label: string }>): string {
  const entries = Object.entries(scores);
  if (entries.length === 0) return '';
  return entries
    .map(([_id, { score, max, label }]) => `${label}: ${score}/${max}`)
    .join('\n');
}

/** Format procedure summary from form fields */
function formatProcedureSummary(form: AttendanceForm): string {
  if (form.careBranch !== 'Procedimental' || !form.procedureTarget) return '';
  const parts = [
    form.procedureTarget ? `Alvo: ${form.procedureTarget}` : '',
    form.procedureTechnique ? `Técnica: ${form.procedureTechnique}` : '',
    form.procedureSolutionDilution ? `Solução: ${form.procedureSolutionDilution}` : '',
    form.procedureVolume ? `Volume: ${form.procedureVolume}` : '',
    form.procedureImmediateResponse ? `Resposta imediata: ${form.procedureImmediateResponse}` : '',
  ].filter(Boolean);
  return parts.length ? `Procedimento realizado:\n${parts.join('\n')}` : '';
}

/** Format date from YYYY-MM-DD to DD/MM/YYYY */
function formatDateBR(dateStr: string): string {
  if (!dateStr) return '___/___/____';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Build document text from template, form data, and extra fields.
 * Replaces {{placeholder}} with values. Handles {{#cidAutorizado}}...{{/cidAutorizado}} blocks.
 */
export function buildDocumentText(
  templateText: string,
  form: AttendanceForm,
  extras: DocumentExtraFields
): string {
  const instrumentSummary = formatInstrumentScores(form.instrumentScores ?? {});
  const procedureSummary = formatProcedureSummary(form);

  // Build replacement map
  const replacements: Record<string, string> = {
    // From form
    patientName: form.patientName || '____________________',
    patientBirthDate: formatDateBR(form.patientBirthDate),
    appointmentDate: formatDateBR(form.appointmentDate),
    visitTime: form.visitTime || '____:____',
    professionalName: form.professionalName || '____________________',
    chiefComplaint: form.chiefComplaint || '(não informado)',
    painScore: form.painScore || '__',
    pegPainAverage: form.pegPainAverage || '__',
    pegEnjoyment: form.pegEnjoyment || '__',
    pegGeneralActivity: form.pegGeneralActivity || '__',
    painDuration: form.painDuration || '(não informado)',
    painTemporalClassification: form.painTemporalClassification || '(não informado)',
    painPrimaryLocation: form.painPrimaryLocation || '(não informado)',
    painCharacter: form.painCharacter || '(não informado)',
    painRadiation: form.painRadiation || '(não informado)',
    painPattern: form.painPattern || '(não informado)',
    painTriggerRelief: form.painTriggerRelief || '(não informado)',
    painOnset: form.painOnset || '(não informado)',
    diagnosis: form.diagnosis || '(não definido)',
    mainHypothesis: form.mainHypothesis || '(não definida)',
    conduct: form.conduct || '(não definida)',
    examDetails: form.examDetails || '(não registrado)',
    evolutionSummary: form.evolutionSummary || '(não informado)',
    nextSteps: form.nextSteps || '(não definido)',
    dischargeGuidance: form.dischargeGuidance || '(não definido)',
    notes: form.notes || '',
    functionalGoal: form.functionalGoal || '(não definida)',
    procedureTarget: form.procedureTarget || '(não definido)',
    procedureTechnique: form.procedureTechnique || '',
    allergies: form.allergies || 'Nega alergias conhecidas',
    anticoagulantStatus: form.anticoagulantStatus || 'Não informado',
    relevantComorbidity: form.relevantComorbidity || 'Sem comorbidades relevantes relatadas',
    // Computed
    instrumentSummary: instrumentSummary || '(nenhum instrumento aplicado)',
    procedureSummary: procedureSummary,
    // From extras
    ...Object.fromEntries(
      Object.entries(extras).filter(([_, v]) => typeof v === 'string')
    ),
    // Format extra dates
    afastamentoInicio: extras.afastamentoInicio ? formatDateBR(extras.afastamentoInicio) : formatDateBR(form.appointmentDate),
  };

  let text = templateText;

  // Handle conditional CID blocks
  if (extras.cidAutorizado) {
    text = text.replace(/\{\{#cidAutorizado\}\}/g, '');
    text = text.replace(/\{\{\/cidAutorizado\}\}/g, '');
    text = text.replace(/\{\{\^cidAutorizado\}\}[\s\S]*?\{\{\/cidAutorizado\}\}/g, '');
  } else {
    text = text.replace(/\{\{#cidAutorizado\}\}[\s\S]*?\{\{\/cidAutorizado\}\}/g, '');
    text = text.replace(/\{\{\^cidAutorizado\}\}/g, '');
    text = text.replace(/\{\{\/cidAutorizado\}\}/g, '');
  }

  // Replace all {{placeholder}} with values
  text = text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return replacements[key] ?? match;
  });

  // Clean up multiple empty lines
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}
