/**
 * documentTemplates.ts — Modelos de documentos clínicos (CFM 2.381/2024)
 *
 * 11 templates pré-configurados para:
 * - Atestados (afastamento, comparecimento)
 * - Relatórios (circunstanciado, INSS, limitação funcional, procedimento)
 * - Encaminhamentos (especialistas)
 * - Resumos (atendimento)
 * - TCLEs (consentimento para procedimentos)
 * - Prescrições (receituário)
 * - Solicitações (exames)
 *
 * Cada template define campos utilizados, checklist ético, e modelo com placeholders.
 * Lazy-loaded — não afeta bundle inicial.
 */

export interface DocumentTemplate {
  /** ID único do template */
  id: string;
  /** Título visível (ex: "Atestado de Afastamento") */
  titulo: string;
  /** Descrição breve do propósito */
  descricao: string;
  /** Categoria para agrupamento */
  categoria: 'atestado' | 'relatorio' | 'encaminhamento' | 'resumo' | 'prescricao' | 'solicitacao' | 'consentimento';
  /** Quem recebe o documento */
  destinatario: string;
  /** Estimativa de tempo de preenchimento */
  tempoEstimado: string;
  /** Nível de risco médico-legal */
  risco: 'baixo' | 'medio' | 'alto';
  /** Campos de AttendanceForm utilizados neste documento */
  camposUtilizados: string[];
  /** Campos obrigatórios para gerar o documento */
  camposObrigatorios: string[];
  /** Checklist ético (CFM 2.381/2024) */
  checklistEtico: string[];
  /** Modelo com placeholders {{campo}} */
  modelo: string;
}

export interface SpecialistType {
  id: string;
  label: string;
}

/**
 * 8 templates clínicos baseados em CFM 2.381/2024
 * Ordem: atestados → relatórios → encaminhamentos → resumos
 */
