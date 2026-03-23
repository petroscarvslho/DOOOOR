import { type AttendanceForm, type Templates } from '../types';
import { normalizeSentence, formatDate } from './formatters';

export function buildAttendanceText(form: AttendanceForm, templates: Templates) {
  const examBase = form.examMode === 'normal' ? templates.normalExam : templates.alteredExam;
  const conductText = form.conduct.trim() || templates.defaultConduct;
  const painImpactItems = [
    form.painDuration ? `Duração da dor: ${form.painDuration}` : '',
    form.painTemporalClassification ? `Classificação temporal: ${form.painTemporalClassification}` : '',
    form.painPrimaryLocation.trim() ? `Localização principal: ${form.painPrimaryLocation.trim()}` : '',
    form.painScore ? `NRS atual ${form.painScore}/10` : '',
    form.pegPainAverage ? `PEG dor média ${form.pegPainAverage}/10` : '',
    form.pegEnjoyment ? `PEG prazer de viver ${form.pegEnjoyment}/10` : '',
    form.pegGeneralActivity ? `PEG atividade geral ${form.pegGeneralActivity}/10` : '',
  ].filter(Boolean);
  const safetyItems = [
    form.redFlags.trim() ? `Red flags: ${form.redFlags.trim()}` : '',
    form.allergies.trim() ? `Alergias: ${form.allergies.trim()}` : '',
    form.anticoagulantStatus ? `Anticoagulante: ${form.anticoagulantStatus}` : '',
    form.infectionStatus ? `Infecção: ${form.infectionStatus}` : '',
    form.pregnancyStatus ? `Gestação: ${form.pregnancyStatus}` : '',
    form.relevantComorbidity.trim() ? `Comorbidade relevante: ${form.relevantComorbidity.trim()}` : '',
    form.clinicalInstabilityStatus ? `Instabilidade clínica: ${form.clinicalInstabilityStatus}` : '',
    form.newNeurologicalDeficitStatus ? `Déficit neurológico novo: ${form.newNeurologicalDeficitStatus}` : '',
    form.unexplainedWeightLossStatus ? `Perda ponderal inexplicada: ${form.unexplainedWeightLossStatus}` : '',
    form.sphincterDysfunctionStatus ? `Disfunção esfincteriana: ${form.sphincterDysfunctionStatus}` : '',
    form.activeCancerHistoryStatus ? `História oncológica ativa: ${form.activeCancerHistoryStatus}` : '',
    form.relevantImmunosuppressionStatus ? `Imunossupressão relevante: ${form.relevantImmunosuppressionStatus}` : '',
    form.currentFeverStatus ? `Febre atual: ${form.currentFeverStatus}` : '',
    form.currentChillsStatus ? `Calafrios atuais: ${form.currentChillsStatus}` : '',
    form.localSiteInfectionStatus ? `Infecção local no sítio: ${form.localSiteInfectionStatus}` : '',
    form.localSecretionStatus ? `Secreção local: ${form.localSecretionStatus}` : '',
    form.localHyperemiaStatus ? `Hiperemia local: ${form.localHyperemiaStatus}` : '',
    form.localEdemaStatus ? `Edema local: ${form.localEdemaStatus}` : '',
    form.localHeatStatus ? `Calor local: ${form.localHeatStatus}` : '',
    form.localTendernessStatus ? `Dor local à palpação: ${form.localTendernessStatus}` : '',
    form.localPainFunctionalLimitationStatus
      ? `Limitação funcional por dor local: ${form.localPainFunctionalLimitationStatus}`
      : '',
    form.recentLocalProcedureExposureStatus
      ? `Exposição recente a procedimento no local: ${form.recentLocalProcedureExposureStatus}`
      : '',
    form.recentLocalTraumaStatus ? `Trauma local recente: ${form.recentLocalTraumaStatus}` : '',
    form.riskContext.trim() ? `Contexto de risco: ${form.riskContext.trim()}` : '',
    form.baselineDeficit.trim() ? `Déficit basal: ${form.baselineDeficit.trim()}` : '',
    form.careBranch === 'Procedimental' && form.procedureAdditionalFactors.trim()
      ? `Fatores adicionais quando houver procedimento: ${form.procedureAdditionalFactors.trim()}`
      : '',
  ].filter(Boolean);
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
    form.painEvolutionSinceLastVisit
      ? `Evolução da dor desde a última visita: ${form.painEvolutionSinceLastVisit}`
      : '',
    form.functionalEvolutionSinceLastVisit
      ? `Evolução funcional desde a última visita: ${form.functionalEvolutionSinceLastVisit}`
      : '',
  ].filter(Boolean);
  const planItems = [
    form.careBranch ? `Ramo definido: ${form.careBranch}` : '',
    `Conduta principal: ${conductText}`,
    form.nextSteps.trim() ? `Próximos passos: ${form.nextSteps.trim()}` : '',
  ].filter(Boolean);
  const procedureItems = [
    form.careBranch === 'Procedimental' && form.procedureTarget.trim()
      ? `Alvo do procedimento: ${form.procedureTarget.trim()}`
      : '',
    form.careBranch === 'Procedimental' && form.procedureSide
      ? `Lateralidade: ${form.procedureSide}`
      : '',
    form.careBranch === 'Procedimental' && form.procedureTechnique.trim()
      ? `Técnica selecionada: ${form.procedureTechnique.trim()}`
      : '',
    form.careBranch === 'Procedimental' && form.procedureSolutionDilution.trim()
      ? `Solução / diluição: ${form.procedureSolutionDilution.trim()}`
      : '',
    form.careBranch === 'Procedimental' && form.procedureVolume.trim()
      ? `Volume: ${form.procedureVolume.trim()}`
      : '',
    form.careBranch === 'Procedimental' && form.procedureImmediateResponse.trim()
      ? `Resposta imediata: ${form.procedureImmediateResponse.trim()}`
      : '',
    form.careBranch === 'Procedimental' && form.procedureIntercurrences.trim()
      ? `Intercorrências: ${form.procedureIntercurrences.trim()}`
      : '',
    form.careBranch === 'Procedimental'
      ? `Checklist pré-procedimento: ${form.procedureChecklistStatus || 'Não informado'}`
      : '',
    form.careBranch === 'Procedimental'
      ? `Documentação mínima procedimental: ${form.procedureMinimumDocumentationStatus || 'Não informado'}`
      : '',
  ].filter(Boolean);
  const closingItems = [
    form.careBranch === 'Procedimental'
      ? `Checklist de alta procedimental: ${form.procedureDischargeChecklistStatus || 'Não informado'}`
      : '',
    `Registro mínimo da visita: ${form.visitMinimumRecordStatus || 'Não informado'}`,
    form.finalStatus ? `Status final: ${form.finalStatus}` : '',
    form.dischargeGuidance.trim() ? `Orientações: ${form.dischargeGuidance.trim()}` : '',
  ].filter(Boolean);

  const sections = [
    'ATENDIMENTO CLINICO',
    '',
    `Paciente: ${form.patientName.trim() || 'Não informado'}`,
    ...(form.patientBirthDate ? [`Nascimento: ${formatDate(form.patientBirthDate)}`] : []),
    ...(form.patientContact.trim() ? [`Contato: ${form.patientContact.trim()}`] : []),
    `Data: ${formatDate(form.appointmentDate)}`,
    `Hora: ${form.visitTime || 'Não informada'}`,
    `Tipo de visita: ${form.visitType || 'Não informado'}`,
    `Profissional: ${form.professionalName.trim() || 'Não informado'}`,
    '',
    `Dor atual e impacto funcional: ${normalizeSentence(painImpactItems.join('; ')) || 'Sem NRS/PEG registrados.'}`,
    `Segurança clínica: ${normalizeSentence(safetyItems.join('; ')) || 'Sem red flags, alergias, anticoagulante, infecção, gestação, comorbidade relevante, instabilidade clínica, déficit neurológico novo, perda ponderal inexplicada, disfunção esfincteriana, história oncológica ativa, imunossupressão relevante, febre atual, calafrios atuais, infecção local no sítio, secreção local, hiperemia local, edema local, calor local, dor local à palpação, limitação funcional por dor local, exposição recente a procedimento no local, trauma local recente ou contexto de risco registrados.'}`,
    `Queixa principal: ${normalizeSentence(form.chiefComplaint) || 'Não informada.'}`,
    `História clínica: ${normalizeSentence(clinicalHistoryItems.join('; ')) || 'Sem descrição complementar.'}`,
    `Síntese do caso: ${normalizeSentence(summaryItems.join('; ')) || 'Sem hipótese principal ou meta funcional registradas.'}`,
    `Exame físico: ${normalizeSentence(`${examBase} ${form.examDetails}`) || 'Sem descrição.'}`,
    `Plano: ${normalizeSentence(planItems.join('; ')) || 'Sem plano registrado.'}`,
    ...(form.careBranch === 'Procedimental'
      ? [
          `Ramo procedimental: ${normalizeSentence(procedureItems.join('; ')) || 'Sem dados procedimentais registrados.'}`,
        ]
      : []),
    `Alta / encerramento: ${normalizeSentence(closingItems.join('; ')) || 'Sem status final ou orientações registradas.'}`,
    `Linha do tempo básica: ${normalizeSentence(timelineItems.join('; ')) || 'Sem comparação ou evolução registradas.'}`,
  ];

  if (form.notes.trim()) {
    sections.push(`Observações: ${normalizeSentence(form.notes)}`);
  }

  sections.push('', templates.stamp.trim());

  return sections.join('\n');
}
