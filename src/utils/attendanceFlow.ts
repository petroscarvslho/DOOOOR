import { type AttendanceForm } from '../types';

export interface AttendanceFlowItem {
  step: string;
  title: string;
  href: string;
  description: string;
  status: string;
  tone: 'filled' | 'pending' | 'conditional';
}

export function buildAttendanceFlowItems(form: AttendanceForm): AttendanceFlowItem[] {
  const procedureBranchActive = form.careBranch === 'Procedimental';
  const hasSafetySignal = Boolean(
    form.redFlags.trim() ||
      form.allergies.trim() ||
      form.riskContext.trim() ||
      form.anticoagulantStatus ||
      form.infectionStatus ||
      form.baselineDeficit.trim(),
  );
  const hasTimelineSignal = Boolean(
    form.evolutionSummary.trim() ||
      form.previousVisitDate ||
      form.previousVisitComparison ||
      form.caseEvolution ||
      form.priorPlanResponse,
  );

  return [
    {
      step: '1',
      title: 'Contexto',
      href: '#attendance-stage-context',
      description: 'Identificação, data, hora e profissional.',
      status: form.patientName.trim() || form.visitType || form.professionalName.trim()
        ? 'Base do caso registrada'
        : 'Base do caso pendente',
      tone: form.patientName.trim() || form.visitType || form.professionalName.trim() ? 'filled' : 'pending',
    },
    {
      step: '2',
      title: 'Dor',
      href: '#attendance-stage-pain',
      description: 'Queixa principal, PQRST leve, NRS e PEG.',
      status: form.chiefComplaint.trim() || form.painScore || form.currentHistory.trim()
        ? 'Dor atual em registro'
        : 'Dor atual pendente',
      tone: form.chiefComplaint.trim() || form.painScore || form.currentHistory.trim() ? 'filled' : 'pending',
    },
    {
      step: '3',
      title: 'Segurança',
      href: '#attendance-stage-safety',
      description: 'Red flags, riscos sistêmicos e sinais locais.',
      status: hasSafetySignal ? 'Checagem clínica em curso' : 'Checagem clínica pendente',
      tone: hasSafetySignal ? 'filled' : 'pending',
    },
    {
      step: '4',
      title: 'Síntese',
      href: '#attendance-stage-summary',
      description: 'Hipótese, alvo clínico e meta funcional.',
      status: form.mainHypothesis.trim() || form.functionalGoal.trim()
        ? 'Síntese em montagem'
        : 'Síntese pendente',
      tone: form.mainHypothesis.trim() || form.functionalGoal.trim() ? 'filled' : 'pending',
    },
    {
      step: '5',
      title: 'Plano',
      href: '#attendance-stage-plan',
      description: 'Ramo definido, conduta principal e próximos passos.',
      status: form.careBranch || form.conduct.trim() || form.nextSteps.trim()
        ? form.careBranch
          ? `Ramo ${form.careBranch.toLowerCase()}`
          : 'Plano preenchido'
        : 'Plano pendente',
      tone: form.careBranch || form.conduct.trim() || form.nextSteps.trim() ? 'filled' : 'pending',
    },
    {
      step: '6',
      title: 'Procedimento',
      href: procedureBranchActive ? '#attendance-stage-procedure' : '#attendance-stage-plan',
      description: 'Só aparece quando o plano vira procedimental.',
      status: procedureBranchActive
        ? form.procedureTarget.trim() || form.procedureTechnique.trim()
          ? 'Ramo procedimental em uso'
          : 'Ramo procedimental aberto'
        : 'Etapa condicional',
      tone: procedureBranchActive ? 'filled' : 'conditional',
    },
    {
      step: '7',
      title: 'Encerramento',
      href: '#attendance-stage-closing',
      description: 'Status final, alta e registro mínimo.',
      status: form.finalStatus || form.dischargeGuidance.trim()
        ? 'Fechamento em registro'
        : 'Fechamento pendente',
      tone: form.finalStatus || form.dischargeGuidance.trim() ? 'filled' : 'pending',
    },
    {
      step: '8',
      title: 'Linha do tempo',
      href: '#attendance-stage-timeline',
      description: 'Comparação com a visita anterior e evolução.',
      status: hasTimelineSignal ? 'Comparação clínica ativa' : 'Sem comparação ainda',
      tone: hasTimelineSignal ? 'filled' : 'pending',
    },
  ];
}