export const documentTemplatesData: DocumentTemplate[] = [
  // ============================================
  // 1. ATESTADO DE AFASTAMENTO
  // ============================================
  {
    id: 'atestado-afastamento',
    titulo: 'Atestado de Afastamento',
    descricao: 'Justificar ausência no trabalho com dias de afastamento',
    categoria: 'atestado',
    destinatario: 'Empregador',
    tempoEstimado: '3–5 min',
    risco: 'medio',
    camposUtilizados: [
      'patientName',
      'patientCPF',
      'patientDocument',
      'patientBirthDate',
      'appointmentDate',
      'professionalName',
      'professionalCRM',
      'professionalRQE',
      'professionalContact',
      'professionalAddress',
      'diagnosis',
      'diagnosisCID',
      'afastamentoDias',
      'afastamentoDiasExtenso',
      'afastamentoInicio',
    ],
    camposObrigatorios: ['patientName', 'afastamentoDias', 'diagnosis'],
    checklistEtico: [
      'Identidade conferida com documento oficial com foto',
      'Documento tem todos os itens mínimos (CRM/UF, paciente, data, assinatura, contato)',
      'Há ato médico que justifica o documento (consulta/procedimento registrado)',
      'CID/diagnóstico incluído APENAS se solicitado pelo paciente (com anuência expressa)',
      'Linguagem factual, sem sentença pericial',
      'Cópia e log da emissão registrados no prontuário',
    ],
    modelo: `ATESTADO MÉDICO DE AFASTAMENTO

Médico: {{professionalName}}  CRM/UF: {{professionalCRM}}  RQE: {{professionalRQE}}
Contato: {{professionalContact}}
Endereço: {{professionalAddress}}

Paciente: {{patientName}}  CPF: {{patientCPF}}
Data de nascimento: {{patientBirthDate}}
Documento de identidade conferido: {{patientDocument}}
Data de emissão: {{appointmentDate}}

Atesto que o(a) paciente acima identificado(a) foi avaliado(a) por mim nesta data e necessita de afastamento de suas atividades por {{afastamentoDias}} ({{afastamentoDiasExtenso}}) dias, a contar de {{afastamentoInicio}}, para tratamento e recuperação.

{{#cidAutorizado}}
Diagnóstico/CID: {{diagnosis}} — {{diagnosisCID}}
CID incluído a pedido do paciente/representante legal (anuência expressa registrada em prontuário).
{{/cidAutorizado}}

{{localData}}
Assinatura e carimbo / CRM`,
  },

  // ============================================
  // 2. DECLARAÇÃO DE COMPARECIMENTO
  // ============================================
  {
    id: 'declaracao-comparecimento',
    titulo: 'Declaração de Comparecimento',
    descricao: 'Comprovar presença em consulta/procedimento (sem afastamento)',
    categoria: 'atestado',
    destinatario: 'Empregador/Instituição',
    tempoEstimado: '2–3 min',
    risco: 'baixo',
    camposUtilizados: [
      'patientName',
      'patientCPF',
      'patientDocument',
      'appointmentDate',
      'visitTime',
      'horaSaida',
      'professionalName',
      'professionalCRM',
      'professionalContact',
      'professionalAddress',
    ],
    camposObrigatorios: ['patientName', 'visitTime'],
    checklistEtico: [
      'Identidade conferida com documento oficial com foto',
      'Documento tem itens mínimos (CRM/UF, paciente, data)',
      'NÃO incluir CID/diagnóstico (desnecessário para comparecimento)',
      'Registrar horário de entrada e saída',
    ],
    modelo: `DECLARAÇÃO DE COMPARECIMENTO

Médico/Serviço: {{professionalName}}  CRM/UF: {{professionalCRM}}
Contato: {{professionalContact}}
Endereço: {{professionalAddress}}

Paciente: {{patientName}}  CPF: {{patientCPF}}
Documento de identidade conferido: {{patientDocument}}
Data: {{appointmentDate}}

Declaro que o(a) paciente acima compareceu a atendimento nesta unidade na data {{appointmentDate}}, no período de {{visitTime}} às {{horaSaida}}.

{{localData}}
Assinatura e carimbo / CRM`,
  },

  // ============================================
  // 3. RELATÓRIO MÉDICO CIRCUNSTANCIADO
  // ============================================
  {
    id: 'relatorio-circunstanciado',
    titulo: 'Relatório Médico Circunstanciado',
    descricao: 'Relatório clínico detalhado para convênio, justiça ou INSS',
    categoria: 'relatorio',
    destinatario: 'Convênio / Justiça / INSS / Empresa',
    tempoEstimado: '15–30 min',
    risco: 'alto',
    camposUtilizados: [
      'patientName',
      'patientCPF',
      'patientBirthDate',
      'patientDocument',
      'appointmentDate',
      'professionalName',
      'professionalCRM',
      'professionalRQE',
      'professionalContact',
      'professionalAddress',
      'chiefComplaint',
      'painScore',
      'pegPainAverage',
      'pegEnjoyment',
      'pegGeneralActivity',
      'mainHypothesis',
      'diagnosis',
      'diagnosisCID',
      'conduct',
      'examDetails',
      'evolutionSummary',
      'instrumentScores',
      'finalidadeRelatorio',
      'destinatarioRelatorio',
      'autorizacaoCompartilhamento',
      'painOnset',
      'painDuration',
      'painTemporalClassification',
      'painPrimaryLocation',
      'painCharacter',
      'painRadiation',
      'painPattern',
      'painTriggerRelief',
      'functionalGoal',
      'nextSteps',
    ],
    camposObrigatorios: ['patientName', 'finalidadeRelatorio', 'conduct'],
    checklistEtico: [
      'Identidade conferida com documento oficial com foto',
      'Todos os itens mínimos presentes (CRM, paciente, data, assinatura, contato, endereço)',
      'Há ato médico que justifica o documento',
      'CID/diagnóstico APENAS com autorização expressa do paciente (registrada em prontuário)',
      'Linguagem factual — sem sentença pericial ("incapaz total")',
      'Separar relato do paciente vs achado de exame vs evidência documental',
      'Escalas e instrumentos anexados quando possível',
      'Destinatário e autorização de compartilhamento claros',
      'Cópia e log de emissão registrados no prontuário',
    ],
    modelo: `RELATÓRIO MÉDICO CIRCUNSTANCIADO — CLÍNICA DE DOR

Médico: {{professionalName}}  CRM/UF: {{professionalCRM}}  RQE: {{professionalRQE}}
Contato: {{professionalContact}}
Endereço: {{professionalAddress}}

Paciente: {{patientName}}  CPF: {{patientCPF}}
Data de nascimento: {{patientBirthDate}}
Identidade conferida: {{patientDocument}}
Data de emissão: {{appointmentDate}}

1) MOTIVO DO RELATÓRIO E DESTINATÁRIO
Finalidade: {{finalidadeRelatorio}}
Destinatário: {{destinatarioRelatorio}}
Autorização do paciente para compartilhamento: {{autorizacaoCompartilhamento}}

2) DIAGNÓSTICO(S) CLÍNICO(S)
{{#cidAutorizado}}
Diagnóstico: {{diagnosis}} — {{mainHypothesis}}
CID: {{diagnosisCID}}
Anuência expressa: registrada em prontuário.
{{/cidAutorizado}}
{{^cidAutorizado}}
Diagnóstico omitido — paciente não autorizou inclusão de CID neste documento.
{{/cidAutorizado}}

3) HISTÓRIA CLÍNICA E EVOLUÇÃO
Queixa principal: {{chiefComplaint}}
Início dos sintomas: {{painOnset}}
Duração: {{painDuration}}
Classificação temporal: {{painTemporalClassification}}
Localização principal: {{painPrimaryLocation}}
Caráter da dor: {{painCharacter}}
Irradiação: {{painRadiation}}
Padrão: {{painPattern}}
Gatilhos e alívio: {{painTriggerRelief}}

Evolução: {{evolutionSummary}}

4) TRATAMENTOS REALIZADOS E RESPOSTA
Conduta: {{conduct}}

5) AVALIAÇÃO FUNCIONAL
NRS atual: {{painScore}}/10
PEG — Intensidade média: {{pegPainAverage}}/10 | Interferência no prazer: {{pegEnjoyment}}/10 | Interferência nas atividades: {{pegGeneralActivity}}/10
{{#instrumentScores}}
Instrumentos: {{instrumentScores}}
{{/instrumentScores}}
Limitações observadas: {{functionalGoal}}

6) EXAME FÍSICO
{{examDetails}}

7) CONDUTA E PLANO
{{conduct}}
Próximos passos: {{nextSteps}}

8) OBSERVAÇÃO MÉDICO-LEGAL
"Este relatório descreve achados e evolução clínica sob meus cuidados. A caracterização de incapacidade laborativa e definição de benefícios compete à perícia competente, quando aplicável."

{{localData}}
Assinatura e carimbo / CRM`,
  },

  // ============================================
  // 4. RELATÓRIO INSS / ATESTMED
  // ============================================
  {
    id: 'relatorio-inss',
    titulo: 'Relatório INSS / Atestmed',
    descricao: 'Para benefício por incapacidade temporária (exige CID)',
    categoria: 'relatorio',
    destinatario: 'INSS / Perícia Médica Federal',
    tempoEstimado: '15–30 min',
    risco: 'alto',
    camposUtilizados: [
      'patientName',
      'patientCPF',
      'patientBirthDate',
      'patientDocument',
      'appointmentDate',
      'professionalName',
      'professionalCRM',
      'professionalRQE',
      'professionalContact',
      'professionalAddress',
      'diagnosis',
      'diagnosisCID',
      'chiefComplaint',
      'painScore',
      'conduct',
      'evolutionSummary',
      'instrumentScores',
      'painOnset',
      'conservativeTreatmentFailure',
      'functionalLimitations',
      'afastamentoDias',
      'afastamentoInicio',
    ],
    camposObrigatorios: ['patientName', 'diagnosis', 'functionalLimitations'],
    checklistEtico: [
      'Documento legível, sem rasuras',
      'Identificação do segurado completa',
      'Data de emissão presente',
      'Tempo estimado de afastamento definido',
      'Diagnóstico/CID obrigatório (exigência do processo — registrar anuência)',
      'Assinatura e identificação profissional com CRM',
      'Tratamentos realizados e resposta descritos',
      'Limitação funcional para o trabalho descrita objetivamente',
    ],
    modelo: `RELATÓRIO/ATESTADO PARA BENEFÍCIO POR INCAPACIDADE (INSS / ATESTMED)

Médico: {{professionalName}}  CRM/UF: {{professionalCRM}}  RQE: {{professionalRQE}}
Contato: {{professionalContact}}
Endereço: {{professionalAddress}}

Paciente/Segurado: {{patientName}}  CPF: {{patientCPF}}
Data de nascimento: {{patientBirthDate}}
Identidade conferida: {{patientDocument}}
Data de emissão: {{appointmentDate}}

QUADRO CLÍNICO
Data de início dos sintomas/incapacidade: {{painOnset}}
Diagnóstico: {{diagnosis}} — {{mainHypothesis}}
CID: {{diagnosisCID}}
(CID incluído com anuência expressa do paciente/representante legal e registro em prontuário)

TRATAMENTOS REALIZADOS E CONDIÇÃO ATUAL
{{conduct}}
{{evolutionSummary}}

AVALIAÇÃO FUNCIONAL
NRS atual: {{painScore}}/10
{{#instrumentScores}}
Instrumentos: {{instrumentScores}}
{{/instrumentScores}}

LIMITAÇÃO FUNCIONAL QUE IMPEDE O TRABALHO
{{functionalLimitations}}

TEMPO ESTIMADO DE AFASTAMENTO
{{afastamentoDias}} dias, a contar de {{afastamentoInicio}}.

OBSERVAÇÕES
Documento emitido de forma legível, sem rasuras.

{{localData}}
Assinatura e carimbo / CRM`,
  },

  // ============================================
  // 5. RELATÓRIO DE LIMITAÇÃO FUNCIONAL
  // ============================================
  {
    id: 'relatorio-limitacao-funcional',
    titulo: 'Relatório de Limitação Funcional',
    descricao: 'Descreve limitações funcionais (assistencial, não pericial)',
    categoria: 'relatorio',
    destinatario: 'RH / Medicina do Trabalho / Paciente',
    tempoEstimado: '10–20 min',
    risco: 'medio',
    camposUtilizados: [
      'patientName',
      'patientCPF',
      'patientBirthDate',
      'patientDocument',
      'appointmentDate',
      'professionalName',
      'professionalCRM',
      'professionalRQE',
      'professionalContact',
      'professionalAddress',
      'painScore',
      'pegPainAverage',
      'pegEnjoyment',
      'pegGeneralActivity',
      'instrumentScores',
      'conduct',
      'functionalLimitations',
      'reavaliacao',
    ],
    camposObrigatorios: ['patientName', 'functionalLimitations'],
    checklistEtico: [
      'Identidade conferida com documento oficial com foto',
      'Descrever limitações em termos de FUNÇÃO, não de benefício',
      'Não usar linguagem pericial ("incapaz total")',
      'Incluir escalas quando disponíveis',
      'Declaração explícita de que não é laudo pericial',
    ],
    modelo: `RELATÓRIO DE LIMITAÇÃO FUNCIONAL (ASSISTENCIAL — NÃO PERICIAL)

Médico: {{professionalName}}  CRM/UF: {{professionalCRM}}  RQE: {{professionalRQE}}
Contato: {{professionalContact}}

Paciente: {{patientName}}  CPF: {{patientCPF}}
Data de nascimento: {{patientBirthDate}}
Identidade conferida: {{patientDocument}}
Data de emissão: {{appointmentDate}}

Contexto: dor crônica com impacto funcional; avaliação clínica realizada em {{appointmentDate}}.

1) ATIVIDADES PREJUDICADAS
{{functionalLimitations}}

2) ESCALAS APLICADAS
NRS atual: {{painScore}}/10
PEG — Intensidade: {{pegPainAverage}}/10 | Prazer: {{pegEnjoyment}}/10 | Atividades: {{pegGeneralActivity}}/10
{{#instrumentScores}}
Instrumentos: {{instrumentScores}}
{{/instrumentScores}}

3) TRATAMENTO EM CURSO E PERSPECTIVA
{{conduct}}
Reavaliação sugerida em: {{reavaliacao}}

DECLARAÇÃO
"Descrevo limitações funcionais observadas e/ou referidas no contexto clínico. A avaliação de incapacidade laborativa e decisões administrativas dependem de perícia/sistemas próprios do órgão solicitante, quando aplicável."

{{localData}}
Assinatura e carimbo / CRM`,
  },

  // ============================================
  // 6. RELATÓRIO PARA PROCEDIMENTO
  // ============================================
  {
    id: 'relatorio-procedimento',
    titulo: 'Relatório para Procedimento',
    descricao: 'Justificativa para bloqueio/RF/neuromodulação (convênio/auditoria)',
    categoria: 'relatorio',
    destinatario: 'Convênio / Auditoria',
    tempoEstimado: '10–20 min',
    risco: 'medio',
    camposUtilizados: [
      'patientName',
      'patientCPF',
      'patientBirthDate',
      'patientDocument',
      'appointmentDate',
      'professionalName',
      'professionalCRM',
      'professionalRQE',
      'professionalContact',
      'professionalAddress',
      'diagnosis',
      'diagnosisCID',
      'mainHypothesis',
      'conduct',
      'procedureTarget',
      'procedureTechnique',
      'allergies',
      'anticoagulantStatus',
      'relevantComorbidity',
      'conservativeTreatmentFailure',
      'procedureObjective',
      'procedureJustification',
      'postProcedurePlan',
    ],
    camposObrigatorios: ['patientName'],
    checklistEtico: [
      'Identidade conferida',
      'Diagnóstico clínico com CID (se autorizado)',
      'Falha de tratamento conservador documentada',
      'Critérios de indicação objetivos',
      'Riscos e comorbidades descritos',
      'Plano de seguimento pós-procedimento',
    ],
    modelo: `RELATÓRIO PARA INDICAÇÃO DE PROCEDIMENTO — CLÍNICA DE DOR

Médico: {{professionalName}}  CRM/UF: {{professionalCRM}}  RQE: {{professionalRQE}}
Contato: {{professionalContact}}
Endereço: {{professionalAddress}}

Paciente: {{patientName}}  CPF: {{patientCPF}}
Data de nascimento: {{patientBirthDate}}
Identidade conferida: {{patientDocument}}
Data de emissão: {{appointmentDate}}

DIAGNÓSTICO E JUSTIFICATIVA
Diagnóstico: {{diagnosis}} — {{mainHypothesis}}
{{#diagnosisCID}}
CID: {{diagnosisCID}}
{{/diagnosisCID}}
Falha/insuficiência de tratamento conservador: {{conservativeTreatmentFailure}}

INDICAÇÃO DO PROCEDIMENTO
Objetivo: {{procedureObjective}}
Procedimento proposto e alvo: {{procedureTarget}}
Técnica: {{procedureTechnique}}
Justificativa clínica: {{procedureJustification}}

AVALIAÇÃO DE RISCO E SEGURANÇA
Alergias: {{allergies}}
Anticoagulantes: {{anticoagulantStatus}}
Comorbidades relevantes: {{relevantComorbidity}}

PLANO DE SEGUIMENTO PÓS-PROCEDIMENTO
{{postProcedurePlan}}

{{localData}}
Assinatura e carimbo / CRM`,
  },

  // ============================================
  // 7. ENCAMINHAMENTO PARA ESPECIALISTA
  // ============================================
  {
    id: 'encaminhamento',
    titulo: 'Pedido de Encaminhamento',
    descricao: 'Encaminhamento para fisioterapia, reumatologia, ortopedia, psicologia, psiquiatria',
    categoria: 'encaminhamento',
    destinatario: 'Especialista / Serviço de referência',
    tempoEstimado: '5–10 min',
    risco: 'baixo',
    camposUtilizados: [
      'patientName',
      'patientCPF',
      'patientBirthDate',
      'patientDocument',
      'appointmentDate',
      'professionalName',
      'professionalCRM',
      'professionalRQE',
      'professionalContact',
      'professionalAddress',
      'chiefComplaint',
      'diagnosis',
      'diagnosisCID',
      'mainHypothesis',
      'painScore',
      'conduct',
      'specialistType',
      'specialistName',
      'referralReason',
      'referralObjective',
      'referralNotes',
      'painDuration',
    ],
    camposObrigatorios: ['patientName', 'specialistType'],
    checklistEtico: [
      'Dados do paciente completos',
      'Motivo do encaminhamento claro',
      'Resumo clínico relevante para o especialista',
      'CID apenas se necessário e autorizado',
    ],
    modelo: `PEDIDO DE ENCAMINHAMENTO — CLÍNICA DE DOR

De: {{professionalName}}  CRM/UF: {{professionalCRM}}  RQE: {{professionalRQE}}
Contato: {{professionalContact}}
Endereço: {{professionalAddress}}

Para: {{specialistType}}
{{#specialistName}}
Especialista: {{specialistName}}
{{/specialistName}}

Paciente: {{patientName}}  CPF: {{patientCPF}}
Data de nascimento: {{patientBirthDate}}
Identidade conferida: {{patientDocument}}
Data: {{appointmentDate}}

MOTIVO DO ENCAMINHAMENTO
{{referralReason}}

RESUMO CLÍNICO
Queixa principal: {{chiefComplaint}}
Hipótese diagnóstica: {{mainHypothesis}}
{{#diagnosisCID}}
CID: {{diagnosisCID}}
{{/diagnosisCID}}
NRS atual: {{painScore}}/10
Duração: {{painDuration}}

TRATAMENTOS JÁ REALIZADOS
{{conduct}}

OBJETIVO DO ENCAMINHAMENTO
{{referralObjective}}

{{#referralNotes}}
INFORMAÇÕES ADICIONAIS
{{referralNotes}}
{{/referralNotes}}

Agradeço a atenção ao caso.

{{localData}}
Assinatura e carimbo / CRM`,
  },

  // ============================================
  // 8. RESUMO DO ATENDIMENTO
  // ============================================
  {
    id: 'resumo-atendimento',
    titulo: 'Resumo do Atendimento',
    descricao: 'Resumo automático completo do atendimento atual',
    categoria: 'resumo',
    destinatario: 'Prontuário / Paciente',
    tempoEstimado: '1–2 min (automático)',
    risco: 'baixo',
    camposUtilizados: [
      'patientName',
      'patientBirthDate',
      'appointmentDate',
      'visitTime',
      'professionalName',
      'chiefComplaint',
      'painScore',
      'pegPainAverage',
      'pegEnjoyment',
      'pegGeneralActivity',
      'mainHypothesis',
      'diagnosis',
      'conduct',
      'examDetails',
      'dischargeGuidance',
      'nextSteps',
      'notes',
      'instrumentScores',
      'painDuration',
      'painTemporalClassification',
      'painPrimaryLocation',
    ],
    camposObrigatorios: ['patientName'],
    checklistEtico: [
      'Revisar antes de entregar ao paciente',
      'Não incluir informações sensíveis desnecessárias',
    ],
    modelo: `RESUMO DO ATENDIMENTO — CLÍNICA DE DOR

Data: {{appointmentDate}} — {{visitTime}}
Profissional: {{professionalName}}

PACIENTE
Nome: {{patientName}}
Data de nascimento: {{patientBirthDate}}

QUEIXA PRINCIPAL
{{chiefComplaint}}

AVALIAÇÃO DE DOR
NRS: {{painScore}}/10
PEG — Intensidade: {{pegPainAverage}}/10 | Prazer: {{pegEnjoyment}}/10 | Atividades: {{pegGeneralActivity}}/10
Duração: {{painDuration}}
Classificação: {{painTemporalClassification}}
Localização: {{painPrimaryLocation}}
{{#instrumentScores}}
Instrumentos: {{instrumentScores}}
{{/instrumentScores}}

HIPÓTESE E DIAGNÓSTICO
{{mainHypothesis}}
{{#diagnosis}}
{{diagnosis}}
{{/diagnosis}}

EXAME FÍSICO
{{examDetails}}

CONDUTA
{{conduct}}

PRÓXIMOS PASSOS
{{nextSteps}}

ORIENTAÇÕES DE ALTA
{{dischargeGuidance}}

{{#notes}}
Observações: {{notes}}
{{/notes}}`,
  },

  // ============================================
  // 9. RECEITUÁRIO SIMPLES
  // ============================================
  {
    id: 'receituario',
    titulo: 'Receituário',
    descricao: 'Prescrição médica com medicamentos do plano terapêutico',
    categoria: 'prescricao',
    destinatario: 'Paciente / Farmácia',
    tempoEstimado: '1 min',
    risco: 'medio',
    camposUtilizados: ['patientName', 'appointmentDate', 'conduct', 'professionalName', 'professionalCRM'],
    camposObrigatorios: ['patientName', 'conduct'],
    checklistEtico: [
      'Verificar interações medicamentosas conhecidas',
      'Confirmar alergias do paciente',
      'Usar denominação genérica quando possível',
      'Especificar dose, via, frequência e duração',
    ],
    modelo: `RECEITUÁRIO MÉDICO

Paciente: {{patientName}}
Data: {{appointmentDate}}

PRESCRIÇÃO:

{{conduct}}

{{professionalName}}
CRM: {{professionalCRM}}
{{professionalSpecialty}}

{{localData}}`,
  },

  // ============================================
  // 10. SOLICITAÇÃO DE EXAMES
  // ============================================
  {
    id: 'solicitacao-exames',
    titulo: 'Solicitação de Exames',
    descricao: 'Pedido de exames complementares com justificativa clínica',
    categoria: 'solicitacao',
    destinatario: 'Laboratório / Serviço de imagem',
    tempoEstimado: '2 min',
    risco: 'baixo',
    camposUtilizados: ['patientName', 'appointmentDate', 'mainComplaint', 'diagnosis', 'professionalName', 'professionalCRM'],
    camposObrigatorios: ['patientName', 'requestedExams'],
    checklistEtico: [
      'Justificar clinicamente cada exame solicitado',
      'Evitar exames desnecessários (medicina baseada em evidências)',
      'Informar ao paciente sobre preparo necessário',
    ],
    modelo: `SOLICITAÇÃO DE EXAMES COMPLEMENTARES

Paciente: {{patientName}}
Data: {{appointmentDate}}

Hipótese diagnóstica: {{diagnosis}}
Queixa principal: {{mainComplaint}}

EXAMES SOLICITADOS:

{{requestedExams}}

Justificativa clínica: {{examJustification}}

{{professionalName}}
CRM: {{professionalCRM}}
{{professionalSpecialty}}

{{localData}}`,
  },

  // ============================================
  // 11. TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO (TCLE)
  // ============================================
  {
    id: 'tcle-procedimento',
    titulo: 'TCLE — Consentimento para Procedimento',
    descricao: 'Termo de consentimento livre e esclarecido para procedimentos intervencionistas, pré-preenchido com dados do atendimento',
    categoria: 'consentimento',
    destinatario: 'Paciente / Arquivo clínico',
    tempoEstimado: '5 min',
    risco: 'alto',
    camposUtilizados: [
      'patientName',
      'patientBirthDate',
      'appointmentDate',
      'professionalName',
      'professionalCRM',
      'professionalSpecialty',
      'procedureTarget',
      'procedureTechnique',
      'procedureSolutionDilution',
      'procedureVolume',
      'mainHypothesis',
      'diagnosis',
      'localData',
    ],
    camposObrigatorios: ['patientName', 'professionalName', 'professionalCRM', 'procedureTarget'],
    checklistEtico: [
      'Informar diagnóstico e motivo do procedimento ao paciente em linguagem acessível',
      'Explicar a técnica proposta de forma compreensível (não usar jargão)',
      'Descrever riscos e complicações possíveis com honestidade',
      'Apresentar alternativas terapêuticas disponíveis',
      'Garantir que o paciente pode fazer perguntas e tem tempo para reflexão',
      'Verificar que o paciente está em condições cognitivas de consentir',
      'Colher assinatura do paciente ou responsável legal no próprio TCLE',
      'Registrar em prontuário e manter cópia para o arquivo clínico',
      'Oferecer cópia do TCLE assinado para o paciente levar',
    ],
    modelo: `TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO (TCLE)
PROCEDIMENTO INTERVENCIONISTA EM CLÍNICA DE DOR

Data do TCLE: {{appointmentDate}}
Local: {{localData}}

═══════════════════════════════════════════════════════════════════

IDENTIFICAÇÃO DO PACIENTE

Nome completo: {{patientName}}
Data de nascimento: {{patientBirthDate}}

IDENTIFICAÇÃO DO PROFISSIONAL RESPONSÁVEL

Médico/Especialista: {{professionalName}}
CRM/UF: {{professionalCRM}}
Especialidade: {{professionalSpecialty}}

═══════════════════════════════════════════════════════════════════

PROCEDIMENTO PROPOSTO

1. QUE PROCEDIMENTO SERÁ REALIZADO?

Procedimento: {{procedureTarget}}
Técnica: {{procedureTechnique}}
Medicação/Solução: {{procedureSolutionDilution}}
Volume a ser administrado: {{procedureVolume}}

2. POR QUÊ ESTE PROCEDIMENTO?

Seu diagnóstico: {{mainHypothesis}}
{{#diagnosis}}
Código diagnóstico: {{diagnosis}}
{{/diagnosis}}

Você foi avaliado(a) e sua condição clínica indicou este procedimento como tratamento apropriado. Você já foi avaliado(a) por médico responsável e foram tentadas outras formas de tratamento antes dessa indicação.

═══════════════════════════════════════════════════════════════════

INFORMAÇÕES IMPORTANTES SOBRE O PROCEDIMENTO

3. COMO O PROCEDIMENTO SERÁ FEITO?

Este é um procedimento minimamente invasivo que será realizado com:
— Limpeza e desinfecção local (antissepsia)
— Anestésico local para evitar dor
— Quando indicado, sedação leve para seu conforto
— Orientação por ultrassonografia e/ou fluoroscopia (aparelhos de imagem)
— Administração de medicação na região-alvo para alívio da dor

Você estará acordado(a) durante o procedimento (exceto se sedação for utilizada) e poderá comunicar qualquer incômodo ao médico.

4. O QUE EU ESPERO DE BOAS CONSEQUÊNCIAS?

Os benefícios esperados incluem:
— Alívio parcial ou completo da dor
— Melhora na mobilidade e qualidade de vida
— Possibilidade de retomar atividades normais
— Redução ou eliminação do uso de medicações
— Diagnóstico mais preciso da origem da dor

Nem todos os pacientes têm a mesma resposta. Alguns têm alívio completo, outros parcial, e alguns podem não ter resposta.

5. QUAIS SÃO OS RISCOS E COMPLICAÇÕES?

Como todo procedimento invasivo, existem riscos. Os principais incluem:

RISCOS LEVES (mais comuns):
— Dor ou incômodo no local da punção (durante e após)
— Equimose ou roxo no local (hematoma)
— Desconforto ou dormência transitória
— Tontura ou náusea leve após o procedimento

RISCOS MODERADOS (menos comuns):
— Infecção no local (muito rara quando realizado com técnica estéril)
— Reação alérgica aos medicamentos
— Sangramento ligeiro no local
— Aumento temporário da dor após o procedimento
— Cefaleia (dor de cabeça) pós-procedimento

RISCOS GRAVES (raros):
— Injeção intravascular acidental (medicação entrando em vaso sanguíneo)
— Toxicidade por anestésico local (LAST — reação grave)
— Lesão de nervo próximo (transitória ou permanente)
— Lesão de órgão adjacente (pulmão, órgãos abdominais)
— Hemorragia importante

O médico tomará TODAS as precauções para evitar essas complicações, incluindo verificação de localização precisa, uso correto de técnica estéril e monitoramento contínuo.

6. O QUE ACONTECE SE EU NÃO FAZER O PROCEDIMENTO?

Você pode optar por:
— Continuar com medicações orais (comprimidos)
— Fazer reabilitação e fisioterapia
— Apenas acompanhamento clínico sem procedimento
— Aguardar e tentar outras opções mais tarde
— Procurar segunda opinião com outro especialista

Sem o procedimento, sua dor pode continuar afetando sua vida, mas essa é uma escolha sua.

═══════════════════════════════════════════════════════════════════

ORIENTAÇÕES PRÉ-PROCEDIMENTO

7. ANTES DO PROCEDIMENTO

— Informar o médico sobre todos os medicamentos que você toma (especialmente sangue-fino)
— Avisar se você está grávida ou amamentando
— Informar alergias a medicamentos ou alimentos
— Não comer nem beber após meia-noite da véspera (jejum pode ser necessário)
— Levar documentos de identidade
— Vir acompanhado(a) pois pode não poder dirigir no mesmo dia
— Usar roupa confortável

8. DURANTE E APÓS O PROCEDIMENTO

— O procedimento dura aproximadamente 15–30 minutos
— Você sentirá pressão e possivelmente ardência breve na injeção
— Repouso de 20–30 minutos pós-procedimento
— Observação com monitoramento de sinais vitais
— Você receberá orientações específicas para seu caso

9. CUIDADOS PÓS-PROCEDIMENTO (PRIMEIRAS 24–48 HORAS)

VOCÊ DEVE:
— Repousar (atividade leve apenas)
— Aplicar gelo no local (15 min de cada 3 horas, nos primeiros 2 dias)
— Manter o local limpo e seco
— Tomar medicações conforme orientado
— Beber bastante líquido
— Retornar ao consultório conforme agendado

VOCÊ NÃO DEVE:
— Dirigir no dia do procedimento
— Fazer exercício pesado ou esporte (por 48 horas)
— Submergir o local em água (banho de imersão)
— Aplicar calor no local (primeiras 48 horas)

PROCURE AJUDA URGENTE SE:
— Febre acima de 38°C
— Aumento de dor que não melhora com medicação
— Inflamação, vermelhidão ou pus no local
— Formigamento ou fraqueza progressiva
— Dificuldade para urinar ou evacuar
— Dormência em áreas não esperadas
— Dificuldade para respirar ou dor no peito

═══════════════════════════════════════════════════════════════════

CONSENTIMENTO DO PACIENTE

10. EU DECLARO QUE:

□ Li ou me foi lido este termo de consentimento
□ Compreendi as informações e estou satisfeito(a) com as explicações
□ Tive oportunidade de fazer perguntas e elas foram respondidas
□ Entendo que posso recusar este procedimento a qualquer momento
□ Autorizo o procedimento descrito acima
□ Entendo os riscos e benefícios
□ Recebi cópia deste termo assinado

Eu, {{patientName}}, CONSINTO DE LIVRE E ESPONTÂNEA VONTADE com a realização do procedimento {{procedureTarget}} realizado por {{professionalName}}, CRM {{professionalCRM}}.

═══════════════════════════════════════════════════════════════════

ASSINATURAS

Paciente: ____________________________________  Data: ___/___/______

Nome (por extenso, se diferente da assinatura):
_________________________________________________________________

Se o paciente é incapaz de consentir, assinado por responsável legal:

Responsável legal: ___________________________  Data: ___/___/______

Parentesco/relação: _________________________________

RG/CPF do responsável: _________________________________


Médico responsável (assinatura e carimbo):

Dr(a). {{professionalName}}
CRM: {{professionalCRM}}
Especialidade: {{professionalSpecialty}}

Assinatura: ________________________  Data: ___/___/______

Carimbo (com CRM, nome e UF):


Testemunha (quando aplicável, ex: paciente analfabeto):

Nome: _________________________________

Assinatura: _____________________________  Data: ___/___/______

═══════════════════════════════════════════════════════════════════

INFORMAÇÕES ADICIONAIS

— Este documento é OBRIGATÓRIO para fins legais e deve permanecer em seu prontuário
— Você receberá uma cópia assinada para levar para casa
— Você pode revogar este consentimento a qualquer momento, antes do procedimento
— Qualquer dúvida, entre em contato: {{professionalContact}}

Resolução Normativa CFM nº 2.381/2024
Termo elaborado conforme diretrizes de consentimento informado da medicina brasileira.`,
  },
];

