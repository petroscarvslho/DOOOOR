import { type AttendanceForm, type Templates } from '../types';
import { normalizeSentence, formatDate } from './formatters';

// Static diagnosis ID → label map (avoids lazy import dependency)
const DIAGNOSIS_LABELS: Record<string, string> = {
  'radiculopatia-lombar': 'Radiculopatia lombar / Ciatalgia (M54.3, M54.4) — Neuropático',
  'lombalgia-cronica': 'Lombalgia crônica inespecífica (M54.5) — Misto',
  'fibromialgia': 'Fibromialgia (M79.7) — Nociplástico',
  'migranea': 'Migrânea / Enxaqueca (G43) — Misto',
  'neuropatica-generica': 'Dor neuropática (G62.9) — Neuropático',
  'lombalgia-aguda': 'Lombalgia mecânica aguda (M54.5) — Nociceptivo',
  'cervicalgia-cronica': 'Cervicalgia crônica (M54.2) — Misto',
  'dor-sacroiliaca': 'Dor sacroilíaca (M53.3) — Nociceptivo',
  'cefaleia-tensional': 'Cefaleia tensional (G44.2) — Nociceptivo',
  'cefaleia-salvas': 'Cefaleia em salvas (G44.0) — Misto',
  'neuralgia-pos-herpetica': 'Neuralgia pós-herpética (B02.2) — Neuropático',
  'neuralgia-trigeminal': 'Neuralgia do trigêmeo (G50.0) — Neuropático',
  'crps': 'CRPS — Síndrome dolorosa regional complexa (G90.5) — Misto',
  'dor-miofascial': 'Síndrome miofascial (M79.1) — Nociceptivo',
  'osteoartrite': 'Osteoartrite (M19) — Nociceptivo',
  'dor-ombro': 'Dor no ombro (M75) — Nociceptivo',
  'sindrome-piriforme': 'Síndrome do piriforme (G57.0) — Misto',
  'neuropatia-diabetica': 'Neuropatia diabética (G63.2) — Neuropático',
  'estenose-canal': 'Estenose de canal lombar (M48.0) — Misto',
  'dor-oncologica': 'Dor oncológica (R52) — Misto',
};

