import { describe, it, expect } from 'vitest';
import { buildAttendanceText } from '../utils/textBuilder';
import { defaultForm, defaultTemplates, type AttendanceForm, type Templates } from '../types';

describe('buildAttendanceText', () => {
  // Helper function to create a form with overrides
  const createForm = (overrides: Partial<AttendanceForm> = {}): AttendanceForm => ({
    ...defaultForm,
    ...overrides,
  });

  // Helper function to create templates with overrides
  const createTemplates = (overrides: Partial<Templates> = {}): Templates => ({
    ...defaultTemplates,
    ...overrides,
  });

  // ============================================================================
  // BASIC STRUCTURE TESTS
  // ============================================================================

  it('Formulário vazio gera texto mínimo com cabeçalho e carimbo', () => {
    const form = createForm();
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('ATENDIMENTO — CLÍNICA DA DOR');
    expect(text).toContain(templates.stamp);
    expect(text).toContain('---');
  });

  it('Cabeçalho inclui data do atendimento', () => {
    const form = createForm({ appointmentDate: '2026-03-25' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('25/03/2026');
  });

  it('Cabeçalho inclui horário da visita quando preenchido', () => {
    const form = createForm({ visitTime: '14:30' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('14:30');
  });

  it('Seção DADOS DO PACIENTE sempre aparece', () => {
    const form = createForm();
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('DADOS DO PACIENTE');
  });

  // ============================================================================
  // PATIENT DATA SECTION
  // ============================================================================

  it('Nome do paciente aparece na seção DADOS DO PACIENTE', () => {
    const form = createForm({ patientName: 'João Silva' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Paciente: João Silva');
  });

  it('Data de nascimento aparece formatada como DD/MM/YYYY', () => {
    const form = createForm({ patientBirthDate: '1985-06-15' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Nascimento: 15/06/1985');
  });

  it('Contato do paciente aparece quando preenchido', () => {
    const form = createForm({ patientContact: '(11) 98765-4321' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Contato: (11) 98765-4321');
  });

  it('Tipo de visita aparece quando preenchido', () => {
    const form = createForm({ visitType: 'Retorno' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Tipo: Retorno');
  });

  it('Nome do profissional aparece quando preenchido', () => {
    const form = createForm({ professionalName: 'Dr. Pedro Nunes' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Profissional: Dr. Pedro Nunes');
  });

  // ============================================================================
  // CHIEF COMPLAINT SECTION
  // ============================================================================

  it('Seção QUEIXA PRINCIPAL não aparece se vazia', () => {
    const form = createForm({ chiefComplaint: '' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('QUEIXA PRINCIPAL');
  });

  it('Seção QUEIXA PRINCIPAL aparece quando preenchida', () => {
    const form = createForm({ chiefComplaint: 'Dor em coluna lombar' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('QUEIXA PRINCIPAL');
    expect(text).toContain('Dor em coluna lombar');
  });

  it('Queixa principal recebe ponto final se não houver', () => {
    const form = createForm({ chiefComplaint: 'Cefaleia tensional' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Cefaleia tensional.');
  });

  // ============================================================================
  // PAIN ASSESSMENT SECTION
  // ============================================================================

  it('Seção AVALIAÇÃO DE DOR não aparece se vazia', () => {
    const form = createForm({
      painScore: '',
      pegPainAverage: '',
      pegEnjoyment: '',
      pegGeneralActivity: '',
      painDuration: '',
      painTemporalClassification: '',
      painPrimaryLocation: '',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('AVALIAÇÃO DE DOR');
  });

  it('NRS (pain score) aparece na seção AVALIAÇÃO DE DOR', () => {
    const form = createForm({ painScore: '8' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('AVALIAÇÃO DE DOR');
    expect(text).toContain('NRS: 8/10');
  });

  it('PEG score completo aparece com todos os componentes', () => {
    const form = createForm({
      pegPainAverage: '7',
      pegEnjoyment: '3',
      pegGeneralActivity: '4',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('PEG: Dor média 7/10 | Prazer 3/10 | Atividade 4/10');
  });

  it('PEG score parcial aparece com componentes preenchidos', () => {
    const form = createForm({
      pegPainAverage: '6',
      pegEnjoyment: '',
      pegGeneralActivity: '5',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Dor média 6/10');
    expect(text).toContain('Atividade 5/10');
    expect(text).not.toContain('Prazer');
  });

  it('Duração da dor aparece quando preenchida', () => {
    const form = createForm({ painDuration: '6 meses' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Duração: 6 meses');
  });

  it('Classificação temporal da dor aparece quando preenchida', () => {
    const form = createForm({ painTemporalClassification: 'Contínua, com picos noturnos' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Classificação temporal: Contínua, com picos noturnos');
  });

  it('Localização principal da dor aparece quando preenchida', () => {
    const form = createForm({ painPrimaryLocation: 'Região sacroilíaca esquerda' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Localização principal: Região sacroilíaca esquerda');
  });

  // ============================================================================
  // INSTRUMENT SCORES SECTION
  // ============================================================================

  it('Seção INSTRUMENTOS APLICADOS não aparece se vazia', () => {
    const form = createForm({ instrumentScores: {} });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('INSTRUMENTOS APLICADOS');
  });

  it('Seção INSTRUMENTOS APLICADOS aparece quando preenchida', () => {
    const form = createForm({
      instrumentScores: {
        dn4: { score: 5, max: 10, label: 'DN4' },
      },
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('INSTRUMENTOS APLICADOS');
    expect(text).toContain('DN4: 5/10');
  });

  it('Múltiplos instrumentos aparecem separados por ponto-e-vírgula', () => {
    const form = createForm({
      instrumentScores: {
        dn4: { score: 5, max: 10, label: 'DN4' },
        phq9: { score: 12, max: 27, label: 'PHQ-9' },
        pcs: { score: 28, max: 52, label: 'PCS' },
      },
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('DN4: 5/10');
    expect(text).toContain('PHQ-9: 12/27');
    expect(text).toContain('PCS: 28/52');
  });

  // ============================================================================
  // CLINICAL HISTORY SECTION
  // ============================================================================

  it('Seção HISTÓRIA CLÍNICA não aparece se vazia', () => {
    const form = createForm({
      painTriggerRelief: '',
      painCharacter: '',
      painRadiation: '',
      painPattern: '',
      painOnset: '',
      currentHistory: '',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('HISTÓRIA CLÍNICA');
  });

  it('Caráter da dor aparece quando preenchido', () => {
    const form = createForm({ painCharacter: 'Queimação e formigamento' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('HISTÓRIA CLÍNICA');
    expect(text).toContain('Caráter da dor: Queimação e formigamento');
  });

  it('Irradiação da dor aparece quando preenchida', () => {
    const form = createForm({ painRadiation: 'Para membro inferior esquerdo' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Irradiação: Para membro inferior esquerdo');
  });

  it('Padrão temporal da dor aparece quando preenchido', () => {
    const form = createForm({ painPattern: 'Progressivo' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Padrão temporal: Progressivo');
  });

  it('Início do quadro aparece quando preenchido', () => {
    const form = createForm({ painOnset: 'Há 3 semanas' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Início do quadro: Há 3 semanas');
  });

  it('Fatores de piora/alívio aparecem quando preenchidos', () => {
    const form = createForm({ painTriggerRelief: 'Piora ao esforço, melhora ao repouso' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Fatores de piora / alívio: Piora ao esforço, melhora ao repouso');
  });

  it('Histórico atual aparece quando preenchido', () => {
    const form = createForm({ currentHistory: 'Paciente relata que os sintomas pioraram após queda' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Paciente relata que os sintomas pioraram após queda');
  });

  // ============================================================================
  // SYNTHESIS SECTION
  // ============================================================================

  it('Seção SÍNTESE DO CASO não aparece se vazia', () => {
    const form = createForm({
      mainHypothesis: '',
      syndromeOrTargetRegion: '',
      initialClinicalPath: '',
      functionalGoal: '',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('SÍNTESE DO CASO');
  });

  it('Hipótese principal aparece quando preenchida', () => {
    const form = createForm({ mainHypothesis: 'Radiculopatia lombar' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('SÍNTESE DO CASO');
    expect(text).toContain('Hipótese principal: Radiculopatia lombar');
  });

  it('Síndrome ou região-alvo aparecem quando preenchidos', () => {
    const form = createForm({ syndromeOrTargetRegion: 'Síndrome L5-S1' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Síndrome ou região-alvo: Síndrome L5-S1');
  });

  it('Caminho clínico inicial aparece quando preenchido', () => {
    const form = createForm({ initialClinicalPath: 'Conservador primeiro, se sem melhora considerar bloqueio' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Caminho clínico inicial: Conservador primeiro, se sem melhora considerar bloqueio');
  });

  it('Meta funcional aparece quando preenchida', () => {
    const form = createForm({ functionalGoal: 'Retornar ao trabalho e atividades físicas' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Meta funcional: Retornar ao trabalho e atividades físicas');
  });

  // ============================================================================
  // PHYSICAL EXAM SECTION
  // ============================================================================

  it('Seção EXAME FÍSICO não aparece se vazia', () => {
    const form = createForm({
      examMode: 'normal',
      examDetails: '',
    });
    const templates = createTemplates({ normalExam: '' });
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('EXAME FÍSICO');
  });

  it('Seção EXAME FÍSICO (Normal) aparece com template padrão', () => {
    const form = createForm({ examMode: 'normal' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('EXAME FÍSICO (Normal)');
  });

  it('Seção EXAME FÍSICO (Alterado) aparece quando modo alterado', () => {
    const form = createForm({ examMode: 'alterado' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('EXAME FÍSICO (Alterado)');
  });

  it('Detalhes do exame aparecem quando preenchidos', () => {
    const form = createForm({
      examMode: 'normal',
      examDetails: 'Sem alterações na amplitude de movimento',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Sem alterações na amplitude de movimento');
  });

  it('Região de exame substitui template base quando examRegion está preenchido', () => {
    const form = createForm({
      examMode: 'normal',
      examRegion: 'Coluna lombar',
      examDetails: 'Coluna lombar: espinha dorsal alinhada, sem deformidades',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Coluna lombar: espinha dorsal alinhada, sem deformidades');
    // When examRegion is set, examDetails should appear without duplicating the full template
    const examCount = (text.match(/afebril, eupneico/g) || []).length;
    expect(examCount).toBeLessThanOrEqual(1);
  });

  // ============================================================================
  // SAFETY SECTION
  // ============================================================================

  it('Seção SEGURANÇA CLÍNICA não aparece se nenhum alerta preenchido', () => {
    const form = createForm({
      redFlags: '',
      allergies: '',
      anticoagulantStatus: '',
      relevantComorbidity: '',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('SEGURANÇA CLÍNICA');
  });

  it('Seção SEGURANÇA CLÍNICA aparece quando instabilidade clínica presente', () => {
    const form = createForm({ clinicalInstabilityStatus: 'Presente' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('SEGURANÇA CLÍNICA');
    expect(text).toContain('Instabilidade clínica: Presente');
  });

  it('Alergias aparecem na seção SEGURANÇA CLÍNICA', () => {
    const form = createForm({ allergies: 'Alergia a dipirona' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Alergias: Alergia a dipirona');
  });

  it('Status anticoagulante aparece quando não "Ausente" ou "Não"', () => {
    const form = createForm({ anticoagulantStatus: 'Anticoagulante em uso (varfarina)' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Anticoagulante: Anticoagulante em uso (varfarina)');
  });

  it('Status anticoagulante não aparece quando "Ausente"', () => {
    const form = createForm({ anticoagulantStatus: 'Ausente' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('Anticoagulante:');
  });

  it('Status anticoagulante não aparece quando "Não"', () => {
    const form = createForm({ anticoagulantStatus: 'Não' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('Anticoagulante:');
  });

  it('Comorbidade relevante aparece quando preenchida', () => {
    const form = createForm({ relevantComorbidity: 'Diabetes tipo 2 descompensado' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Comorbidade relevante: Diabetes tipo 2 descompensado');
  });

  it('Contexto de risco aparece quando preenchido', () => {
    const form = createForm({ riskContext: 'Paciente em situação de rua, pouca adesão' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Contexto de risco: Paciente em situação de rua, pouca adesão');
  });

  it('Déficit basal aparece quando preenchido', () => {
    const form = createForm({ baselineDeficit: 'Déficit motor discreto em MID' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Déficit basal: Déficit motor discreto em MID');
  });

  it('Múltiplos status clínicos aparecem separados por ponto-e-vírgula', () => {
    const form = createForm({
      allergies: 'Penicilina',
      clinicalInstabilityStatus: 'Presente',
      unexplainedWeightLossStatus: 'Suspeita',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Alergias: Penicilina');
    expect(text).toContain('Instabilidade clínica: Presente');
    expect(text).toContain('Perda ponderal inexplicada: Suspeita');
  });

  // ============================================================================
  // PLAN SECTION
  // ============================================================================

  it('Seção PLANO TERAPÊUTICO não aparece se vazia', () => {
    const form = createForm({
      careBranch: '',
      conduct: '',
      nextSteps: '',
    });
    const templates = createTemplates({ defaultConduct: '' });
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('PLANO TERAPÊUTICO');
  });

  it('Seção PLANO TERAPÊUTICO aparece quando careBranch preenchido', () => {
    const form = createForm({ careBranch: 'Conservador' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('PLANO TERAPÊUTICO');
    expect(text).toContain('Ramo: Conservador');
  });

  it('Ramo Procedimental aparece quando selecionado', () => {
    const form = createForm({ careBranch: 'Procedimental' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Ramo: Procedimental');
  });

  it('Conduta padrão é usada quando conduct vazio', () => {
    const form = createForm({ conduct: '' });
    const templates = createTemplates({ defaultConduct: 'Acompanhamento mensal' });
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Conduta: Acompanhamento mensal');
  });

  it('Conduta customizada substitui default quando preenchida', () => {
    const form = createForm({ conduct: 'Repouso e analgesia' });
    const templates = createTemplates({ defaultConduct: 'Acompanhamento mensal' });
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Conduta: Repouso e analgesia');
  });

  it('Próximos passos aparecem quando preenchidos', () => {
    const form = createForm({ nextSteps: 'Retorno em 2 semanas, reavaliar resposta ao tratamento' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Próximos passos: Retorno em 2 semanas, reavaliar resposta ao tratamento');
  });

  // ============================================================================
  // PROCEDURE SECTION
  // ============================================================================

  it('Seção DETALHES DO PROCEDIMENTO não aparece se careBranch não é Procedimental', () => {
    const form = createForm({
      careBranch: 'Conservador',
      procedureTarget: 'Articulação sacroilíaca',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('DETALHES DO PROCEDIMENTO');
  });

  it('Seção DETALHES DO PROCEDIMENTO aparece quando Procedimental', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureTarget: 'Articulação sacroilíaca',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('DETALHES DO PROCEDIMENTO');
  });

  it('Alvo do procedimento aparece quando preenchido', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureTarget: 'Articulação facetária L4-L5 direita',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Alvo do procedimento: Articulação facetária L4-L5 direita');
  });

  it('Lateralidade aparece quando preenchida em procedimento', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureSide: 'Bilateral',
      procedureTarget: 'Gânglio estrelado',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Lateralidade: Bilateral');
  });

  it('Técnica do procedimento aparece quando preenchida', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureTechnique: 'Bloqueio com agulha 25G, visão fluoroscópica',
      procedureTarget: 'Raiz L5',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Técnica selecionada: Bloqueio com agulha 25G, visão fluoroscópica');
  });

  it('Solução e diluição aparecem quando preenchidas', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureSolutionDilution: 'Lidocaína 2% + betametasona 4mg',
      procedureTarget: 'Nó estrelado',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Solução / diluição: Lidocaína 2% + betametasona 4mg');
  });

  it('Volume aparece quando preenchido', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureVolume: '10 mL',
      procedureTarget: 'Espaço epidural',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Volume: 10 mL');
  });

  it('Resposta imediata aparece quando preenchida', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureImmediateResponse: 'Alívio completo da dor em membro inferior',
      procedureTarget: 'Raiz S1',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Resposta imediata: Alívio completo da dor em membro inferior');
  });

  it('Intercorrências aparecem quando preenchidas', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureIntercurrences: 'Pequeno sangramento local controlado',
      procedureTarget: 'Epidural',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Intercorrências: Pequeno sangramento local controlado');
  });

  it('Status do checklist de procedimento aparece quando preenchido', () => {
    const form = createForm({
      careBranch: 'Procedimental',
      procedureChecklistStatus: 'Completo',
      procedureTarget: 'Gânglio estrelado',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Checklist: Completo');
  });

  // ============================================================================
  // CLOSING SECTION
  // ============================================================================

  it('Seção ALTA E ORIENTAÇÕES não aparece se vazia', () => {
    const form = createForm({
      finalStatus: '',
      dischargeGuidance: '',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('ALTA E ORIENTAÇÕES');
  });

  it('Status final aparece na seção ALTA E ORIENTAÇÕES', () => {
    const form = createForm({ finalStatus: 'Paciente liberado' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('ALTA E ORIENTAÇÕES');
    expect(text).toContain('Status final: Paciente liberado');
  });

  it('Orientações de alta aparecem quando preenchidas', () => {
    const form = createForm({ dischargeGuidance: 'Repouso por 48h, gelo local, manter analgesia' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Orientações: Repouso por 48h, gelo local, manter analgesia');
  });

  // ============================================================================
  // FOLLOW-UP / TIMELINE SECTION
  // ============================================================================

  it('Seção ACOMPANHAMENTO não aparece se vazia', () => {
    const form = createForm({
      evolutionSummary: '',
      previousVisitDate: '',
      visitSequence: '',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('ACOMPANHAMENTO');
  });

  it('Resumo de evolução aparece quando preenchido', () => {
    const form = createForm({ evolutionSummary: 'Melhora significativa após bloqueio' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('ACOMPANHAMENTO');
    expect(text).toContain('Resumo de evolução: Melhora significativa após bloqueio');
  });

  it('Última visita formatada aparece quando preenchida', () => {
    const form = createForm({ previousVisitDate: '2026-03-10' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Última visita: 10/03/2026');
  });

  it('Sequência no acompanhamento aparece quando preenchida', () => {
    const form = createForm({ visitSequence: '3ª visita' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Sequência no acompanhamento: 3ª visita');
  });

  it('Comparação com visita anterior aparece quando preenchida', () => {
    const form = createForm({ previousVisitComparison: 'Paciente relata melhora importante' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Comparação com visita anterior: Paciente relata melhora importante');
  });

  it('Resposta ao plano anterior aparece quando preenchida', () => {
    const form = createForm({ priorPlanResponse: 'Boa resposta ao tratamento' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('Resposta ao plano anterior: Boa resposta ao tratamento');
  });

  // ============================================================================
  // NOTES AND OBSERVATIONS SECTION
  // ============================================================================

  it('Seção OBSERVAÇÕES não aparece se vazia', () => {
    const form = createForm({ notes: '' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('OBSERVAÇÕES');
  });

  it('Seção OBSERVAÇÕES aparece quando preenchida', () => {
    const form = createForm({ notes: 'Paciente muito ansioso, educação em saúde realizada' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('OBSERVAÇÕES');
    expect(text).toContain('Paciente muito ansioso, educação em saúde realizada');
  });

  // ============================================================================
  // VISIT MINIMUM RECORD STATUS
  // ============================================================================

  it('Seção STATUS DE REGISTRO não aparece se vazia', () => {
    const form = createForm({ visitMinimumRecordStatus: '' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).not.toContain('STATUS DE REGISTRO');
  });

  it('Seção STATUS DE REGISTRO aparece quando preenchida', () => {
    const form = createForm({ visitMinimumRecordStatus: 'Completo' });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    expect(text).toContain('STATUS DE REGISTRO');
    expect(text).toContain('Registro mínimo da visita: Completo');
  });

  // ============================================================================
  // INTEGRATION TESTS
  // ============================================================================

  it('Atendimento completo inclui todas as seções em ordem correta', () => {
    const form = createForm({
      patientName: 'Maria Santos',
      patientBirthDate: '1990-05-20',
      patientContact: '(21) 99999-8888',
      appointmentDate: '2026-03-25',
      visitTime: '10:30',
      visitType: 'Retorno',
      professionalName: 'Dr. Carlos Mendes',
      chiefComplaint: 'Dor em coluna lombar irradiada para perna esquerda',
      painScore: '7',
      pegPainAverage: '6',
      pegEnjoyment: '4',
      pegGeneralActivity: '5',
      painDuration: '2 meses',
      painTemporalClassification: 'Intermitente, com picos noturnos',
      painPrimaryLocation: 'Coluna lombar, articulação sacroilíaca esquerda',
      painCharacter: 'Dor em queimação e formigamento',
      painRadiation: 'Para coxa e perna esquerda',
      painPattern: 'Progressivo',
      painOnset: 'Há 2 meses após queda',
      painTriggerRelief: 'Piora ao movimento repetitivo, melhora ao repouso',
      currentHistory: 'Sem outros eventos significativos',
      mainHypothesis: 'Radiculopatia L5-S1 esquerda',
      syndromeOrTargetRegion: 'Síndrome de compressão radicular',
      initialClinicalPath: 'Iniciar com bloqueio de raiz nervosa',
      functionalGoal: 'Retornar ao trabalho em ambiente de escritório',
      examMode: 'alterado',
      examDetails: 'Déficit leve em dorsiflexão do pé esquerdo, sensibilidade diminuída em L5',
      redFlags: '',
      allergies: 'Alergia a penicilina',
      careBranch: 'Procedimental',
      procedureTarget: 'Raiz nervosa L5',
      procedureSide: 'Esquerda',
      procedureTechnique: 'Bloqueio com abordagem posterior, sob fluoroscopia',
      procedureSolutionDilution: 'Lidocaína 2% + betametasona 4mg',
      procedureVolume: '8 mL',
      procedureImmediateResponse: 'Alívio significativo da dor irradiada',
      finalStatus: 'Paciente liberado para retorno ao trabalho',
      dischargeGuidance: 'Repouso relativo, fisioterapia, retorno em 2 semanas',
      visitMinimumRecordStatus: 'Completo',
      instrumentScores: {
        dn4: { score: 6, max: 10, label: 'DN4' },
      },
      notes: 'Boa evolução pós-procedimento, educação em saúde realizada',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    // Verify major sections exist in correct order
    const headerIndex = text.indexOf('ATENDIMENTO — CLÍNICA DA DOR') as number;
    const patientIndex = text.indexOf('DADOS DO PACIENTE') as number;
    const chiefIndex = text.indexOf('QUEIXA PRINCIPAL') as number;
    const painIndex = text.indexOf('AVALIAÇÃO DE DOR') as number;
    const instrumentIndex = text.indexOf('INSTRUMENTOS APLICADOS') as number;
    const historyIndex = text.indexOf('HISTÓRIA CLÍNICA') as number;
    const synthesisIndex = text.indexOf('SÍNTESE DO CASO') as number;
    const examIndex = text.indexOf('EXAME FÍSICO') as number;
    const safetyIndex = text.indexOf('SEGURANÇA CLÍNICA') as number;
    const planIndex = text.indexOf('PLANO TERAPÊUTICO') as number;
    const procedureIndex = text.indexOf('DETALHES DO PROCEDIMENTO') as number;
    const closingIndex = text.indexOf('ALTA E ORIENTAÇÕES') as number;
    const notesIndex = text.indexOf('OBSERVAÇÕES') as number;
    const statusIndex = text.indexOf('STATUS DE REGISTRO') as number;

    expect(headerIndex).toBeLessThan(patientIndex);
    expect(patientIndex).toBeLessThan(chiefIndex);
    expect(chiefIndex).toBeLessThan(painIndex);
    expect(painIndex).toBeLessThan(instrumentIndex);
    expect(instrumentIndex).toBeLessThan(historyIndex);
    expect(historyIndex).toBeLessThan(synthesisIndex);
    expect(synthesisIndex).toBeLessThan(examIndex);
    expect(examIndex).toBeLessThan(safetyIndex);
    expect(safetyIndex).toBeLessThan(planIndex);
    expect(planIndex).toBeLessThan(procedureIndex);
    expect(procedureIndex).toBeLessThan(closingIndex);
    expect(closingIndex).toBeLessThan(notesIndex);
    expect(notesIndex).toBeLessThan(statusIndex);

    // Verify specific content
    expect(text).toContain('Maria Santos');
    expect(text).toContain('7/10');
    expect(text).toContain('DN4: 6/10');
    expect(text).toContain('Radiculopatia L5-S1 esquerda');
  });

  it('Formatação de pontos finais é consistente', () => {
    const form = createForm({
      chiefComplaint: 'Cefaleia matinal',
      painCharacter: 'Pressão frontal',
      mainHypothesis: 'Cefaleia tensional',
    });
    const templates = createTemplates();
    const text = buildAttendanceText(form, templates);

    // Check that sentences end with periods
    expect(text).toContain('Cefaleia matinal.');
    expect(text).toContain('Pressão frontal.');
    expect(text).toContain('Cefaleia tensional.');
  });
});