/**
 * Tipos de especialistas para encaminhamento
 * Usado em UI dropdown do template "encaminhamento"
 */
export const specialistTypes: SpecialistType[] = [
  { id: 'fisioterapia', label: 'Fisioterapia' },
  { id: 'reumatologia', label: 'Reumatologia' },
  { id: 'ortopedia', label: 'Ortopedia' },
  { id: 'psicologia', label: 'Psicologia' },
  { id: 'psiquiatria', label: 'Psiquiatria' },
  { id: 'neurologia', label: 'Neurologia' },
  { id: 'neurocirurgia', label: 'Neurocirurgia' },
  { id: 'clinica-dor', label: 'Clínica de Dor (outro profissional)' },
  { id: 'medicina-trabalho', label: 'Medicina do Trabalho' },
  { id: 'outro', label: 'Outro' },
] as const;

/**
 * Mapeamento de categorias para labels
 */
export const documentCategoryLabels = {
  atestado: 'Atestados',
  relatorio: 'Relatórios',
  encaminhamento: 'Encaminhamentos',
  resumo: 'Resumos',
  prescricao: 'Prescrições',
  solicitacao: 'Solicitações',
  consentimento: 'Consentimento',
} as const;

/**
 * Mapeamento de risco para cores/estilos (CSS)
 */
export const riskLevelLabels = {
  baixo: 'Baixo risco',
  medio: 'Risco médio',
  alto: 'Alto risco (exige atenção)',
} as const;

/**
 * Helper para obter template por ID
 */
export function getDocumentTemplate(
  id: string
): DocumentTemplate | undefined {
  return documentTemplatesData.find((t) => t.id === id);
}

/**
 * Helper para listar templates por categoria
 */
export function getDocumentsByCategory(
  categoria: DocumentTemplate['categoria']
): DocumentTemplate[] {
  return documentTemplatesData.filter((t) => t.categoria === categoria);
}