export function buildAttendanceText(form: AttendanceForm, templates: Templates) {
  const examBase = form.examMode === 'normal' ? templates.normalExam : templates.alteredExam;
  const conductText = form.conduct.trim() || templates.defaultConduct;

  // Build pain impact metrics compactly
  const painMetrics: string[] = [];
  if (form.painScore) {
    painMetrics.push(`NRS: ${form.painScore}/10`);
  }
  if (form.pegPainAverage || form.pegEnjoyment || form.pegGeneralActivity) {
    const pegParts = [];
    if (form.pegPainAverage) pegParts.push(`Dor média ${form.pegPainAverage}/10`);
    if (form.pegEnjoyment) pegParts.push(`Prazer ${form.pegEnjoyment}/10`);
    if (form.pegGeneralActivity) pegParts.push(`Atividade ${form.pegGeneralActivity}/10`);
    painMetrics.push(`PEG: ${pegParts.join(' | ')}`);
  }

  const painImpactItems = [
    form.painDuration ? `Duração: ${form.painDuration}` : '',
    form.painTemporalClassification ? `Classificação temporal: ${form.painTemporalClassification}` : '',
    form.painPrimaryLocation.trim() ? `Localização principal: ${form.painPrimaryLocation.trim()}` : '',
  ].filter(Boolean);

  // Build safety items - only show non-normal values
  const safetyAlerts: string[] = [];
  // Red flags are now captured via structured selects (instabilidade, déficit, perda ponderal, disfunção)
  if (form.allergies.trim()) safetyAlerts.push(`Alergias: ${form.allergies.trim()}`);
  if (form.anticoagulantStatus && form.anticoagulantStatus !== 'Ausente' && form.anticoagulantStatus !== 'Não')
    safetyAlerts.push(`Anticoagulante: ${form.anticoagulantStatus}`);
  if (form.infectionStatus && form.infectionStatus !== 'Ausente' && form.infectionStatus !== 'Não')
    safetyAlerts.push(`Infecção: ${form.infectionStatus}`);
  if (form.pregnancyStatus && form.pregnancyStatus !== 'Ausente' && form.pregnancyStatus !== 'Não')
    safetyAlerts.push(`Gestação: ${form.pregnancyStatus}`);
  if (form.relevantComorbidity.trim()) safetyAlerts.push(`Comorbidade relevante: ${form.relevantComorbidity.trim()}`);
  if (form.clinicalInstabilityStatus && form.clinicalInstabilityStatus !== 'Ausente' && form.clinicalInstabilityStatus !== 'Não')
    safetyAlerts.push(`Instabilidade clínica: ${form.clinicalInstabilityStatus}`);
  if (form.newNeurologicalDeficitStatus && form.newNeurologicalDeficitStatus !== 'Ausente' && form.newNeurologicalDeficitStatus !== 'Não')
    safetyAlerts.push(`Déficit neurológico novo: ${form.newNeurologicalDeficitStatus}`);
  if (form.unexplainedWeightLossStatus && form.unexplainedWeightLossStatus !== 'Ausente' && form.unexplainedWeightLossStatus !== 'Não')
    safetyAlerts.push(`Perda ponderal inexplicada: ${form.unexplainedWeightLossStatus}`);
  if (form.sphincterDysfunctionStatus && form.sphincterDysfunctionStatus !== 'Ausente' && form.sphincterDysfunctionStatus !== 'Não')
    safetyAlerts.push(`Disfunção esfincteriana: ${form.sphincterDysfunctionStatus}`);
  if (form.activeCancerHistoryStatus && form.activeCancerHistoryStatus !== 'Ausente' && form.activeCancerHistoryStatus !== 'Não')
    safetyAlerts.push(`História oncológica ativa: ${form.activeCancerHistoryStatus}`);
  if (form.relevantImmunosuppressionStatus && form.relevantImmunosuppressionStatus !== 'Ausente' && form.relevantImmunosuppressionStatus !== 'Não')
    safetyAlerts.push(`Imunossupressão relevante: ${form.relevantImmunosuppressionStatus}`);
  if (form.currentFeverStatus && form.currentFeverStatus !== 'Ausente' && form.currentFeverStatus !== 'Não')
    safetyAlerts.push(`Febre atual: ${form.currentFeverStatus}`);
  if (form.currentChillsStatus && form.currentChillsStatus !== 'Ausente' && form.currentChillsStatus !== 'Não')
    safetyAlerts.push(`Calafrios atuais: ${form.currentChillsStatus}`);
  if (form.localSiteInfectionStatus && form.localSiteInfectionStatus !== 'Ausente' && form.localSiteInfectionStatus !== 'Não')
    safetyAlerts.push(`Infecção local no sítio: ${form.localSiteInfectionStatus}`);
  if (form.localSecretionStatus && form.localSecretionStatus !== 'Ausente' && form.localSecretionStatus !== 'Não')
    safetyAlerts.push(`Secreção local: ${form.localSecretionStatus}`);
  if (form.localHyperemiaStatus && form.localHyperemiaStatus !== 'Ausente' && form.localHyperemiaStatus !== 'Não')
    safetyAlerts.push(`Hiperemia local: ${form.localHyperemiaStatus}`);
  if (form.localEdemaStatus && form.localEdemaStatus !== 'Ausente' && form.localEdemaStatus !== 'Não')
    safetyAlerts.push(`Edema local: ${form.localEdemaStatus}`);
  if (form.localHeatStatus && form.localHeatStatus !== 'Ausente' && form.localHeatStatus !== 'Não')
    safetyAlerts.push(`Calor local: ${form.localHeatStatus}`);
  if (form.localTendernessStatus && form.localTendernessStatus !== 'Ausente' && form.localTendernessStatus !== 'Não')
    safetyAlerts.push(`Dor local à palpação: ${form.localTendernessStatus}`);
  if (form.localPainFunctionalLimitationStatus && form.localPainFunctionalLimitationStatus !== 'Ausente' && form.localPainFunctionalLimitationStatus !== 'Não')
    safetyAlerts.push(`Limitação funcional por dor local: ${form.localPainFunctionalLimitationStatus}`);
  if (form.recentLocalProcedureExposureStatus && form.recentLocalProcedureExposureStatus !== 'Ausente' && form.recentLocalProcedureExposureStatus !== 'Não')
    safetyAlerts.push(`Exposição recente a procedimento no local: ${form.recentLocalProcedureExposureStatus}`);
  if (form.recentLocalTraumaStatus && form.recentLocalTraumaStatus !== 'Ausente' && form.recentLocalTraumaStatus !== 'Não')
    safetyAlerts.push(`Trauma local recente: ${form.recentLocalTraumaStatus}`);
  if (form.riskContext.trim()) safetyAlerts.push(`Contexto de risco: ${form.riskContext.trim()}`);
  if (form.baselineDeficit.trim()) safetyAlerts.push(`Déficit basal: ${form.baselineDeficit.trim()}`);
  if (form.careBranch === 'Procedimental' && form.procedureAdditionalFactors.trim())
    safetyAlerts.push(`Fatores adicionais procedimental: ${form.procedureAdditionalFactors.trim()}`);

  const clinicalHistoryItems = [
    form.painTriggerRelief.trim() ? `Fatores de piora / alívio: ${form.painTriggerRelief.trim()}` : '',
    form.painCharacter.trim() ? `Caráter da dor: ${form.painCharacter.trim()}` : '',
    form.painRadiation.trim() ? `Irradiação: ${form.painRadiation.trim()}` : '',
    form.painPattern ? `Padrão temporal: ${form.painPattern}` : '',
    form.painOnset ? `Início do quadro: ${form.painOnset}` : '',
    form.currentHistory.trim(),
  ].filter(Boolean);

  const summaryItems = [
    form.mainHypothesis.trim() ? `Hipótese principal: ${form.mainHypothesis.trim()}` : '',
    form.syndromeOrTargetRegion.trim() ? `Síndrome ou região-alvo: ${form.syndromeOrTargetRegion.trim()}` : '',
    form.initialClinicalPath ? `Caminho clínico inicial: ${form.initialClinicalPath}` : '',
    form.functionalGoal.trim() ? `Meta funcional: ${form.functionalGoal.trim()}` : '',
  ].filter(Boolean);

  const timelineItems = [
    form.evolutionSummary.trim() ? `Resumo de evolução: ${form.evolutionSummary.trim()}` : '',
    form.previousVisitDate ? `Última visita: ${formatDate(form.previousVisitDate)}` : '',
    form.previousVisitInterval ? `Intervalo desde a última visita: ${form.previousVisitInterval}` : '',
    form.visitSequence ? `Sequência no acompanhamento: ${form.visitSequence}` : '',
    form.previousVisitComparison ? `Comparação com visita anterior: ${form.previousVisitComparison}` : '',
    form.caseEvolution ? `Evolução global do quadro: ${form.caseEvolution}` : '',
    form.priorPlanResponse ? `Resposta ao plano anterior: ${form.priorPlanResponse}` : '',
    form.priorPlanAdherence ? `Adesão ao plano anterior: ${form.priorPlanAdherence}` : '',
    form.painEvolutionSinceLastVisit ? `Evolução da dor desde a última visita: ${form.painEvolutionSinceLastVisit}` : '',
    form.functionalEvolutionSinceLastVisit ? `Evolução funcional desde a última visita: ${form.functionalEvolutionSinceLastVisit}` : '',
  ].filter(Boolean);

  const procedureItems = [
    form.careBranch === 'Procedimental' && form.procedureTarget.trim()
      ? `Alvo do procedimento: ${form.procedureTarget.trim()}`
      : '',
    form.careBranch === 'Procedimental' && form.procedureSide ? `Lateralidade: ${form.procedureSide}` : '',
    form.careBranch === 'Procedimental' && form.procedureTechnique.trim() ? `Técnica selecionada: ${form.procedureTechnique.trim()}` : '',
    form.careBranch === 'Procedimental' && form.procedureSolutionDilution.trim() ? `Solução / diluição: ${form.procedureSolutionDilution.trim()}` : '',
    form.careBranch === 'Procedimental' && form.procedureVolume.trim() ? `Volume: ${form.procedureVolume.trim()}` : '',
    form.careBranch === 'Procedimental' && form.procedureImmediateResponse.trim() ? `Resposta imediata: ${form.procedureImmediateResponse.trim()}` : '',
    form.careBranch === 'Procedimental' && form.procedureIntercurrences.trim() ? `Intercorrências: ${form.procedureIntercurrences.trim()}` : '',
  ].filter(Boolean);

  const closingItems = [
    form.finalStatus ? `Status final: ${form.finalStatus}` : '',
    form.dischargeGuidance.trim() ? `Orientações: ${form.dischargeGuidance.trim()}` : '',
  ].filter(Boolean);

  const sections: string[] = [];

  // Header section
  sections.push('ATENDIMENTO — CLÍNICA DA DOR');
  sections.push(`${formatDate(form.appointmentDate)} ${form.visitTime || '--:--'}`);
  sections.push('---');
  sections.push('');

  // Patient data section
  sections.push('DADOS DO PACIENTE');
  if (form.patientName.trim()) sections.push(`Paciente: ${form.patientName.trim()}`);
  if (form.patientBirthDate) sections.push(`Nascimento: ${formatDate(form.patientBirthDate)}`);
  if (form.patientContact.trim()) sections.push(`Contato: ${form.patientContact.trim()}`);
  if (form.visitType) sections.push(`Tipo: ${form.visitType}`);
  if (form.professionalName.trim()) sections.push(`Profissional: ${form.professionalName.trim()}`);
  sections.push('');

  // Chief complaint section
  if (form.chiefComplaint.trim()) {
    sections.push('QUEIXA PRINCIPAL');
    sections.push(normalizeSentence(form.chiefComplaint));
    sections.push('');
  }

  // Diagnosis section
  if (form.diagnosis?.trim()) {
    sections.push('DIAGNÓSTICO');
    // Show diagnosis label from condutas data if available, fallback to raw value
    const diagLabel = DIAGNOSIS_LABELS[form.diagnosis] || form.diagnosis;
    sections.push(diagLabel);
    sections.push('');
  }

  // Pain metrics section
  if (painMetrics.length > 0 || painImpactItems.length > 0) {
    sections.push('AVALIAÇÃO DE DOR');
    sections.push(painMetrics.join(' | '));
    if (painImpactItems.length > 0) {
      sections.push(normalizeSentence(painImpactItems.join('; ')));
    }
    sections.push('');
  }

  // Instrument scores section
  if (form.instrumentScores && Object.keys(form.instrumentScores).length > 0) {
    const instrumentLines: string[] = [];
    Object.entries(form.instrumentScores).forEach(([_, scoreData]) => {
      instrumentLines.push(`${scoreData.label}: ${scoreData.score}/${scoreData.max}`);
    });

    if (instrumentLines.length > 0) {
      sections.push('INSTRUMENTOS APLICADOS');
      sections.push(normalizeSentence(instrumentLines.join('; ')));
      sections.push('');
    }
  }

  // Clinical history section
  if (clinicalHistoryItems.length > 0) {
    sections.push('HISTÓRIA CLÍNICA');
    sections.push(normalizeSentence(clinicalHistoryItems.join('; ')));
    sections.push('');
  }

  // Case summary section
  if (summaryItems.length > 0) {
    sections.push('SÍNTESE DO CASO');
    sections.push(normalizeSentence(summaryItems.join('; ')));
    sections.push('');
  }

  // Physical exam section
  // When examRegion is set, examDetails contains the full regional template (don't duplicate base)
  if (examBase.trim() || form.examDetails.trim()) {
    const modeLabel = form.examMode === 'normal' ? 'Normal' : 'Alterado';
    sections.push(`EXAME FÍSICO (${modeLabel})`);
    const examText = form.examRegion && form.examDetails.trim()
      ? form.examDetails.trim()
      : `${examBase.trim()} ${form.examDetails.trim()}`.trim();
    sections.push(normalizeSentence(examText));
    sections.push('');
  }

  // Safety section — only include if there are actual alerts
  if (safetyAlerts.length > 0) {
    sections.push('SEGURANÇA CLÍNICA');
    sections.push(normalizeSentence(safetyAlerts.join('; ')));
    sections.push('');
  }

  // Plan section
  if (form.careBranch || conductText) {
    sections.push('PLANO TERAPÊUTICO');
    if (form.careBranch) sections.push(`Ramo: ${form.careBranch}`);
    sections.push(`Conduta: ${conductText}`);
    if (form.nextSteps.trim()) sections.push(`Próximos passos: ${normalizeSentence(form.nextSteps.trim())}`);
    sections.push('');
  }

  // Procedure section (if applicable)
  if (form.careBranch === 'Procedimental' && procedureItems.length > 0) {
    sections.push('DETALHES DO PROCEDIMENTO');
    const procedureDetails: string[] = [];
    procedureDetails.push(normalizeSentence(procedureItems.join('; ')));
    if (form.procedureChecklistStatus) procedureDetails.push(`Checklist: ${form.procedureChecklistStatus}`);
    if (form.procedureMinimumDocumentationStatus) procedureDetails.push(`Documentação mínima: ${form.procedureMinimumDocumentationStatus}`);
    sections.push(normalizeSentence(procedureDetails.join('; ')));
    sections.push('');
  }

  // Timeline section
  if (timelineItems.length > 0) {
    sections.push('ACOMPANHAMENTO');
    sections.push(normalizeSentence(timelineItems.join('; ')));
    sections.push('');
  }

  // Closing section
  if (closingItems.length > 0) {
    sections.push('ALTA E ORIENTAÇÕES');
    const closingDetails: string[] = [];
    closingDetails.push(normalizeSentence(closingItems.join('; ')));
    if (form.procedureDischargeChecklistStatus) closingDetails.push(`Checklist de alta: ${form.procedureDischargeChecklistStatus}`);
    sections.push(normalizeSentence(closingDetails.join('; ')));
    sections.push('');
  }

  // Notes section
  if (form.notes.trim()) {
    sections.push('OBSERVAÇÕES');
    sections.push(normalizeSentence(form.notes));
    sections.push('');
  }

  // Visit minimum record status
  if (form.visitMinimumRecordStatus) {
    sections.push('STATUS DE REGISTRO');
    sections.push(`Registro mínimo da visita: ${form.visitMinimumRecordStatus}`);
    sections.push('');
  }

  // Stamp
  sections.push('');
  sections.push(templates.stamp.trim());

  return sections.join('\n');
}
