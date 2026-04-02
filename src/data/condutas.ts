// ── Clinical Pathways (Condutas Clínicas) ──────────────────
// Structured diagnosis-driven pathways for pain clinic consultations.
// Each pathway maps a diagnosis to: red flags, exams, pharmacotherapy,
// procedures, referrals, and follow-up criteria.

export interface RedFlagItem {
  descricao: string;
  acao: string;
  urgencia: 'emergencia' | 'urgente' | 'eletivo';
}

export interface ExamItem {
  manobra: string;
  interpretacao: string;
}

export interface ExamRequest {
  exame: string;
  indicacao: string;
  prioridade: 'sempre' | 'condicional' | 'opcional';
}

export interface FarmacoLine {
  doseId: string;
  nome: string;
  posologia: string;
  nota?: string;
}

export interface ProcedureOption {
  bloqueioId: string;
  nome: string;
  indicacao: string;
  timing: string;
}

export interface ReferralItem {
  especialidade: string;
  indicacao: string;
  urgencia: 'emergencia' | 'urgente' | 'eletivo';
}

export interface ClinicalPathway {
  id: string;
  diagnostico: string;
  cid10: string[];
  mecanismo: 'nociceptivo' | 'neuropatico' | 'nociplastico' | 'misto';

  redFlags: RedFlagItem[];
  exameFisico: ExamItem[];
  instrumentos: string[];

  examesComplementares: ExamRequest[];

  farmacologia: {
    primeiraLinha: FarmacoLine[];
    segundaLinha: FarmacoLine[];
    terceiraLinha: FarmacoLine[];
  };

  procedimentos: ProcedureOption[];
  encaminhamentos: ReferralItem[];
  evitar: string[];
  naoFarmacologico: string[];

  followUp: {
    intervaloSugerido: string;
    criterioSucesso: string;
    criterioFalha: string;
    criterioEncaminhamento: string;
  };

  protocolosRelacionados: string[];
  bloqueiosRelacionados: string[];
  dosesRelacionadas: string[];
}

// ── Pathways ──────────────────────────────────────────────

export const condutasData: ClinicalPathway[] = [
  // ─── 1. RADICULOPATIA LOMBAR ────────────────────────────
  {
    id: 'radiculopatia-lombar',
    diagnostico: 'Radiculopatia lombar / Ciatalgia',
    cid10: ['M54.3', 'M54.4'],
    mecanismo: 'neuropatico',

    redFlags: [
      { descricao: 'Déficit neurológico motor progressivo (pé caído, perda de força)', acao: 'Encaminhar neurocirurgia URGENTE', urgencia: 'urgente' },
      { descricao: 'Síndrome da cauda equina (retenção urinária + anestesia em sela + fraqueza bilateral)', acao: 'EMERGÊNCIA neurocirúrgica', urgencia: 'emergencia' },
      { descricao: 'Febre + dor lombar + rigidez → suspeita de discite/osteomielite', acao: 'Hemograma, VHS, PCR, RM urgente', urgencia: 'urgente' },
      { descricao: 'Dor noturna intensa + perda ponderal → suspeita neoplásica', acao: 'RM + screening oncológico', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Lasègue (elevação perna reta)', interpretacao: 'Positivo < 60°: sugere compressão radicular L4-S1' },
      { manobra: 'Lasègue cruzado', interpretacao: 'Alta especificidade para hérnia extruída' },
      { manobra: 'Dermátomos L4, L5, S1', interpretacao: 'Hipoestesia no dermátomo acometido confirma nível' },
      { manobra: 'Força dorsiflexão do pé (L4-L5)', interpretacao: 'Grau < 4 = déficit motor significativo' },
      { manobra: 'Reflexo aquileu (S1)', interpretacao: 'Hiporreflexia/arreflexia unilateral sugere S1' },
      { manobra: 'Reflexo patelar (L4)', interpretacao: 'Hiporreflexia sugere L4' },
    ],

    instrumentos: ['dn4', 'peg', 'phq9'],

    examesComplementares: [
      { exame: 'RM coluna lombossacra', indicacao: 'Se > 6 semanas sem melhora ou déficit neurológico', prioridade: 'condicional' },
      { exame: 'ENMG de MMII', indicacao: 'Dúvida diagnóstica entre radiculopatia e neuropatia periférica', prioridade: 'condicional' },
      { exame: 'Raio-X coluna lombar AP + perfil', indicacao: 'Triagem inicial se trauma ou > 50 anos', prioridade: 'opcional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 150-300mg/dia', nota: 'Preferir se dor neuropática confirmada por DN4 ≥ 4' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia por 7 dias, depois 60mg/dia', nota: 'Preferir se comorbidade com ansiedade/depressão' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite, titular até 75mg', nota: 'Preferir se insônia associada' },
      ],
      segundaLinha: [
        { doseId: 'gabapentina-100', nome: 'Gabapentina', posologia: '300mg à noite, titular até 1800-3600mg/dia dividido 8/8h', nota: 'Alternativa se intolerância à pregabalina' },
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '500-1000mg 6/6h SN, máx 4g/dia', nota: 'Adjuvante analgésico' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h SN se NRS > 7', nota: 'Curto prazo, risco de dependência' },
      ],
      terceiraLinha: [
        { doseId: 'dexametasona-4', nome: 'Dexametasona', posologia: '4-8mg/dia VO por 5-7 dias', nota: 'Fase aguda com déficit motor, curto ciclo' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'epidural-transforaminal', nome: 'Bloqueio epidural transforaminal', indicacao: 'Dor radicular refratária a tratamento conservador', timing: 'Após 6-8 semanas de tratamento conservador sem resposta' },
      { bloqueioId: 'epidural-interlaminar', nome: 'Bloqueio epidural interlaminar', indicacao: 'Alternativa ao transforaminal se múltiplos níveis', timing: 'Após falha conservadora' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Todos os casos — exercício supervisionado + terapia manual', urgencia: 'eletivo' },
      { especialidade: 'Neurocirurgia', indicacao: 'Déficit motor progressivo ou síndrome da cauda equina', urgencia: 'urgente' },
      { especialidade: 'Psicologia (TCC para dor)', indicacao: 'PCS ≥ 30 ou PHQ-9 ≥ 10 ou catastrofização', urgencia: 'eletivo' },
    ],

    evitar: [
      'Repouso absoluto prolongado (> 2-3 dias)',
      'Opioides fortes como 1ª linha',
      'RM antes de 6 semanas sem red flags',
      'AINE por período prolongado sem proteção gástrica',
    ],

    naoFarmacologico: [
      'Exercício aeróbico progressivo (caminhada, natação)',
      'Fisioterapia com terapia manual + exercícios de estabilização',
      'Educação sobre dor (neurofisiologia da dor)',
      'Manter atividades diárias dentro do tolerável',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'NRS < 4 + melhora funcional (PEG) + retorno às atividades',
      criterioFalha: 'Sem melhora em 6-8 semanas → considerar procedimento intervencionista',
      criterioEncaminhamento: 'Déficit motor progressivo → neurocirurgia urgente',
    },

    protocolosRelacionados: ['radiculopatia', 'lombalgia-cronica'],
    bloqueiosRelacionados: ['epidural-transforaminal', 'epidural-interlaminar'],
    dosesRelacionadas: ['pregabalina-75', 'duloxetina-30', 'amitriptilina-10', 'gabapentina-100', 'tramadol-50'],
  },

  // ─── 2. LOMBALGIA CRÔNICA INESPECÍFICA ──────────────────
  {
    id: 'lombalgia-cronica',
    diagnostico: 'Lombalgia crônica inespecífica',
    cid10: ['M54.5'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Déficit neurológico novo (fraqueza, parestesia, disfunção esfincteriana)', acao: 'RM urgente + avaliação neurocirúrgica', urgencia: 'urgente' },
      { descricao: 'Febre + dor lombar', acao: 'Descartar infecção (hemograma, VHS, PCR)', urgencia: 'urgente' },
      { descricao: 'Perda ponderal inexplicada + dor noturna', acao: 'Screening oncológico', urgencia: 'urgente' },
      { descricao: 'Trauma significativo recente', acao: 'Imagem para descartar fratura', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Palpação paravertebral', interpretacao: 'Dor localizada sugere componente miofascial/facetário' },
      { manobra: 'Flexão/extensão lombar', interpretacao: 'Dor à extensão sugere facetário; dor à flexão sugere discogênico' },
      { manobra: 'Lasègue bilateral', interpretacao: 'Negativo bilateral afasta radiculopatia' },
      { manobra: 'Schober', interpretacao: 'Redução < 5cm sugere rigidez lombar significativa' },
      { manobra: 'Teste de Patrick/FABER', interpretacao: 'Positivo sugere sacroilíaca ou quadril' },
    ],

    instrumentos: ['peg', 'phq9', 'pcs-bp'],

    examesComplementares: [
      { exame: 'Raio-X coluna lombar AP + perfil', indicacao: 'Se > 50 anos ou sem resposta em 6 semanas', prioridade: 'condicional' },
      { exame: 'RM coluna lombossacra', indicacao: 'Somente se red flags ou falha terapêutica após 6 semanas', prioridade: 'condicional' },
      { exame: 'Exames laboratoriais (VHS, PCR, HMG)', indicacao: 'Suspeita de causa sistêmica', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '500-1000mg 6/6h SN, máx 4g/dia', nota: 'Analgésico de primeira escolha' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h por até 7-10 dias', nota: 'Curto prazo, com proteção gástrica se necessário' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia × 7d, depois 60mg/dia', nota: 'Se componente central/nociplástico ou depressão associada' },
      ],
      segundaLinha: [
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite', nota: 'Se insônia ou componente neuropático leve' },
        { doseId: 'ciclobenzaprina-5', nome: 'Ciclobenzaprina', posologia: '5-10mg à noite por até 2-3 semanas', nota: 'Relaxante muscular, curto prazo somente' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h SN se NRS > 7', nota: 'Resgate, curto prazo' },
      ],
      terceiraLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h se componente neuropático confirmado', nota: 'Somente se DN4 ≥ 4' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'faceta-lombar', nome: 'Bloqueio facetário lombar', indicacao: 'Dor predominantemente axial com extensão dolorosa', timing: 'Após 8-12 semanas de tratamento conservador' },
      { bloqueioId: 'trigger-point', nome: 'Agulhamento de trigger points', indicacao: 'Pontos-gatilho miofasciais identificados', timing: 'Pode ser realizado precocemente' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'TODOS os casos — pilar do tratamento', urgencia: 'eletivo' },
      { especialidade: 'Psicologia (TCC para dor)', indicacao: 'PCS ≥ 30 ou PHQ-9 ≥ 10 ou catastrofização', urgencia: 'eletivo' },
      { especialidade: 'Educação física / Pilates', indicacao: 'Manutenção após fase aguda', urgencia: 'eletivo' },
    ],

    evitar: [
      'Repouso absoluto',
      'Opioides fortes como 1ª linha na dor crônica',
      'RM precoce sem red flags (< 6 semanas)',
      'Ciclobenzaprina por mais de 3 semanas',
      'AINE contínuo por > 2 semanas sem reavaliação',
    ],

    naoFarmacologico: [
      'Exercício aeróbico progressivo (≥ 150min/semana)',
      'Exercícios de estabilização core/lombar',
      'Educação em neurofisiologia da dor',
      'Higiene do sono',
      'TCC para dor se risco psicossocial moderado-alto',
    ],

    followUp: {
      intervaloSugerido: '4-8 semanas',
      criterioSucesso: 'NRS < 4 + retorno funcional + adesão a exercício',
      criterioFalha: 'Sem melhora em 8-12 semanas → reavaliar diagnóstico, considerar procedimento',
      criterioEncaminhamento: 'Déficit neurológico novo → neurocirurgia; PHQ-9 ≥ 15 → psiquiatria',
    },

    protocolosRelacionados: ['lombalgia-cronica', 'lombalgia-aguda'],
    bloqueiosRelacionados: ['faceta-lombar', 'trigger-point'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'duloxetina-30', 'amitriptilina-10'],
  },

  // ─── 3. FIBROMIALGIA ────────────────────────────────────
  {
    id: 'fibromialgia',
    diagnostico: 'Fibromialgia',
    cid10: ['M79.7'],
    mecanismo: 'nociplastico',

    redFlags: [
      { descricao: 'Déficit neurológico focal (afasta FM como diagnóstico isolado)', acao: 'Investigar causa neurológica', urgencia: 'urgente' },
      { descricao: 'Artrite inflamatória ativa (edema, calor, rigidez matinal > 1h)', acao: 'Descartar doença reumática sistêmica', urgencia: 'eletivo' },
      { descricao: 'Sintomas de hipotireoidismo (fadiga, ganho peso, constipação)', acao: 'Dosar TSH, T4L', urgencia: 'eletivo' },
      { descricao: 'Perda de peso inexplicada, febre ou sudorese noturna', acao: 'Descartar neoplasia, infecção ou doença sistêmica', urgencia: 'urgente' },
      { descricao: 'Mudança abrupta no padrão de dor ou novo déficit — NICE: reavaliar diagnóstico', acao: 'Investigar causa secundária nova', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'WPI + SSS (critérios ACR 2016)', interpretacao: 'WPI ≥ 7 + SSS ≥ 5 (ou WPI 4–6 + SSS ≥ 9). Diagnóstico clínico, sem necessidade de tender points' },
      { manobra: 'Exame neurológico sumário', interpretacao: 'Deve ser NORMAL — déficit focal afasta FM isolada' },
      { manobra: 'Exame articular', interpretacao: 'Sem sinovite — se presente, investigar artrite' },
      { manobra: 'Avaliação de hiperalgesia generalizada', interpretacao: 'Alodínia difusa compatível com sensibilização central' },
      { manobra: 'Avaliação de sono e humor (triagem rápida)', interpretacao: 'Domínios que perpetuam dor — ciclo dor-fadiga-sono-humor (SBR 2026)' },
    ],

    instrumentos: ['acr-fibro', 'fiqr', 'csi-bp', 'phq9', 'gad7', 'pcs-bp', 'peg'],

    examesComplementares: [
      { exame: 'Hemograma + VHS + PCR', indicacao: 'Descartar inflamação sistêmica', prioridade: 'sempre' },
      { exame: 'TSH + T4L', indicacao: 'Descartar hipotireoidismo', prioridade: 'sempre' },
      { exame: 'Vitamina D (25-OH)', indicacao: 'Deficiência associada a dor musculoesquelética difusa', prioridade: 'sempre' },
      { exame: 'FAN, FR', indicacao: 'Se suspeita de doença reumatológica', prioridade: 'condicional' },
      { exame: 'Ferritina, B12', indicacao: 'Se fadiga proeminente', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia × 7d, depois 60mg/dia (máx 120mg)', nota: 'SBR 2026 recomenda. NNT ~11 (≥50% alívio); NNH ~14. Preferir se ansiedade/depressão. Milnaciprano indisponível no BR' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10mg à noite, titular até 25-50mg', nota: 'Melhora sono e dor. Evitar em idosos (anticolinérgico)' },
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 300-450mg/dia', nota: 'SBR 2026 recomenda. ~1/10 com resposta substancial (Cochrane). Substância controlada (Portaria 344/98). Sonolência, ganho peso, edema' },
      ],
      segundaLinha: [
        { doseId: 'gabapentina-100', nome: 'Gabapentina', posologia: '300mg à noite, titular até 1200-2400mg/dia', nota: '⚠ SBR 2026: evidência INSUFICIENTE para recomendar em FM. Usar só se pregabalina intolerável' },
        { doseId: 'ciclobenzaprina-5', nome: 'Ciclobenzaprina', posologia: '5mg à noite', nota: 'Low-dose para melhora do sono, curto prazo' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg SN para crises', nota: '⚠ SBR 2026: evidência INSUFICIENTE para recomendar. Risco serotoninérgico com SNRI. Opioide = EVITAR em FM' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'trigger-point', nome: 'Agulhamento de trigger points', indicacao: 'Somente se trigger points miofasciais regionais associados — NICE desaconselha para FM pura', timing: 'Adjuvante pontual; NÃO como tratamento de FM. Documentar que trata dor secundária, não FM' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia com exercício supervisionado', indicacao: 'OBRIGATÓRIO — pilar do tratamento (aeróbico + fortalecimento)', urgencia: 'eletivo' },
      { especialidade: 'Psicologia', indicacao: 'OBRIGATÓRIO — TCC e/ou ACT (ambas com evidência SBR 2026)', urgencia: 'eletivo' },
      { especialidade: 'Reumatologia', indicacao: 'Se dúvida diagnóstica com doença reumatológica sistêmica', urgencia: 'eletivo' },
      { especialidade: 'Psiquiatria', indicacao: 'PHQ-9 ≥ 15 ou ideação suicida', urgencia: 'urgente' },
      { especialidade: 'Programa de exercício em grupo / telereabilitação', indicacao: 'Se barreira de acesso a fisio individual (SUS/planos)', urgencia: 'eletivo' },
      { especialidade: 'Neuromodulação não invasiva (tDCS/rTMS)', indicacao: 'Refratário após 2-3 ciclos multimodais bem conduzidos', urgencia: 'eletivo' },
    ],

    evitar: [
      'Opioides (qualquer) — risco de hiperalgesia induzida',
      'Tramadol/opioides — SBR 2026: sem evidência suficiente para FM',
      'AINE contínuo (não trata mecanismo central)',
      'Repouso (piora descondicionamento)',
      'Exames de imagem extensivos sem indicação (gera catastrofização)',
      'Corticoides (sem eficácia na FM)',
      'LDN (naltrexona low-dose) — SBR 2026: evidência insuficiente',
      'Cannabis/canabinoides — evidência baixa qualidade, acesso irregular no BR',
      'Trigger point injection para "tratar FM" — NICE: não oferecer para dor primária crônica',
    ],

    naoFarmacologico: [
      'Exercício aeróbico supervisionado (caminhada, hidroterapia, natação) — PILAR PRINCIPAL',
      'Exercício resistido (2×/sem, grandes grupos, progressão lenta) — combinação aeróbico+força > isolado',
      'TCC + ACT para dor crônica — ambas com evidência (SBR 2026)',
      'Educação em neurofisiologia da dor (PNE)',
      'Higiene do sono rigorosa (7-9h/noite)',
      'Terapia de sono (higiene + TCC-I) — sono como domínio-alvo, não sintoma secundário',
      'Mindfulness / relaxamento',
      'Tai Chi / exergames — alternativa quando academia é barreira (SBR 2026)',
      'Pilates / yoga (evidência moderada)',
    ],

    followUp: {
      intervaloSugerido: '4-8 semanas',
      criterioSucesso: 'PEG caiu ≥ 2 pontos + FIQR melhora relevante + metas funcionais avançaram + adesão ao exercício',
      criterioFalha: 'Sem melhora funcional em 12 semanas com boa adesão → reavaliar diagnóstico + considerar tDCS/programa multicomponente',
      criterioEncaminhamento: 'PHQ-9 ≥ 15 → psiquiatria; dúvida reumatológica → reumatologia',
    },

    protocolosRelacionados: ['fibromialgia', 'nocioplastica'],
    bloqueiosRelacionados: ['trigger-point'],
    dosesRelacionadas: ['duloxetina-30', 'amitriptilina-10', 'pregabalina-75', 'ciclobenzaprina-5'],
  },

  // ─── 4. MIGRÂNEA ────────────────────────────────────────
  {
    id: 'migranea',
    diagnostico: 'Migrânea (enxaqueca)',
    cid10: ['G43.0', 'G43.1', 'G43.9'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Cefaleia em trovoada (thunderclap headache) — pico em < 1 minuto', acao: 'TC de crânio IMEDIATA + angioTC', urgencia: 'emergencia' },
      { descricao: 'Cefaleia com déficit neurológico focal persistente', acao: 'TC/RM urgente para descartar AVC/lesão', urgencia: 'emergencia' },
      { descricao: 'Cefaleia nova após 50 anos', acao: 'Investigar arterite temporal (VHS + biópsia)', urgencia: 'urgente' },
      { descricao: 'Papiledema + cefaleia progressiva', acao: 'TC urgente + avaliação de hipertensão intracraniana', urgencia: 'emergencia' },
      { descricao: 'Febre + rigidez de nuca + cefaleia', acao: 'Emergência — descartar meningite', urgencia: 'emergencia' },
    ],

    exameFisico: [
      { manobra: 'Fundoscopia', interpretacao: 'Papiledema sugere hipertensão intracraniana' },
      { manobra: 'Exame neurológico completo', interpretacao: 'Déficit focal persistente não é migrânea' },
      { manobra: 'Palpação de artéria temporal', interpretacao: 'Endurecida/dolorosa sugere arterite temporal (> 50 anos)' },
      { manobra: 'Palpação de musculatura pericraniana', interpretacao: 'Trigger points → componente tensional associado' },
    ],

    instrumentos: ['phq9', 'gad7', 'peg'],

    examesComplementares: [
      { exame: 'Nenhum de rotina se critérios ICHD-3 preenchidos', indicacao: 'Migrânea é diagnóstico clínico', prioridade: 'opcional' },
      { exame: 'RM encéfalo', indicacao: 'Se aura atípica, cefaleia progressiva ou exame neurológico alterado', prioridade: 'condicional' },
      { exame: 'VHS + PCR', indicacao: 'Se > 50 anos para descartar arterite temporal', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'sumatriptano-50', nome: 'Sumatriptano', posologia: '50-100mg VO no início da crise (pode repetir em 2h, máx 200mg/dia)', nota: 'Triptano de referência. NNT ~3. Contraindicado se DAC' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg VO no início da crise', nota: 'AINE de escolha para crises leves-moderadas' },
        { doseId: 'naproxeno-500', nome: 'Naproxeno', posologia: '500-750mg VO', nota: 'Alternativa ao ibuprofeno, meia-vida mais longa' },
      ],
      segundaLinha: [
        { doseId: 'rizatriptano-5', nome: 'Rizatriptano', posologia: '10mg VO/ODT, pode repetir em 2h', nota: 'Onset rápido (~30min), sublingual disponível' },
        { doseId: 'metoclopramida-10', nome: 'Metoclopramida', posologia: '10mg VO 15min antes do triptano', nota: 'Antiemético + melhora absorção do triptano' },
      ],
      terceiraLinha: [
        { doseId: 'dexametasona-4', nome: 'Dexametasona', posologia: '4-8mg VO/IM dose única', nota: 'Resgate para status migranoso (> 72h)' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'occipital-maior', nome: 'Bloqueio do nervo occipital maior', indicacao: 'Migrânea com componente occipital / refratária a profilaxia', timing: 'Pode ser realizado como tratamento adjuvante' },
    ],

    encaminhamentos: [
      { especialidade: 'Neurologia', indicacao: 'Refratariedade a ≥ 2 profiláticos ou aura atípica', urgencia: 'eletivo' },
      { especialidade: 'Psicologia (TCC)', indicacao: 'Gatilhos emocionais, ansiedade, dificuldade de manejo', urgencia: 'eletivo' },
    ],

    evitar: [
      'Uso de analgésicos simples/triptanos > 10 dias/mês (risco de cefaleia por uso excessivo)',
      'Opioides para tratamento de crises de enxaqueca',
      'Ergotamina se doença coronariana',
      'TC de crânio de rotina sem red flags',
    ],

    naoFarmacologico: [
      'Identificação e manejo de gatilhos (diário de cefaleia)',
      'Higiene do sono (horário regular)',
      'Exercício aeróbico regular (reduz frequência)',
      'Manejo de estresse (mindfulness, TCC)',
      'Hidratação adequada',
    ],

    followUp: {
      intervaloSugerido: '4-8 semanas (profilaxia precisa 8-12 semanas para efeito pleno)',
      criterioSucesso: 'Redução ≥ 50% na frequência de crises + melhora funcional',
      criterioFalha: 'Sem melhora após 8-12 semanas de profilaxia adequada → trocar classe',
      criterioEncaminhamento: 'Falha a ≥ 3 profiláticos → neurologia para anti-CGRP',
    },

    protocolosRelacionados: ['migranea', 'cefaleia-tensional'],
    bloqueiosRelacionados: ['occipital-maior'],
    dosesRelacionadas: ['sumatriptano-50', 'ibuprofeno-400', 'naproxeno-500'],
  },

  // ─── 5. DOR NEUROPÁTICA (GENÉRICA) ─────────────────────
  {
    id: 'neuropatica-generica',
    diagnostico: 'Dor neuropática',
    cid10: ['G62.9', 'G60.9'],
    mecanismo: 'neuropatico',

    redFlags: [
      { descricao: 'Déficit motor agudo progressivo (dias-semanas)', acao: 'ENMG urgente + avaliação neurológica', urgencia: 'urgente' },
      { descricao: 'Neuropatia simétrica rapidamente progressiva', acao: 'Descartar Guillain-Barré (ENMG + punção lombar)', urgencia: 'emergencia' },
      { descricao: 'Neuropatia assimétrica + perda ponderal', acao: 'Descartar vasculite ou neoplasia', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Teste com monofilamento (Semmes-Weinstein)', interpretacao: 'Perda de sensibilidade protetora (diabetes)' },
      { manobra: 'Diapasão 128Hz (vibração)', interpretacao: 'Perda vibratória distal sugere fibra grossa' },
      { manobra: 'Teste de sensibilidade térmica', interpretacao: 'Perda térmica sugere fibra fina' },
      { manobra: 'Reflexos profundos', interpretacao: 'Hipo/arreflexia distal confirma neuropatia periférica' },
      { manobra: 'Alodínia mecânica (pincel/algodão)', interpretacao: 'Dor ao toque leve = sensibilização central' },
    ],

    instrumentos: ['dn4', 'peg', 'phq9', 'bpi'],

    examesComplementares: [
      { exame: 'ENMG de 4 membros', indicacao: 'Confirmar neuropatia, definir padrão (axonal vs desmielinizante)', prioridade: 'sempre' },
      { exame: 'Glicemia jejum + HbA1c', indicacao: 'Descartar diabetes/pré-diabetes', prioridade: 'sempre' },
      { exame: 'Vitamina B12 + ácido fólico', indicacao: 'Causa tratável comum', prioridade: 'sempre' },
      { exame: 'TSH', indicacao: 'Hipotireoidismo pode causar neuropatia', prioridade: 'sempre' },
      { exame: 'VHS, PCR, FAN, ANCA', indicacao: 'Se suspeita de vasculite ou autoimune', prioridade: 'condicional' },
      { exame: 'Eletroforese de proteínas + imunofixação', indicacao: 'Se neuropatia sem causa aparente (descartar gamopatia)', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 300-600mg/dia', nota: 'Gabapentinoide de 1ª linha. NNT ~7' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia × 7d, depois 60-120mg/dia', nota: 'SNRI de 1ª linha. NNT ~7. Preferir se depressão' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite, titular até 75mg', nota: 'TCA de 1ª linha. NNT ~3. Cuidado: idosos, cardiopatas' },
      ],
      segundaLinha: [
        { doseId: 'gabapentina-100', nome: 'Gabapentina', posologia: '300mg à noite, titular até 3600mg/dia dividido 8/8h', nota: 'Alternativa à pregabalina' },
        { doseId: 'lidocaina-patch-5', nome: 'Lidocaína 5% adesivo', posologia: '1-3 adesivos/dia por 12h (12h on / 12h off)', nota: 'Dor neuropática localizada (pós-herpética, cicatricial)' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h SN', nota: 'Resgate. Dual mechanism (μ + monoamina)' },
      ],
      terceiraLinha: [
        { doseId: 'capsaicina-8-patch', nome: 'Capsaicina 8% (Qutenza)', posologia: 'Aplicação única 30-60min a cada 3 meses', nota: 'Dor neuropática localizada refratária' },
      ],
    },

    procedimentos: [
      { bloqueioId: '', nome: 'PRF de nervo periférico', indicacao: 'Neuropatia focal refratária a tratamento conservador', timing: 'Após 8-12 semanas de tratamento medicamentoso adequado' },
      { bloqueioId: 'bloqueio-simpatico-crps', nome: 'Bloqueio simpático (estrelado/lombar)', indicacao: 'CRPS ou dor simpático-mediada', timing: 'Quando evidência de vasoconstrição ou edema simpático-dependente' },
      { bloqueioId: 'estimulacao-medular', nome: 'Estimulação medular', indicacao: 'Dor neuropática crônica refratária (FBSS, CRPS, neuropatia)', timing: 'Referência a centro especializado após triagem adequada' },
      { bloqueioId: '', nome: 'Infusão IV de ketamina subanestésica', indicacao: 'Sensibilização central refratária', timing: 'Após falha de farmacoterapia adequada' },
      { bloqueioId: '', nome: 'Infusão IV de lidocaína', indicacao: 'Dor neuropática generalizada refratária', timing: 'Após falha de farmacoterapia adequada' },
    ],

    encaminhamentos: [
      { especialidade: 'Neurologia', indicacao: 'Diagnóstico etiológico (ENMG anormal) ou neuropatia progressiva', urgencia: 'eletivo' },
      { especialidade: 'Endocrinologia', indicacao: 'Se diabetes descompensado como causa base', urgencia: 'eletivo' },
      { especialidade: 'Fisioterapia', indicacao: 'Manutenção funcional + exercício + dessensibilização', urgencia: 'eletivo' },
    ],

    evitar: [
      'AINE como monoterapia (não trata dor neuropática)',
      'Opioides fortes como 1ª linha',
      'Titular gabapentinoides rápido demais (tontura, sedação)',
      'Suspender abruptamente pregabalina/gabapentina (risco de abstinência)',
    ],

    naoFarmacologico: [
      'Exercício aeróbico regular',
      'Fisioterapia com dessensibilização progressiva',
      'Educação sobre dor neuropática',
      'TENS (evidência moderada para dor neuropática localizada)',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'NRS < 4 + melhora funcional + tolerabilidade da medicação',
      criterioFalha: 'Sem melhora em 8 semanas com dose adequada → trocar classe ou associar',
      criterioEncaminhamento: 'Neuropatia progressiva sem causa → neurologia; dor refratária → centro de dor',
    },

    protocolosRelacionados: ['neuropatica', 'neuropatia-periferica'],
    bloqueiosRelacionados: ['prf-supraescapular', 'bloqueio-simpatico-crps', 'estimulacao-medular'],
    dosesRelacionadas: ['pregabalina-75', 'duloxetina-30', 'amitriptilina-10', 'gabapentina-100'],
  },

  // ─── 6. LOMBALGIA MECÂNICA AGUDA ────────────────────────
  {
    id: 'lombalgia-aguda',
    diagnostico: 'Lombalgia mecânica aguda',
    cid10: ['M54.5'],
    mecanismo: 'nociceptivo',

    redFlags: [
      { descricao: 'Síndrome da cauda equina (retenção urinária + anestesia em sela)', acao: 'EMERGÊNCIA neurocirúrgica', urgencia: 'emergencia' },
      { descricao: 'Déficit neurológico focal agudo', acao: 'RM urgente', urgencia: 'urgente' },
      { descricao: 'Febre + dor lombar', acao: 'Hemograma, VHS, PCR — descartar infecção', urgencia: 'urgente' },
      { descricao: 'Trauma significativo (queda, acidente)', acao: 'Raio-X / TC para descartar fratura', urgencia: 'urgente' },
      { descricao: 'Idade > 50 + primeiro episódio + dor noturna', acao: 'Screening oncológico', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Inspeção (postura antálgica, escoliose)', interpretacao: 'Desvio lateral sugere hérnia com componente radicular' },
      { manobra: 'Palpação paravertebral', interpretacao: 'Espasmo muscular localizado' },
      { manobra: 'Flexão/extensão ativa', interpretacao: 'Limitação funcional — grau de incapacidade' },
      { manobra: 'Lasègue bilateral', interpretacao: 'Se positivo, considerar componente radicular' },
      { manobra: 'Exame neurológico sumário (força + sensibilidade + reflexos)', interpretacao: 'Normal afasta radiculopatia' },
    ],

    instrumentos: ['peg'],

    examesComplementares: [
      { exame: 'NENHUM de rotina nas primeiras 6 semanas', indicacao: 'Lombalgia aguda sem red flags é autolimitada', prioridade: 'opcional' },
      { exame: 'Raio-X coluna lombar', indicacao: 'Somente se trauma ou idade > 50', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g 6/6h SN, máx 4g/dia', nota: 'Analgésico de 1ª escolha, menor risco' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h por 5-7 dias', nota: 'Se componente inflamatório. Proteção gástrica se necessário' },
        { doseId: 'dipirona-500', nome: 'Dipirona', posologia: '500-1000mg 6/6h SN', nota: 'Alternativa ao paracetamol (Brasil)' },
      ],
      segundaLinha: [
        { doseId: 'ciclobenzaprina-5', nome: 'Ciclobenzaprina', posologia: '5-10mg à noite por 5-7 dias', nota: 'Espasmo muscular associado. Máximo 2-3 semanas' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h SN se NRS > 7', nota: 'Resgate para dor intensa, curto prazo' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h (curso curto, máx 5-7 dias)', nota: '' },
        { doseId: '', nome: 'Codeína + paracetamol', posologia: '30/500mg 6/6h (curso curto)', nota: '' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'trigger-point', nome: 'Agulhamento de trigger point', indicacao: 'Componente miofascial predominante', timing: 'Após 1-2 semanas de tratamento conservador sem alívio' },
      { bloqueioId: 'epidural-interlaminar', nome: 'Epidural interlaminar', indicacao: 'Radiculopatia aguda com déficit motor ou dor incapacitante', timing: 'Após 6 semanas sem resposta com red flags descartados' },
      { bloqueioId: 'faceta-lombar', nome: 'Bloqueio facetário lombar', indicacao: 'Dor facetária predominante (teste de extensão +)', timing: 'Se transição para crônica' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Se não melhora em 2-4 semanas', urgencia: 'eletivo' },
    ],

    evitar: [
      'Repouso absoluto (manter atividades dentro do tolerável)',
      'RM nas primeiras 6 semanas sem red flags',
      'Opioides fortes',
      'Corticoides sistêmicos de rotina',
      'Ciclobenzaprina por mais de 2-3 semanas',
    ],

    naoFarmacologico: [
      'Manter atividades diárias dentro do tolerável',
      'Calor local para alívio sintomático',
      'Orientação: "dor não significa lesão grave"',
      'Retorno progressivo às atividades normais',
    ],

    followUp: {
      intervaloSugerido: '2-4 semanas (se não resolver espontaneamente)',
      criterioSucesso: 'Resolução espontânea em 4-6 semanas (80% dos casos)',
      criterioFalha: 'Persistência > 6 semanas → reclassificar como subaguda/crônica',
      criterioEncaminhamento: 'Red flags → urgente; > 6 semanas → investigação complementar',
    },

    protocolosRelacionados: ['lombalgia-aguda'],
    bloqueiosRelacionados: ['trigger-point', 'epidural-interlaminar', 'faceta-lombar'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'dipirona-500', 'ciclobenzaprina-5'],
  },

  // ─── 7. CERVICALGIA CRÔNICA ────────────────────────────
  {
    id: 'cervicalgia-cronica',
    diagnostico: 'Cervicalgia crônica',
    cid10: ['M54.2'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Mielopatia cervical (hiperreflexia + Babinski + marcha atáxica)', acao: 'RM cervical URGENTE + neurocirurgia', urgencia: 'emergencia' },
      { descricao: 'Déficit neurológico progressivo em MMSS', acao: 'RM urgente', urgencia: 'urgente' },
      { descricao: 'Febre + rigidez de nuca', acao: 'Descartar meningite/abscesso', urgencia: 'emergencia' },
      { descricao: 'Disfagia progressiva + cervicalgia', acao: 'Investigar massa/abscesso retrofaríngeo', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Amplitude de movimento cervical (flexão, extensão, rotação, lateralização)', interpretacao: 'Limitação > 50% sugere patologia significativa' },
      { manobra: 'Teste de Spurling (compressão foraminal)', interpretacao: 'Positivo: radiculopatia cervical ipsilateral' },
      { manobra: 'Teste de distração cervical', interpretacao: 'Alívio sugere compressão foraminal' },
      { manobra: 'Reflexos bicipital (C5-C6), tricipital (C7), estilorradial (C6)', interpretacao: 'Hiporreflexia = radiculopatia; hiperreflexia = mielopatia' },
      { manobra: 'Sinal de Hoffmann + Babinski', interpretacao: 'Positivo sugere mielopatia cervical (emergência)' },
    ],

    instrumentos: ['dn4', 'peg', 'phq9'],

    examesComplementares: [
      { exame: 'Raio-X cervical AP + perfil + transoral', indicacao: 'Triagem inicial, avaliar alinhamento e degeneração', prioridade: 'condicional' },
      { exame: 'RM coluna cervical', indicacao: 'Se radiculopatia ou sinais de mielopatia', prioridade: 'condicional' },
      { exame: 'ENMG de MMSS', indicacao: 'Diferenciar radiculopatia de neuropatia periférica', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '500-1000mg 6/6h SN', nota: 'Analgésico de base' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg × 7d, depois 60mg/dia', nota: 'Se componente neuropático ou central' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite', nota: 'Se insônia + cefaleia cervicogênica' },
      ],
      segundaLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h se DN4 ≥ 4', nota: 'Se componente neuropático confirmado' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400mg 8/8h por 7-10 dias', nota: 'Curso curto para agudização' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h', nota: '' },
        { doseId: 'tapentadol-50', nome: 'Tapentadol', posologia: '50-100mg 12/12h', nota: '' },
        { doseId: '', nome: 'Metadona baixa dose', posologia: '2.5-5mg 12/12h (titular lentamente)', nota: '' },
        { doseId: '', nome: 'Toxina botulínica', posologia: 'Conforme protocolo por músculo', nota: '' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'faceta-cervical', nome: 'Bloqueio facetário cervical', indicacao: 'Dor axial cervical com extensão dolorosa', timing: 'Após 8-12 semanas sem resposta conservadora' },
      { bloqueioId: 'occipital-maior', nome: 'Bloqueio do nervo occipital maior', indicacao: 'Cefaleia cervicogênica associada', timing: 'Pode ser precoce como teste diagnóstico' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Todos os casos — exercício cervical + terapia manual', urgencia: 'eletivo' },
      { especialidade: 'Neurocirurgia', indicacao: 'Sinais de mielopatia cervical', urgencia: 'urgente' },
    ],

    evitar: [
      'Colar cervical prolongado (> 3 dias na fase aguda)',
      'Manipulação cervical sem avaliação vascular prévia',
      'RM precoce sem red flags',
    ],

    naoFarmacologico: [
      'Exercícios de fortalecimento cervical profundo',
      'Correção ergonômica (monitor na altura dos olhos)',
      'Fisioterapia manual + exercício',
      'Educação sobre postura e neurofisiologia da dor',
    ],

    followUp: {
      intervaloSugerido: '4-8 semanas',
      criterioSucesso: 'NRS < 4 + melhora funcional + adesão a exercício',
      criterioFalha: 'Sem melhora em 8-12 semanas → considerar bloqueio facetário diagnóstico',
      criterioEncaminhamento: 'Mielopatia → neurocirurgia urgente',
    },

    protocolosRelacionados: ['cervicalgia-cronica'],
    bloqueiosRelacionados: ['faceta-cervical', 'occipital-maior'],
    dosesRelacionadas: ['paracetamol-500', 'duloxetina-30', 'amitriptilina-10', 'pregabalina-75', 'tramadol-50', 'buprenorfina-td-35'],
  },

  // ─── 8. DOR SACROILÍACA ────────────────────────────────
  {
    id: 'dor-sacroiliaca',
    diagnostico: 'Dor sacroilíaca',
    cid10: ['M53.3'],
    mecanismo: 'nociceptivo',

    redFlags: [
      { descricao: 'Sacroileíte bilateral + rigidez matinal > 30min + idade < 45', acao: 'Investigar espondiloartrite (HLA-B27, RM SI)', urgencia: 'eletivo' },
      { descricao: 'Febre + dor SI unilateral intensa', acao: 'Descartar artrite séptica da SI (RM + hemocultura)', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Teste de Laslett (cluster: ≥ 3 de 5 testes positivos)', interpretacao: 'Alta probabilidade de dor SI se cluster positivo' },
      { manobra: 'FABER/Patrick', interpretacao: 'Dor na SI ipsilateral sugere origem sacroilíaca' },
      { manobra: 'Teste de compressão pélvica', interpretacao: 'Dor na SI sugere origem articular' },
      { manobra: 'Teste de distração pélvica', interpretacao: 'Dor na SI sugere origem articular' },
      { manobra: 'Gaenslen', interpretacao: 'Dor na SI contralateral ao membro pendente' },
    ],

    instrumentos: ['peg'],

    examesComplementares: [
      { exame: 'Raio-X pelve AP', indicacao: 'Triagem para sacroileíte crônica', prioridade: 'condicional' },
      { exame: 'RM articulações sacroilíacas', indicacao: 'Se suspeita de espondiloartrite ou sacroileíte inflamatória', prioridade: 'condicional' },
      { exame: 'HLA-B27', indicacao: 'Se sacroileíte bilateral + rigidez matinal + idade jovem', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g 6/6h SN', nota: 'Base analgésica' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h por 7-14 dias', nota: 'Se componente inflamatório' },
      ],
      segundaLinha: [
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '60mg/dia', nota: 'Se dor crônica > 3 meses com impacto funcional' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h', nota: '' },
        { doseId: 'tapentadol-50', nome: 'Tapentadol', posologia: '50-100mg 12/12h', nota: '' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '60mg/dia (se componente nociplástico)', nota: '' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'si-joint', nome: 'Bloqueio articulação sacroilíaca', indicacao: 'Diagnóstico confirmado por cluster de Laslett + falha conservadora', timing: 'Após 6-8 semanas de tratamento conservador' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Exercício de estabilização pélvica + core', urgencia: 'eletivo' },
      { especialidade: 'Reumatologia', indicacao: 'Se suspeita de espondiloartrite (HLA-B27+)', urgencia: 'eletivo' },
    ],

    evitar: [
      'Diagnóstico de dor SI sem testes provocativos (cluster)',
      'Infiltração SI sem confirmação diagnóstica',
    ],

    naoFarmacologico: [
      'Exercício de estabilização pélvica e core',
      'Fisioterapia com mobilização SI',
      'Uso de cinto pélvico (fase aguda)',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'NRS < 4 + melhora funcional + cluster negativo',
      criterioFalha: 'Sem melhora em 8 semanas → bloqueio SI diagnóstico/terapêutico',
      criterioEncaminhamento: 'Sacroileíte inflamatória → reumatologia',
    },

    protocolosRelacionados: ['dor-sacroiliaca'],
    bloqueiosRelacionados: ['si-joint'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'duloxetina-30', 'tapentadol-50', 'metadona-10'],
  },

  // ─── 9. CEFALEIA TENSIONAL ────────────────────────────
  {
    id: 'cefaleia-tensional',
    diagnostico: 'Cefaleia tensional',
    cid10: ['G44.2'],
    mecanismo: 'nociceptivo',

    redFlags: [
      { descricao: 'Cefaleia de novo padrão em idade > 50 anos', acao: 'Investigar malignidade ou vasculite', urgencia: 'urgente' },
      { descricao: 'Febre + rigidez cervical + cefaleia', acao: 'Descartar meningite (análise LCR)', urgencia: 'emergencia' },
      { descricao: 'Cefaleia com piora progressiva + déficit neurológico', acao: 'RM encéfalo urgente', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Palpação de músculos cervicais e masséter', interpretacao: 'Tensão muscular bilateral sugere tensional' },
      { manobra: 'Teste de rotação cervical + flexão lateral', interpretacao: 'Sem limitação funcional em tensional pura' },
      { manobra: 'Teste do reflexo corneal + pupilas', interpretacao: 'Normais em cefaleia tensional; anormais sugerem neuroinflamação' },
    ],

    instrumentos: ['phq9', 'gad7'],

    examesComplementares: [
      { exame: 'RM encéfalo', indicacao: 'Mudança de padrão ou sinais neurológicos', prioridade: 'condicional' },
      { exame: 'Tomografia de crânio', indicacao: 'Se febre ou rigidez cervical (descartar meningite)', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g ao início, máx 3g/dia para tratamento de crise', nota: 'Analgésico de escolha' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg ao início da crise, máx 1800mg/dia', nota: 'Alternativa anti-inflamatória' },
      ],
      segundaLinha: [
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite, titular até 50mg', nota: 'Prevenção se cefaleia tensional crônica (> 15d/mês)' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia, máx 60mg', nota: 'Se associada com ansiedade/depressão' },
      ],
      terceiraLinha: [
        { doseId: 'topiramato-25', nome: 'Topiramato', posologia: '25mg/dia, titular até 100-200mg/dia', nota: 'Se cefaleia crônica refratária' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'trigger-point', nome: 'Bloqueio de trigger point cervical', indicacao: 'Componente miofascial importante', timing: 'Após falha terapêutica conservadora 6-8 semanas' },
      { bloqueioId: 'occipital-maior', nome: 'Bloqueio do nervo occipital maior', indicacao: 'Se irrradiação occipital', timing: 'Fase aguda ou crônica refratária' },
    ],

    encaminhamentos: [
      { especialidade: 'Neurologia', indicacao: 'Cefaleia com padrão atípico ou falha terapêutica', urgencia: 'eletivo' },
      { especialidade: 'Fisioterapia', indicacao: 'Exercício cervical + terapia manual + relaxamento', urgencia: 'eletivo' },
      { especialidade: 'Psicologia', indicacao: 'Técnicas de relaxamento (biofeedback, mindfulness)', urgencia: 'eletivo' },
    ],

    evitar: [
      'Abuso de medicamento (> 10-15 dias/mês → cefaleia por abuso de medicamento)',
      'Diagnóstico sem avaliação neurológica',
      'Imagens de rotina sem indicação clínica',
    ],

    naoFarmacologico: [
      'Fisioterapia cervical e relaxamento muscular',
      'Biofeedback e técnicas de relaxamento progressivo',
      'Higiene do sono e gestão de estresse',
      'Ergonomia do trabalho',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'Redução de frequência/intensidade > 50%, melhora funcional',
      criterioFalha: 'Sem resposta em 8 semanas → avaliar padrão de abuso de medicação',
      criterioEncaminhamento: 'Mudança de padrão ou sinais neurológicos → neurologia',
    },

    protocolosRelacionados: ['cefaleia-tensional'],
    bloqueiosRelacionados: ['trigger-point', 'occipital-maior'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'amitriptilina-10', 'duloxetina-30', 'topiramato-25'],
  },

  // ─── 10. CEFALEIA EM SALVAS ────────────────────────────
  {
    id: 'cefaleia-salvas',
    diagnostico: 'Cefaleia em salvas',
    cid10: ['G44.0'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Primeiro episódio de cefaleia em salva em idade > 50 anos', acao: 'Investigar patologia vascular/doenças inflamatórias', urgencia: 'urgente' },
      { descricao: 'Mudança em padrão de salvas (frequência, severidade)', acao: 'RM + avaliação vascular', urgencia: 'urgente' },
      { descricao: 'Assimetria pupilar ou ptose progressiva', acao: 'Avaliar síndrome de Horner secundária', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Avaliação pupilas e ptose', interpretacao: 'Síndrome de Horner ipsilateral é característica' },
      { manobra: 'Auscultação de bruits carotídeos', interpretacao: 'Descartar doença vascular' },
      { manobra: 'Teste de sensibilidade trigeminalmente', interpretacao: 'Sensibilidade normal em salvas' },
    ],

    instrumentos: ['phq9', 'gad7'],

    examesComplementares: [
      { exame: 'RM encéfalo + angiografia', indicacao: 'Caso novo ou mudança de padrão', prioridade: 'sempre' },
      { exame: 'Teste de hipoxemia noturna', indicacao: 'Fatores desencadeantes comuns', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'sumatriptano-50', nome: 'Sumatriptano', posologia: '6mg SC ao início ou 20mg nasal', nota: 'Triptano de escolha para crise; onset rápido < 15min' },
        { doseId: 'oxigenio-100', nome: 'Oxigênio', posologia: '100% por 15-20min', nota: 'Terapia abortiva não farmacológica' },
      ],
      segundaLinha: [
        { doseId: 'verapamil-240', nome: 'Verapamil', posologia: '240-480mg/dia dividido', nota: 'Profilaxia padrão durante salva (duração: semanas a meses)' },
        { doseId: 'prednisona-30', nome: 'Prednisona', posologia: '30-60mg/dia por 7-14 dias', nota: 'Ciclo curto abortivo para salva intensa' },
      ],
      terceiraLinha: [
        { doseId: 'litio-300', nome: 'Lítio', posologia: '300-600mg/dia em 2 doses', nota: 'Profilaxia se verapamil falha (requer monitoramento)' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'bloqueio-spg', nome: 'Bloqueio do gânglio esfenopalatino', indicacao: 'Salva aguda refratária a farmacologia', timing: 'Durante período de salva' },
      { bloqueioId: 'occipital-maior', nome: 'Bloqueio do nervo occipital maior', indicacao: 'Alternativa se SPG falha', timing: 'Durante salva' },
    ],

    encaminhamentos: [
      { especialidade: 'Neurologia', indicacao: 'Caso novo ou salva complexa', urgencia: 'eletivo' },
      { especialidade: 'Sleep medicine', indicacao: 'Investigar apneia do sono (fator desencadeante comum)', urgencia: 'eletivo' },
    ],

    evitar: [
      'Terapia prolongada com corticoides (risco catabólico)',
      'Diagnóstico baseado apenas em características clínicas sem imagem',
      'Subestimar impacto psicológico (cefaleia em salvas associada com suicídio)',
    ],

    naoFarmacologico: [
      'Oxigenoterapia abortiva (100% por 15-20min ao início)',
      'Evitar álcool e vasodilatadores durante salva',
      'Manutenção de ritmo circadiano (dormir cedo)',
      'Apoio psicológico (risco suicídio elevado)',
    ],

    followUp: {
      intervaloSugerido: '2-4 semanas',
      criterioSucesso: 'Redução de frequência/severidade de crises durante salva',
      criterioFalha: 'Salva intensa refratária → bloqueio SPG ou lítio',
      criterioEncaminhamento: 'Primeiro episódio > 50a ou mudança de padrão → neurologia urgente',
    },

    protocolosRelacionados: ['cefaleia-salvas'],
    bloqueiosRelacionados: ['bloqueio-spg', 'occipital-maior'],
    dosesRelacionadas: ['sumatriptano-50', 'verapamil-240', 'prednisona-30', 'litio-300'],
  },

  // ─── 11. NEURALGIA PÓS-HERPÉTICA ──────────────────────
  {
    id: 'neuralgia-pos-herpetica',
    diagnostico: 'Neuralgia pós-herpética',
    cid10: ['B02.2'],
    mecanismo: 'neuropatico',

    redFlags: [
      { descricao: 'Vesículas com distribuição não dermatomal', acao: 'Rever diagnóstico de herpes zóster', urgencia: 'eletivo' },
      { descricao: 'Herpes oftálmico com visão turva/dor periocular', acao: 'Avaliação oftalmológica urgente', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Dermátomo acometido e distribuição', interpretacao: 'Unilateral, distribuição dermatomal (torácica > trigeminal > sacral)' },
      { manobra: 'Teste de sensibilidade (toque leve, temperatura)', interpretacao: 'Hipoestesia, alodinia ou hiperalgesia no dermátomo' },
      { manobra: 'Avaliação de cicatrizes/hipo-pigmentação', interpretacao: 'Sequela de herpes zóster agudo' },
    ],

    instrumentos: ['dn4', 'peg', 'phq9', 'pcs-bp'],

    examesComplementares: [
      { exame: 'Sorologia HSV-1 / VZV IgM', indicacao: 'Se dúvida diagnóstica', prioridade: 'condicional' },
      { exame: 'Teste de sensibilidade quantitativo (QST)', indicacao: 'Caracterização de neuropatia se pesquisa', prioridade: 'opcional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 300mg/dia', nota: 'Primeira linha, evidência forte (NNT 3-4)' },
        { doseId: 'gabapentina-100', nome: 'Gabapentina', posologia: '300mg TID, titular até 1800-3600mg/dia', nota: 'Alternativa se intolerância a pregabalina' },
      ],
      segundaLinha: [
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite, titular até 75mg', nota: 'Eficácia comparável; preferir se comorbidade psicológica' },
        { doseId: 'lidocaina-patch-5', nome: 'Patch de lidocaína 5%', posologia: '1-3 patches por até 12h/dia', nota: 'Tópico para alodinia focal, baixa absorção sistêmica' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h SN', nota: 'Se falha de gabapentinoides + tricíclicos' },
        { doseId: 'buprenorfina-td-35', nome: 'Buprenorfina TDP', posologia: '35mcg 72h', nota: 'Último recurso; risco menor de dependência vs opioides fortes' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'trigger-point', nome: 'Infiltração do nervo superficial do dermátomo', indicacao: 'Alodinia focal', timing: 'Após 6-8 semanas de terapia farmacológica' },
      { bloqueioId: 'rizotomia-radiofrequencia', nome: 'Rizotomia por radiofrequência do dorso radicular', indicacao: 'NPH intratável refratária', timing: 'Após falha conservadora prolongada' },
    ],

    encaminhamentos: [
      { especialidade: 'Neurologia', indicacao: 'Diagnóstico incerto ou falha terapêutica', urgencia: 'eletivo' },
      { especialidade: 'Oftalmologia', indicacao: 'Herpes oftálmico ou complicações oculares', urgencia: 'urgente' },
      { especialidade: 'Psicologia (TCC para dor)', indicacao: 'PHQ-9 ≥ 10 ou impacto funcional severo', urgencia: 'eletivo' },
    ],

    evitar: [
      'Atraso no diagnóstico e tratamento (quanto mais rápido, melhor taxa de resposta)',
      'Opioides como primeira linha (risco de dependência)',
      'Imobilização do membro afetado (piora alodinia)',
    ],

    naoFarmacologico: [
      'Educação sobre neuropatia pós-herpética (prognóstico: pode resolver em meses a anos)',
      'Terapia ocupacional para adaptação funcional',
      'Técnicas de relaxamento e mindfulness',
      'Exercício suave respeitando alodinia',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'NRS redução ≥ 50%, melhora funcional',
      criterioFalha: 'Sem resposta em 8-12 semanas → considerar procedimento',
      criterioEncaminhamento: 'Dúvida diagnóstica ou complicações oftalmológicas',
    },

    protocolosRelacionados: ['neuropatica'],
    bloqueiosRelacionados: ['trigger-point', 'rizotomia-radiofrequencia'],
    dosesRelacionadas: ['pregabalina-75', 'gabapentina-100', 'amitriptilina-10', 'lidocaina-patch-5', 'tramadol-50'],
  },

  // ─── 12. NEURALGIA DO TRIGÊMEO ────────────────────────
  {
    id: 'neuralgia-trigeminal',
    diagnostico: 'Neuralgia do trigêmeo',
    cid10: ['G50.0'],
    mecanismo: 'neuropatico',

    redFlags: [
      { descricao: 'Neuralgia do trigêmeo < 40 anos', acao: 'RM encéfalo + RM de alta resolução da fossa posterior (descartar esclerose múltipla)', urgencia: 'urgente' },
      { descricao: 'Neuralgia bilateral', acao: 'Descartar esclerose múltipla (RM encéfalo + análise LCR)', urgencia: 'urgente' },
      { descricao: 'Alteração sensorial além do dermátomo V', acao: 'Avaliar neoplasia ou lesão estrutural', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Teste de sensibilidade do dermátomo trigeminal (V1, V2, V3)', interpretacao: 'Déficit sensorial sugere causa secundária' },
      { manobra: 'Reflexo corneal bilateral', interpretacao: 'Abolição unilateral sugere compressão ou lesão estrutural' },
      { manobra: 'Teste de triggerpoints faciais', interpretacao: 'Pontos de gatilho perioral/malar em neuralgia idiopática' },
    ],

    instrumentos: ['dn4', 'peg', 'phq9'],

    examesComplementares: [
      { exame: 'RM encéfalo + RM angioRM de alta resolução fossa posterior', indicacao: 'Sempre em primeiro episódio (descartar compressão vascular/EM)', prioridade: 'sempre' },
      { exame: 'Análise LCR se suspeita esclerose múltipla', indicacao: 'Neuralgia < 40a ou bilateral', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'carbamazepina-200', nome: 'Carbamazepina', posologia: '100mg 12/12h, titular até 400-800mg/dia', nota: 'Gold standard (NNT 1.7); monitorar hemograma' },
      ],
      segundaLinha: [
        { doseId: 'carbamazepina-200', nome: 'Oxcarbazepina', posologia: '300mg 12/12h, titular até 1200mg/dia', nota: 'Alternativa se efeitos colaterais carbamazepina' },
        { doseId: 'gabapentina-100', nome: 'Gabapentina', posologia: '300mg TID, titular até 1800-3600mg/dia', nota: 'Se falha carbamazepina' },
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 300mg/dia', nota: 'Alternativa gabapentina' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-75mg à noite', nota: 'Coadjuvante analgésico' },
      ],
      terceiraLinha: [
        { doseId: 'baclofeno-10', nome: 'Baclofeno', posologia: '5-10mg TID, titular até 60-80mg/dia', nota: 'Raro, risco de síncope' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h', nota: 'Último recurso combinado' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'bloqueio-spg', nome: 'Bloqueio do gânglio esfenopalatino', indicacao: 'V2/V3 refratária a medicação', timing: 'Após falha farmacológica 3-6 meses' },
      { bloqueioId: 'rizotomia-radiofrequencia', nome: 'Rizotomia por radiofrequência do gânglio trigeminal', indicacao: 'Neuralgia intratável refratária', timing: 'Após falha conservadora' },
    ],

    encaminhamentos: [
      { especialidade: 'Neurologia', indicacao: 'Diagnóstico confirmado + planejamento terapêutico', urgencia: 'eletivo' },
      { especialidade: 'Neurocirurgia', indicacao: 'Compressão vascular documentada ou falha farmacológica', urgencia: 'eletivo' },
    ],

    evitar: [
      'Falta de imagem estrutural em primeiro episódio',
      'Suspensão abrupta de carbamazepina (risco de síncope)',
      'Combinações não testadas de anticonvulsivantes',
    ],

    naoFarmacologico: [
      'Evitar gatilhos (mastigação, contato facial)',
      'Proteção facial contra ar frio (lenço, pomada)',
      'Educação sobre prognóstico (remissões espontâneas possíveis)',
    ],

    followUp: {
      intervaloSugerido: '2-4 semanas',
      criterioSucesso: 'Abolição ou redução significativa de crises (NRS 0-3)',
      criterioFalha: 'Sem resposta em 6-8 semanas a carbamazepina → procedimento',
      criterioEncaminhamento: 'Compressão vascular ou falha refratária → neurocirurgia',
    },

    protocolosRelacionados: ['neuropatica'],
    bloqueiosRelacionados: ['bloqueio-spg', 'rizotomia-radiofrequencia'],
    dosesRelacionadas: ['carbamazepina-200', 'carbamazepina-200', 'gabapentina-100', 'pregabalina-75', 'amitriptilina-10'],
  },

  // ─── 13. CRPS (Síndrome Complexa Regional da Dor) ─────
  {
    id: 'crps',
    diagnostico: 'Síndrome Complexa Regional da Dor (CRPS)',
    cid10: ['G90.5'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Diagnóstico tardio (> 12 meses) com imobilidade/atrofia severa', acao: 'Reabilitação intensiva + considerar desculturação e procedimento', urgencia: 'urgente' },
      { descricao: 'Trocas isquêmicas (gangrena, úlceras não cicatrizantes)', acao: 'Avaliação vascular + risco de amputação', urgencia: 'urgente' },
      { descricao: 'Psicose relacionada ou risco suicida alto', acao: 'Suporte psiquiátrico intensivo', urgencia: 'emergencia' },
    ],

    exameFisico: [
      { manobra: 'Edema + temperatura (vasodilatação ou vasoconstrição)', interpretacao: 'Edema é critério diagnóstico (estágio 1-2); atrofia em estágio 3' },
      { manobra: 'Alteração de cor (rubor → cianose → palidez)', interpretacao: 'Indica disfunção autonômica progressiva' },
      { manobra: 'Teste de sensibilidade (alodinia ao toque leve)', interpretacao: 'Alodinia ao toque / tato em CRPS' },
      { manobra: 'Teste de simetria (cálcio, temperatura, cor, edema) lado a lado', interpretacao: 'Asimetria é critério diagnóstico' },
      { manobra: 'Teste de movimentação (ROM, força)', interpretacao: 'Deficiência desproporcional ao dano estrutural inicial' },
    ],

    instrumentos: ['dn4', 'peg', 'phq9', 'pcs-bp', 'budapest'],

    examesComplementares: [
      { exame: 'Radiografia simples da região afetada', indicacao: 'Osteoporose puntiforme (patognomônica em CRPS)', prioridade: 'sempre' },
      { exame: 'Termografia infravermelha ou teste sudomotor', indicacao: 'Desigualdade > 1°C entre lados (diagnóstico)', prioridade: 'condicional' },
      { exame: 'Cintilografia óssea trifásica', indicacao: 'Padrão de hiperfluxo no estágio 1 (precoce)', prioridade: 'condicional' },
      { exame: 'RM com STIR', indicacao: 'Edema de partes moles se dúvida diagnóstica', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'bifosfonato-iv', nome: 'Bifosfonato IV (pamidronato/ácido zoledrônico)', posologia: 'Pamidronato 60mg IV mensal × 3; ou ácido zoledrônico 5mg IV anual', nota: 'Evidência forte; reduz osteoporose + dor' },
        { doseId: 'prednisona-30', nome: 'Prednisona', posologia: '30-60mg/dia por 2-4 semanas, depois reduzir', nota: 'Eficaz se início precoce (estágio 1-2)' },
      ],
      segundaLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 300mg/dia', nota: 'Neuropáticos + inflamação neuroautonômica' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia × 7d, depois 60mg/dia', nota: 'Se depressão associada ou inflamação central' },
      ],
      terceiraLinha: [
        { doseId: 'morfina-lp-30', nome: 'Morfina LP', posologia: '30-60mg/dia', nota: 'Último recurso; impacto funcional deve justificar' },
        { doseId: 'inibidor-do-fator-alfa', nome: 'TNF-alfa inhibitor (infliximabe)', posologia: 'Caso a caso, em centros especializados', nota: 'Dados emergentes; não gold standard' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'bloqueio-simpatico-crps', nome: 'Bloqueio simpático (bloqueio de gânglio estrelado ou lombar conforme localização)', indicacao: 'CRPS quente com disfunção autonômica', timing: 'Precoce (< 12 meses) e série de 3-5 bloqueios' },
      { bloqueioId: 'hidrodisseccao-carpo', nome: 'Hidrodissecção ecoguidada de estruturas adjacentes', indicacao: 'Componente inflamatório local se mão/punho', timing: 'Condicional' },
      { bloqueioId: 'estimulacao-medular', nome: 'Estimulação medular', indicacao: 'CRPS severa refratária após falha conservadora prolongada', timing: 'Último recurso' },
    ],

    encaminhamentos: [
      { especialidade: 'Reabilitação/Fisioterapia especializada', indicacao: 'Terapia motora espelho + terapia ocupacional + mobilização progressiva', urgencia: 'urgente' },
      { especialidade: 'Psicologia (TCC + exposição)', indicacao: 'Todos os casos; tratamento multimodal é essencial', urgencia: 'urgente' },
      { especialidade: 'Anestesiologia intervencionista', indicacao: 'Bloqueios simpáticos e procedimentos avançados', urgencia: 'eletivo' },
    ],

    evitar: [
      'Imobilização prolongada (piora CRPS)',
      'Diagnóstico tardio sem RM ou termografia (definição requer critérios objetivos)',
      'Monitoramento inadequado da osteoporose',
    ],

    naoFarmacologico: [
      'Terapia motora espelho (forte evidência)',
      'Mobilização progressiva respeitando tolerância',
      'Terapia ocupacional para adaptação funcional',
      'Educação estruturada sobre prognóstico e expectativas',
      'Suporte psicológico (risco suicida elevado)',
    ],

    followUp: {
      intervaloSugerido: '2-4 semanas',
      criterioSucesso: 'Melhora de edema, cor, temperatura + reabilitação funcional progressiva',
      criterioFalha: 'Sem resposta em 8-12 semanas → considerar bloqueio simpático + intensificação reabilitação',
      criterioEncaminhamento: 'Falha conservadora ou sinais de risco → centros especializados em CRPS',
    },

    protocolosRelacionados: ['crps'],
    bloqueiosRelacionados: ['bloqueio-simpatico-crps', 'hidrodisseccao-carpo'],
    dosesRelacionadas: ['prednisona-30', 'pregabalina-75', 'duloxetina-30', 'morfina-lp-30'],
  },

  // ─── 14. SÍNDROME MIOFASCIAL ──────────────────────────
  {
    id: 'dor-miofascial',
    diagnostico: 'Síndrome miofascial',
    cid10: ['M79.1'],
    mecanismo: 'nociceptivo',

    redFlags: [
      { descricao: 'Nódulo muscular não palpável (massa verdadeira)', acao: 'Descartar tumor (ultrassom/RM)', urgencia: 'urgente' },
      { descricao: 'Déficit neurológico ou paralisia progressiva', acao: 'Investigar compressão neural', urgencia: 'urgente' },
      { descricao: 'Eritema, calor local, febre', acao: 'Descartar miosite ou infecção', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Palpação sistemática de trigger points', interpretacao: 'Nódulo palpável reproduz dor referida ao paciente' },
      { manobra: 'Teste de contração isométrica do músculo acometido', interpretacao: 'Dor ou espasmo durante contração' },
      { manobra: 'Teste de alongamento passivo (passive stretch)', interpretacao: 'Alonga fibras e reduz espasmo (teste diagnóstico)' },
    ],

    instrumentos: ['peg', 'phq9'],

    examesComplementares: [
      { exame: 'Ultrassom de partes moles', indicacao: 'Se massa não palpável ou dúvida diagnóstica', prioridade: 'condicional' },
      { exame: 'RM se suspeita de miosite ou compressão neural', indicacao: 'Déficit neurológico ou falha terapêutica', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g 6/6h SN', nota: 'Analgésico base' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h por 7-10 dias', nota: 'Se componente inflamação' },
      ],
      segundaLinha: [
        { doseId: 'ciclobenzaprina-5', nome: 'Ciclobenzaprina', posologia: '5-10mg à noite', nota: 'Miorrelaxante; preferir noite' },
        { doseId: 'tizanidina-2', nome: 'Tizanidina', posologia: '2-4mg 8/8h', nota: 'Alternativa a ciclobenzaprina' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h SN', nota: 'Se falha outras medidas' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'trigger-point', nome: 'Infiltração de trigger point', indicacao: 'Trigger point específico refratário a reabilitação', timing: '6-8 semanas após alongamento + fortalecimento' },
      { bloqueioId: 'bloqueio-nervo-inguinal', nome: 'Bloqueio fascial do músculo (p.ex. sartório, psoas)', indicacao: 'Algia miofascial refratária de grandes músculos', timing: 'Condicional' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Liberação miofascial, alongamento + fortalecimento', urgencia: 'eletivo' },
      { especialidade: 'Terapia ocupacional', indicacao: 'Ergonomia e reajuste postural', urgencia: 'eletivo' },
      { especialidade: 'Psicologia', indicacao: 'Se comorbidade psicológica ou cronificação', urgencia: 'eletivo' },
    ],

    evitar: [
      'Repouso absoluto (imobilização piora miofascial)',
      'Diagnóstico baseado apenas em dor; exige reprodução de sintoma',
      'Infiltração repetida sem reabilitação (risco de atrofia muscular)',
    ],

    naoFarmacologico: [
      'Alongamento progressivo do músculo afetado',
      'Fortalecimento dos músculos sinergistas',
      'Liberação miofascial com rolete/bola',
      'Correção postural e ergonomia',
      'Aquecimento prévio para facilitar alongamento',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'Redução de trigger point + melhora de ROM e força',
      criterioFalha: 'Sem resposta em 8 semanas → considerar infiltração',
      criterioEncaminhamento: 'Massa detectada ou déficit neurológico → investigação estrutural',
    },

    protocolosRelacionados: ['dor-miofascial'],
    bloqueiosRelacionados: ['trigger-point', 'bloqueio-nervo-inguinal'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'ciclobenzaprina-5', 'tizanidina-2', 'tramadol-50'],
  },

  // ─── 15. OSTEOARTRITE ────────────────────────────────
  {
    id: 'osteoartrite',
    diagnostico: 'Osteoartrite (artrosa)',
    cid10: ['M19'],
    mecanismo: 'nociceptivo',

    redFlags: [
      { descricao: 'Edema articular quente + febre', acao: 'Descartar artrite séptica (artrocentese)', urgencia: 'urgente' },
      { descricao: 'Artrite poliarticular simétrica bilateral + rigidez matinal', acao: 'Descartar AR (fator reumatoide, anti-CCP)', urgencia: 'urgente' },
      { descricao: 'Progressão rápida com deformidade em semanas', acao: 'Investigar doença sistêmica/autoimune', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Palpação articular (joelho, quadril, mão)', interpretacao: 'Dor à movimentação, deformidade (Heberden/Bouchard na mão)' },
      { manobra: 'Teste de ROM + crepitação', interpretacao: 'Crepitação óssea característica' },
      { manobra: 'Teste de instabilidade (joelho: gaveta anterior/posterior)', interpretacao: 'Pode haver lassidão ligamentar associada' },
    ],

    instrumentos: ['peg', 'odi'],

    examesComplementares: [
      { exame: 'Radiografia simples dos ossos acometidos (AP + perfil)', indicacao: 'Sempre; mostra degeneração articular, osteófitos', prioridade: 'sempre' },
      { exame: 'RM se dúvida diagnóstica ou lesão concomitante de menisco/ligamentos', indicacao: 'Joelho: suspeita de lesão meniscal ou ligamentar', prioridade: 'condicional' },
      { exame: 'Fator reumatoide + anti-CCP se artrite poliarticular', indicacao: 'Descartar AR', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g 6/6h, máx 4g/dia', nota: 'Primeira linha; seguro em longa duração' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h por períodos curtos (< 4 semanas)', nota: 'AINE de primeira escolha se não contraindicado' },
      ],
      segundaLinha: [
        { doseId: 'celecoxibe-200', nome: 'Celecoxibe', posologia: '200mg/dia ou 100mg 12/12h', nota: 'Inibidor seletivo COX-2; pode ser duração prolongada' },
        { doseId: 'glucosamina-sulfato', nome: 'Glucosamina sulfato', posologia: '1500mg/dia em 3 doses', nota: 'Sintomático lento; eficácia modesta' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h SN', nota: 'Se AINE contraindicado e dor severa' },
        { doseId: 'infiltracao-acido-hialuronico', nome: 'Ácido hialurônico intra-articular', posologia: 'Série de 3-5 infiltrações semanais', nota: 'Condicional; efeito sintomático de 3-6 meses' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'infiltracao-joelho', nome: 'Infiltração intra-articular (corticoides ou ácido hialurônico)', indicacao: 'Derrame articular + falha farmacológica', timing: '6-8 semanas de terapia farmacológica' },
      { bloqueioId: 'infiltracao-subacromial', nome: 'Infiltração subacromial (ombro)', indicacao: 'Osteoartrite acromioclavicular/glenoumeral', timing: 'Condicional' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Fortalecimento muscular + amplitude de movimento', urgencia: 'eletivo' },
      { especialidade: 'Ortopedia', indicacao: 'Consideração de artroplastia se falha conservadora', urgencia: 'eletivo' },
      { especialidade: 'Reumatologia', indicacao: 'Se suspeita de AR ou doença sistêmica', urgencia: 'eletivo' },
    ],

    evitar: [
      'AINE contínuo sem proteção gástrica (risco GI em > 65 anos)',
      'Imobilização prolongada (piora rigidez)',
      'Sobrepeso (aumenta carga articular)',
    ],

    naoFarmacologico: [
      'Fortalecimento muscular periarticular (quadríceps se joelho)',
      'Perda de peso (reduz carga em joelho/quadril)',
      'Terapia quente antes de exercício',
      'Uso de órtese/cinto conforme necessário',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'NRS redução, melhora funcional (caminhada, escadas)',
      criterioFalha: 'Dor incapacitante sem resposta → considerar procedimento/cirurgia',
      criterioEncaminhamento: 'Deterioração rápida ou suspeita de AR → reumatologia',
    },

    protocolosRelacionados: ['osteoartrite'],
    bloqueiosRelacionados: ['infiltracao-joelho', 'infiltracao-subacromial'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'celecoxibe-200', 'tramadol-50'],
  },

  // ─── 16. DOR NO OMBRO ───────────────────────────────
  {
    id: 'dor-ombro',
    diagnostico: 'Dor crônica de ombro',
    cid10: ['M75', 'M75.0', 'M75.1', 'M75.2', 'M75.3', 'M19.0'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Dor noturna progressiva + perda ponderal involuntária', acao: 'Investigar causa tumoral/infecciosa (RM + labs: VHS, PCR, hemograma)', urgencia: 'urgente' },
      { descricao: 'Febre + dor articular aguda + sinais flogísticos', acao: 'Descartar artrite séptica — punção articular + hemocultura', urgencia: 'emergencia' },
      { descricao: 'Trauma de alta energia com deformidade óbvia', acao: 'Radiografia urgente para descartar fratura/luxação', urgencia: 'emergencia' },
      { descricao: 'Déficit neurológico motor progressivo (drop arm, paralisia deltóide)', acao: 'RM ombro urgente para avaliar rotura massiva do manguito ou lesão nervosa', urgencia: 'urgente' },
      { descricao: 'Irradiação cervical + parestesia dermatomal C5-C6', acao: 'Investigar radiculopatia cervical (RM coluna cervical + ENMG)', urgencia: 'urgente' },
      { descricao: 'Dor de ombro + hemiparesia/espasticidade (pós-AVC)', acao: 'Avaliação multidisciplinar — considerar SSNB para reabilitação', urgencia: 'eletivo' },
    ],

    exameFisico: [
      { manobra: 'Teste de Jobe (supraespinhoso)', interpretacao: 'Fraqueza/dor em abdução 90° com rotação interna: lesão supraespinhoso' },
      { manobra: 'Teste de Neer (impacto subacromial)', interpretacao: 'Dor ao elevar passivamente em flexão: síndrome de impacto' },
      { manobra: 'Teste de Hawkins-Kennedy', interpretacao: 'Dor em rotação interna forçada a 90° flexão: impacto subacromial' },
      { manobra: 'Teste de Gerber/Lift-off (subescapular)', interpretacao: 'Incapacidade de afastar mão das costas: lesão subescapular' },
      { manobra: 'Teste de O Brien (cross-body)', interpretacao: 'Dor em adução cruzada: patologia acromioclavicular' },
      { manobra: 'Arco doloroso (60-120°)', interpretacao: 'Dor no arco médio: síndrome de impacto ou lesão do manguito' },
      { manobra: 'Drop arm test', interpretacao: 'Incapacidade de manter abdução 90°: rotura extensa do manguito' },
      { manobra: 'Amplitude de movimento passiva vs ativa', interpretacao: 'Perda ativa > passiva: manguito. Perda global (ativa=passiva): capsulite adesiva' },
      { manobra: 'Rotação externa passiva com cotovelo junto ao corpo', interpretacao: 'Restrição marcante: capsulite adesiva (frozen shoulder)' },
    ],

    instrumentos: ['spadi', 'peg', 'dn4', 'phq9'],

    examesComplementares: [
      { exame: 'Radiografia ombro AP + lateral + axial', indicacao: 'Triagem inicial: OA, calcificação, fraturas, artrose AC', prioridade: 'condicional' },
      { exame: 'Ultrassom ombro', indicacao: 'Avaliação dinâmica do manguito rotador (sensibilidade 55-95% para roturas)', prioridade: 'condicional' },
      { exame: 'RM ombro', indicacao: 'Suspeita de rotura massiva, lesão labral, capsulite refratária ou dúvida diagnóstica', prioridade: 'condicional' },
      { exame: 'ENMG de MMSS', indicacao: 'Diferenciar radiculopatia cervical vs neuropatia periférica (axilar, supraescapular)', prioridade: 'condicional' },
      { exame: 'Raio-X coluna cervical', indicacao: 'Se irradiação cervical para descartar causa cervicogênica', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g VO 6/6h SN', nota: 'Analgésico base, sem efeito anti-inflamatório' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg VO 8/8h por 10-14 dias', nota: 'AINE para fase inflamatória. Associar IBP se uso >7 dias' },
        { doseId: 'naproxeno-500', nome: 'Naproxeno', posologia: '500mg VO 12/12h por 10-14 dias', nota: 'Alternativa ao ibuprofeno — meia-vida longa, 2 doses/dia' },
      ],
      segundaLinha: [
        { doseId: 'ciclobenzaprina-5', nome: 'Ciclobenzaprina', posologia: '5-10mg à noite por até 3 semanas', nota: 'Se espasmo muscular periarticular. Não usar >3 semanas' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia ×2 semanas → 60mg/dia', nota: 'Se componente neuropático/nociplástico ou dor crônica >3 meses com humor deprimido' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite', nota: 'Alternativa à duloxetina se dor noturna predominante + insônia. Evitar se >75 anos' },
      ],
      terceiraLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 150-300mg/dia', nota: 'Se DN4 ≥4 (componente neuropático confirmado). Controlada Portaria 344/98' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h SN, máx 400mg/dia', nota: 'Dor refratária grave. Uso criterioso e por tempo limitado. Receituário B2' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'supraescapular', nome: 'Bloqueio do nervo supraescapular (SSNB)', indicacao: '1ª ESCOLHA para dor articular de ombro. Capsulite adesiva: meta-análise 8 RCTs (n=452) — SSNB superior à IA para dor 3-12 sem (SMD 0.49-1.68) e SPADI 12 sem. Manguito: RCT Constant-Murley 57.6 vs 44.6 em 12 sem. Duração 3 sem–6 meses. Evidência MODERADA', timing: '4-8 semanas se falha conservadora. Repetir conforme resposta (intervalo mínimo 4 sem)' },
      { bloqueioId: 'infiltracao-subacromial', nome: 'Infiltração subacromial', indicacao: 'Síndrome de impacto/bursite. Reduz dor em repouso; pode falhar em dor em movimento. Adicionar SSNB melhora dor em movimento + função + sono (estudo prospectivo). AAOS: múltiplas infiltrações podem comprometer manguito. Evidência MODERADA', timing: '4-6 semanas após conservador. Máx 3/ano. Se falhar → SSNB' },
      { bloqueioId: 'infiltracao-intraarticular-ombro', nome: 'Infiltração intra-articular glenoumeral', indicacao: 'Capsulite fase dolorosa, OA glenoumeral. Funciona, mas meta-análise mostra SSNB superior em 3-12 sem. ⚠ NUNCA infusão contínua de AL (condrólise). AAOS: ácido hialurônico sem benefício; PRP não recomendado. Evidência MODERADA (inferior ao SSNB em capsulite)', timing: '6-8 semanas. Máx 3-4/ano. Considerar SSNB se falhar' },
      { bloqueioId: 'prf-supraescapular', nome: 'Radiofrequência pulsada do supraescapular (PRF)', indicacao: 'Dor refratária após bloqueios diagnósticos com resposta transitória. PRF <42°C, neuromoduladora (não ablativa). Alívio 3-6 meses em estudos. RCT: PRF vs bloqueio+corticoide → resultados semelhantes em 3 meses. Evidência BAIXA-MODERADA', timing: 'Após 2+ bloqueios diagnósticos positivos. Repetível se boa resposta prévia' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Base do tratamento: fortalecimento do manguito, mobilidade glenoumeral, exercício terapêutico (evidência alta AAOS)', urgencia: 'eletivo' },
      { especialidade: 'Ortopedia', indicacao: 'Rotura massiva do manguito + perda funcional, OA avançada para considerar artroplastia, falha conservador >6 meses', urgencia: 'eletivo' },
      { especialidade: 'Reumatologia', indicacao: 'Suspeita de artrite inflamatória, capsulite adesiva bilateral, ou doença sistêmica associada', urgencia: 'eletivo' },
      { especialidade: 'Neurologia/Neurofisiologia', indicacao: 'Suspeita de neuropatia do supraescapular, síndrome de Parsonage-Turner, radiculopatia cervical', urgencia: 'eletivo' },
      { especialidade: 'Psicologia/TCC', indicacao: 'Dor crônica >6 meses com catastrofização, cinesiofobia ou humor deprimido (PCDT 2024)', urgencia: 'eletivo' },
    ],

    evitar: [
      'Imobilização prolongada (piora capsulite/frozen shoulder)',
      'Exercício agressivo na fase aguda inflamatória',
      'Infiltração sem diagnóstico definido',
      'Múltiplas infiltrações com corticoide no mesmo local (AAOS: risco de comprometer integridade do manguito/reparo)',
      'Infusão contínua intra-articular de anestésico local (risco de condrólise glenoumeral — evidência forte)',
      'Ácido hialurônico intra-articular em OA glenoumeral (AAOS: sem benefício, recomendação forte contra)',
      'PRP/biológicos injetáveis como tratamento padrão (AAOS: evidência insuficiente)',
      'Opioides de longa duração para dor crônica musculoesquelética de ombro (PCDT: parcimônia)',
    ],

    naoFarmacologico: [
      'Educação + autogerenciamento: entender diagnóstico, expectativas e curso natural',
      'Exercício terapêutico supervisionado: fortalecimento do manguito (Codman, banda elástica, rotadores) — evidência alta (AAOS)',
      'Fisioterapia por fase: capsulite → mobilização suave na fase dolorosa, alongamento progressivo na fase de rigidez',
      'Terapia manual (mobilização articular) como adjunto à cinesioterapia',
      'Crioterapia na fase aguda/inflamatória; calor superficial na fase crônica/rigidez',
      'TENS como adjuvante (efeito modesto, depende de parâmetros e adesão)',
      'Acupuntura (PCDT 2024: pode integrar abordagem multimodal)',
      'Ergonomia: postura, adaptação de atividades laborais e de vida diária',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'Redução ≥30% dor (NRS) + melhora funcional (SPADI) + adesão à fisioterapia',
      criterioFalha: 'Sem resposta conservadora em 8-12 semanas → considerar procedimento (SSNB/infiltração). Sem resposta a bloqueios → PRF/cirurgia',
      criterioEncaminhamento: 'Rotura massiva do manguito + perda funcional → ortopedia. OA avançada refratária → artroplastia. Falha multimodal >6 meses → centro de dor',
    },

    protocolosRelacionados: ['dor-ombro'],
    bloqueiosRelacionados: ['supraescapular', 'infiltracao-subacromial', 'infiltracao-intraarticular-ombro', 'prf-supraescapular'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'naproxeno-500', 'ciclobenzaprina-5', 'duloxetina-30', 'amitriptilina-10', 'pregabalina-75', 'tramadol-50', 'triancinolona-40', 'dexametasona-4', 'levobupivacaina-05', 'ropivacaina-075'],
  },

  // ─── 17. SÍNDROME DO PIRIFORME ────────────────────────
  {
    id: 'sindrome-piriforme',
    diagnostico: 'Síndrome do piriforme',
    cid10: ['G57.0'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Déficit motor progressivo (fraqueza, atrofia)', acao: 'Investigar compressão ciática (RM pelve)', urgencia: 'urgente' },
      { descricao: 'Massa palpável na região glútea', acao: 'Descartar tumor (RM pelve)', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Teste de Pace (abdução da coxa contra resistência em posição prona)', interpretacao: 'Dor na região glútea sugere piriforme' },
      { manobra: 'Teste de Beatty (flexão do joelho com perna em abdução/rotação interna em posição lateral)', interpretacao: 'Dor reproduz compressão de nervo ciático' },
      { manobra: 'Teste de Freiberg (rotação interna forçada em coxa)', interpretacao: 'Dor na região glútea' },
      { manobra: 'Palpação direta do piriforme (glúteo máximo)', interpretacao: 'Dor à palpação profunda' },
    ],

    instrumentos: ['peg', 'dn4'],

    examesComplementares: [
      { exame: 'RM pelve com sequência neurogênica', indicacao: 'Dúvida diagnóstica ou déficit motor', prioridade: 'condicional' },
      { exame: 'ENMG de MMII', indicacao: 'Dúvida entre síndrome piriforme e radiculopatia S1', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g 6/6h SN', nota: 'Analgésico base' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h por 10-14 dias', nota: 'AINE para inflamação' },
      ],
      segundaLinha: [
        { doseId: 'ciclobenzaprina-5', nome: 'Ciclobenzaprina', posologia: '5-10mg à noite', nota: 'Miorrelaxante para espasmo glúteo' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h', nota: 'Se falha conservadora' },
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h se componente neuropático', nota: 'Se irradiação em ciática' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'hidrodisseccao-ciatico', nome: 'Bloqueio do piriforme (infiltração ecoguidada do músculo)', indicacao: 'Diagnóstico confirmado + falha conservadora 6-8 semanas', timing: 'Após reabilitação sem resposta' },
      { bloqueioId: 'hidrodisseccao-ciatico', nome: 'Hidrodissecção do nervo ciático', indicacao: 'Algia refratária com compressão estrutural', timing: 'Condicional' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia', indicacao: 'Alongamento do piriforme + fortalecimento glúteo', urgencia: 'eletivo' },
      { especialidade: 'Cirurgia (se rotura muscular)', indicacao: 'Raríssimo; traumatismo fechado com laceração completa', urgencia: 'eletivo' },
    ],

    evitar: [
      'Diagnóstico sem testes provocativos específicos (muita sobrediagnose)',
      'Confundir com radiculopatia S1 (exame físico diferencia)',
      'Repouso absoluto (piora piriforme encurtado)',
    ],

    naoFarmacologico: [
      'Alongamento gentil do piriforme (figura 4, alongamento glúteo)',
      'Fortalecimento glúteo (exercício clamshell, ponte)',
      'Rolete de miofascia para liberação',
      'Correção postural (evitar posição sentada prolongada)',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'Redução de dor, melhora de testes provocativos',
      criterioFalha: 'Sem resposta em 8 semanas → considerar bloqueio',
      criterioEncaminhamento: 'Massa ou déficit motor → investigação com RM',
    },

    protocolosRelacionados: ['sindrome-piriforme'],
    bloqueiosRelacionados: ['hidrodisseccao-ciatico'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'ciclobenzaprina-5', 'tramadol-50', 'pregabalina-75'],
  },

  // ─── 18. NEUROPATIA DIABÉTICA ──────────────────────
  {
    id: 'neuropatia-diabetica',
    diagnostico: 'Neuropatia diabética',
    cid10: ['G63.2'],
    mecanismo: 'neuropatico',

    redFlags: [
      { descricao: 'Úlcera de pé diabético com sinais de infecção (calor, rubor, edema, drenagem)', acao: 'Hemograma, cultura, radiografia (descartar osteomielite)', urgencia: 'urgente' },
      { descricao: 'Necroses ou gangrena', acao: 'Avaliação vascular urgente (angiografia/doppler)', urgencia: 'urgente' },
      { descricao: 'Dor neuropática severa com impacto funcional crítico e risco suicida', acao: 'Suporte psiquiátrico urgente', urgencia: 'emergencia' },
    ],

    exameFisico: [
      { manobra: 'Teste de monofilamento 10g', interpretacao: 'Incapacidade de sentir em > 4 pontos = neuropatia severa' },
      { manobra: 'Teste de vibração (diapasão 128Hz)', interpretacao: 'Perda em primeiros dedos = neuropatia' },
      { manobra: 'Teste de temperatura (haste quente/fria)', interpretacao: 'Perda de diferenciação térmica' },
      { manobra: 'Inspeção de pés (úlceras, deformidades, ressecamento)', interpretacao: 'Risco úlcera se neuropatia + deformidade' },
    ],

    instrumentos: ['dn4', 'peg', 'phq9', 'pcs-bp'],

    examesComplementares: [
      { exame: 'ENMG de MMII', indicacao: 'Confirmar neuropatia periférica vs radiculopatia', prioridade: 'condicional' },
      { exame: 'Hemoglobina glicosilada (A1c)', indicacao: 'Avaliação de controle glicêmico como preditor de progressão', prioridade: 'sempre' },
      { exame: 'Radiografia pé se úlcera ou deformidade', indicacao: 'Descartar osteomielite', prioridade: 'condicional' },
      { exame: 'Doppler arterial de MMII se suspeita de isquemia', indicacao: 'Claudicação ou dor em repouso', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular até 300mg/dia', nota: 'Gold standard para neuropatia diabética (NNT 5-6)' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia × 7d, depois 60mg/dia', nota: 'Alternativa de igual eficácia (NNT 6)' },
      ],
      segundaLinha: [
        { doseId: 'gabapentina-100', nome: 'Gabapentina', posologia: '300mg TID, titular até 3600mg/dia', nota: 'Se intolerância a pregabalina' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite, titular até 75mg', nota: 'Se depressão associada' },
        { doseId: 'lidocaina-patch-5', nome: 'Patch lidocaína 5%', posologia: '1-3 patches × 12h/dia', nota: 'Para alodinia focal localizada' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h SN', nota: 'Se falha gabapentinoides' },
        { doseId: 'alfa-lipoico', nome: 'Ácido alfa-lipóico IV', posologia: '600mg IV em injeção IV lenta', nota: 'Dados emergentes; uso investigacional' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'trigger-point', nome: 'Infiltração de trigger point se componente miofascial', indicacao: 'Dor somática concomitante', timing: 'Condicional' },
    ],

    encaminhamentos: [
      { especialidade: 'Endocrinologia', indicacao: 'Otimização de controle glicêmico (A1c < 7%)', urgencia: 'urgente' },
      { especialidade: 'Podiatria / Cirurgia vascular', indicacao: 'Úlcera, deformidade, ou sinais de isquemia', urgencia: 'urgente' },
      { especialidade: 'Fisioterapia', indicacao: 'Exercício + educação para cuidados de pés', urgencia: 'eletivo' },
      { especialidade: 'Psicologia (TCC)', indicacao: 'PHQ-9 ≥ 10 ou catastrofização', urgencia: 'eletivo' },
    ],

    evitar: [
      'Negligência de controle glicêmico (piora progressão)',
      'Falta de educação sobre cuidados de pés',
      'Imobilização prolongada (atrofia muscular)',
    ],

    naoFarmacologico: [
      'Educação estruturada sobre cuidados de pés (inspeção diária, hidratação)',
      'Exercício aeróbico regular (caminhada supervisionada)',
      'Controle rigoroso da glicemia (A1c < 7%)',
      'Tratamento de comorbidades (TA, dislipidemia)',
      'Psicoeducação e TCC se sintomas depressivos',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'Redução de dor ≥ 50%, melhora funcional, A1c em target',
      criterioFalha: 'Progressão ou úlcera → avaliação vascular urgente',
      criterioEncaminhamento: 'Úlcera, gangrena, ou isquemia → cirurgia/angiologia urgente',
    },

    protocolosRelacionados: ['neuropatica'],
    bloqueiosRelacionados: ['trigger-point'],
    dosesRelacionadas: ['pregabalina-75', 'duloxetina-30', 'gabapentina-100', 'amitriptilina-10', 'lidocaina-patch-5', 'tramadol-50'],
  },

  // ─── 19. ESTENOSE DO CANAL LOMBAR ────────────────────
  {
    id: 'estenose-canal',
    diagnostico: 'Estenose de canal lombar',
    cid10: ['M48.0'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Síndrome da cauda equina (retenção urinária + anestesia perineal + fraqueza bilateral)', acao: 'EMERGÊNCIA neurocirúrgica', urgencia: 'emergencia' },
      { descricao: 'Mielopatia cervical se estenose cervical (hiperreflexia + sinal de Babinski)', acao: 'RM cervical urgente + avaliação neurocirúrgica', urgencia: 'urgente' },
      { descricao: 'Claudicação com distâncias progressivamente menores (< 50m)', acao: 'Avaliação neurocirúrgica; considerar descompressão', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Claudicação vascular (dor em descanso vs claudicação neurogênica = dor apenas com atividade)', interpretacao: 'Claudicação neurogênica piora em extensão, melhora com flexão' },
      { manobra: 'Teste de extensão espinal passiva (paciente em pé, extensão progressiva)', interpretacao: 'Reproduz dor/claudicação em estenose' },
      { manobra: 'Teste de flexão espinal (alívio de dor)', interpretacao: 'Alívio com flexão é caracterísitco de estenose' },
      { manobra: 'Teste de Romberg + marcha tandem', interpretacao: 'Anormalidades sugerem envolvimento neurológico central' },
    ],

    instrumentos: ['peg', 'phq9', 'odi'],

    examesComplementares: [
      { exame: 'RM coluna lombossacra com sequência de deambulação se possível', indicacao: 'Sempre para confirmar estenose', prioridade: 'sempre' },
      { exame: 'Radiografia coluna lombar dinâmica (extensão/flexão)', indicacao: 'Avaliar espondilolestese associada', prioridade: 'condicional' },
      { exame: 'TC se contraindicação de RM', indicacao: 'Osso cortical; menos sensível para mole', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g 6/6h SN', nota: 'Analgésico de base' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h por 10-14 dias', nota: 'AINE curto prazo se inflamação' },
      ],
      segundaLinha: [
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '60mg/dia', nota: 'Se claudicação com impacto psicológico' },
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h', nota: 'Se componente radiculopático' },
      ],
      terceiraLinha: [
        { doseId: 'prednisona-30', nome: 'Prednisona', posologia: '30mg/dia por 5-7 dias', nota: 'Fase aguda com inflamação perineural' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg 6/6h SN', nota: 'Se claudicação severa' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'epidural-interlaminar', nome: 'Bloqueio epidural interlaminar', indicacao: 'Claudicação moderada refratária a conservador', timing: '6-8 semanas após terapia conservadora' },
      { bloqueioId: 'faceta-lombar', nome: 'Bloqueio facetário lombossacro', indicacao: 'Se componente facetário hipertofia associado', timing: 'Condicional' },
    ],

    encaminhamentos: [
      { especialidade: 'Neurocirurgia', indicacao: 'Claudicação severa ou síndrome cauda equina', urgencia: 'urgente' },
      { especialidade: 'Fisioterapia', indicacao: 'Exercício em flexão + fortalecimento abdominal', urgencia: 'eletivo' },
      { especialidade: 'Psicologia', indicacao: 'Se impacto psicossocial severo ou depressão', urgencia: 'eletivo' },
    ],

    evitar: [
      'Extensão espinal prolongada (piora claudicação)',
      'Repouso absoluto (fraqueza piora)',
      'Diagnóstico sem RM (muita sobrediagnose radiográfica)',
    ],

    naoFarmacologico: [
      'Exercício em flexão (caminhada curvada > caminhada reta)',
      'Fortalecimento abdominal e core',
      'Flexibilidade da coluna lombar',
      'Evitar extensão provocadora em atividades diárias',
    ],

    followUp: {
      intervaloSugerido: '4-6 semanas',
      criterioSucesso: 'Aumento distância de marcha, redução claudicação',
      criterioFalha: 'Claudicação progressiva < 50m → considerar descompressão cirúrgica',
      criterioEncaminhamento: 'Síndrome cauda equina → neurocirurgia emergencial',
    },

    protocolosRelacionados: ['estenose-canal'],
    bloqueiosRelacionados: ['epidural-interlaminar', 'faceta-lombar'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'duloxetina-30', 'pregabalina-75', 'prednisona-30', 'tramadol-50'],
  },

  // ─── 20. DOR ONCOLÓGICA ──────────────────────────────
  {
    id: 'dor-oncologica',
    diagnostico: 'Dor oncológica',
    cid10: ['R52'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Dor aguda intensa novo-aparecimento em paciente oncológico', acao: 'Investigar emergência (hemorragia, infecção, compressão medular)', urgencia: 'emergencia' },
      { descricao: 'Compressão medular (fraqueza bilateral + incontinência)', acao: 'RM urgente + neurocirurgia', urgencia: 'emergencia' },
      { descricao: 'Síndrome de Pancoast (invasão plexo braquial) com dor severa irradiada', acao: 'RM + planejamento terapêutico', urgencia: 'urgente' },
      { descricao: 'Depressão severa ou ideação suicida', acao: 'Suporte psiquiátrico urgente', urgencia: 'emergencia' },
    ],

    exameFisico: [
      { manobra: 'Avaliação completa do paciente + semiologia do primário', interpretacao: 'Localização e características da dor' },
      { manobra: 'Teste de força e sensibilidade de MMII se suspeita compressão medular', interpretacao: 'Deficit urgente → neurocirurgia' },
      { manobra: 'Palpação abdominal se dor abdominal/pelviana', interpretacao: 'Palpar massas, descartar emergência' },
    ],

    instrumentos: ['peg', 'phq9', 'pcs-bp', 'bpi'],

    examesComplementares: [
      { exame: 'RM coluna se suspeita compressão medular', indicacao: 'Dor com déficit neurológico ou sinal de alarme', prioridade: 'sempre' },
      { exame: 'TC/RM da região acometida se mudança de padrão de dor', indicacao: 'Progressão tumoral vs metástases vs complicação tratamento', prioridade: 'condicional' },
      { exame: 'Exames laboratoriais basais', indicacao: 'Função renal/hepática para dosificação segura', prioridade: 'sempre' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '1g 6/6h, máx 4g/dia', nota: 'Base analgésica; seguro em câncer' },
        { doseId: 'ibuprofeno-400', nome: 'Ibuprofeno', posologia: '400-600mg 8/8h', nota: 'Se inflamação; cuidado com função renal' },
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h SN', nota: 'Opioides fracos: tramadol ante morfina se dor leve-moderada' },
      ],
      segundaLinha: [
        { doseId: 'morfina-lp-30', nome: 'Morfina LP', posologia: '30mg 12/12h, titular conforme necessário', nota: 'Opioides fortes para dor moderada-severa' },
        { doseId: 'oxicodona-10', nome: 'Oxicodona', posologia: '10mg 12/12h, titular', nota: 'Alternativa se intolerância a morfina' },
        { doseId: 'fentanil-td-25', nome: 'Fentanil TDP', posologia: '25mcg 72h, titular', nota: 'Preferir se disgeusia/nauseia limitam VO' },
      ],
      terceiraLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h', nota: 'Adjuvante se dor neuropática (síndrome Pancoast, neuropatia quimio)' },
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-50mg à noite', nota: 'Se dor neuropática + depressão' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '60mg/dia', nota: 'Neuropatia por quimioterapia' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'epidural-transforaminal', nome: 'Bloqueio epidural', indicacao: 'Dor radicular por compressão tumoral', timing: 'Condicional conforme progressão' },
      { bloqueioId: 'bloqueio-simpatico-crps', nome: 'Bloqueio simpático (p.ex. celíaco para dor pancreática)', indicacao: 'Dor visceral refratária', timing: 'Último recurso' },
      { bloqueioId: 'rizotomia-radiofrequencia', nome: 'Rizotomia por radiofrequência', indicacao: 'Dor refratária em neuropatia por tumor', timing: 'Último recurso' },
    ],

    encaminhamentos: [
      { especialidade: 'Oncologia', indicacao: 'Coordenação de terapia antitumoral + manejo de dor', urgencia: 'urgente' },
      { especialidade: 'Psicologia (TCC + suporte existencial)', indicacao: 'Depressão, ansiedade, aceitação terminal', urgencia: 'urgente' },
      { especialidade: 'Paliativismo/Cuidados Paliativos', indicacao: 'Dor refratária ou paciente terminal', urgencia: 'urgente' },
      { especialidade: 'Neurocirurgia', indicacao: 'Compressão medular ou dor intratável com prognóstico > 6 meses', urgencia: 'urgente' },
    ],

    evitar: [
      'Subestimar impacto psicológico da dor oncológica',
      'Titulação lenta de opioides (pacientes não têm tempo)',
      'Privação de alívio por medo de "vício" (contexto paliativo)',
      'Falta de coordenação com oncologia',
    ],

    naoFarmacologico: [
      'Educação sobre expectativas realistas',
      'Terapia de aceitação e compromisso (ACT)',
      'Suporte psicossocial + espiritual',
      'Exercício leve conforme tolerância',
      'Planejamento antecipado de metas e desejos (valores)',
    ],

    followUp: {
      intervaloSugerido: '1-2 semanas',
      criterioSucesso: 'Redução de dor, melhora psicossocial, alinhamento com metas',
      criterioFalha: 'Dor refratária → procedimento ou escalada farmacológica',
      criterioEncaminhamento: 'Compressão medular → neurocirurgia emergencial; terminal → cuidados paliativos',
    },

    protocolosRelacionados: ['dor-oncologica'],
    bloqueiosRelacionados: ['epidural-transforaminal', 'bloqueio-simpatico-crps', 'rizotomia-radiofrequencia'],
    dosesRelacionadas: ['paracetamol-500', 'ibuprofeno-400', 'tramadol-50', 'morfina-lp-30', 'oxicodona-10', 'fentanil-td-25', 'pregabalina-75', 'amitriptilina-10', 'duloxetina-30'],
  },
  {
    id: 'dor-pelvica-cronica',
    diagnostico: 'Dor Pélvica Crônica',
    cid10: ['N94.1', 'R10.2'],
    mecanismo: 'misto',

    redFlags: [
      { descricao: 'Sangramento genital anormal pós-menopausa', acao: 'Descartar neoplasia ginecológica — USG + biópsia', urgencia: 'urgente' },
      { descricao: 'Massa pélvica com sinais sistêmicos (perda peso, febre)', acao: 'TC/RM urgente + encaminhar oncologia', urgencia: 'emergencia' },
      { descricao: 'Hematúria persistente sem infecção', acao: 'Cistoscopia + imagem — descartar neoplasia vesical', urgencia: 'urgente' },
      { descricao: 'Febre + dor pélvica aguda (suspeita DIP/abscesso)', acao: 'Hemograma, PCR, USG; antibioticoterapia + internação se necessário', urgencia: 'emergencia' },
      { descricao: 'Déficit neurológico progressivo (MMII, esfíncteres)', acao: 'RM coluna/pelve URGENTE — descartar compressão', urgencia: 'emergencia' },
      { descricao: 'Dor noturna progressiva com perda ponderal', acao: 'Investigar neoplasia; descartar doença óssea/retroperitoneal', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Palpação assoalho pélvico (elevador do ânus, obturador interno)', interpretacao: 'Dor/hipertonia = componente miofascial pélvico — encaminhar fisio pélvica' },
      { manobra: 'Teste de Carnett (tensão da parede abdominal)', interpretacao: 'Dor piora com contração = dor de parede abdominal (não visceral)' },
      { manobra: 'FABER/Patrick (quadril/sacroilíaca)', interpretacao: 'Positivo = avaliar SI/coxofemoral antes de assumir DPC visceral' },
      { manobra: 'Toque vaginal/retal com atenção a nódulos, dor em fundo de saco', interpretacao: 'Nódulo retovaginal = suspeita endometriose profunda; dor ligamento uterossacro' },
      { manobra: 'Mapeamento de trigger points (parede abdominal, perineal)', interpretacao: 'Trigger points reproduzem queixa = componente miofascial tratável' },
      { manobra: 'Avaliação neurológica perineal (sensibilidade S2-S4, reflexo bulbocavernoso)', interpretacao: 'Alteração = componente neuropático; considerar critérios de Nantes se pudendo' },
    ],

    instrumentos: ['dn4', 'phq9', 'gad7', 'peg', 'pcs_bp'],

    examesComplementares: [
      { exame: 'Urina tipo I + urocultura', indicacao: 'Descartar ITU em dor com sintomas urinários', prioridade: 'sempre' },
      { exame: 'β-hCG', indicacao: 'Mulher em idade fértil com dor pélvica', prioridade: 'sempre' },
      { exame: 'USG pélvica/transvaginal', indicacao: 'Suspeita ginecológica (endometriose, mioma, massa)', prioridade: 'sempre' },
      { exame: 'PCR IST (clamídia/gonococo)', indicacao: 'Se suspeita de DIP ou história de IST', prioridade: 'condicional' },
      { exame: 'RM pelve', indicacao: 'Endometriose profunda, dúvida diagnóstica ou pré-cirúrgico', prioridade: 'condicional' },
      { exame: 'Hemograma + VHS + PCR', indicacao: 'Se sinais inflamatórios/sistêmicos', prioridade: 'condicional' },
      { exame: 'Cistoscopia', indicacao: 'Suspeita de síndrome da dor vesical/Hunner — NÃO rotineira (EAU/AMB-SBU)', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'amitriptilina-10', nome: 'Amitriptilina', posologia: '10-25mg à noite, titular até 50mg', nota: 'EAU: recomendada (forte) em síndrome da dor vesical. Útil se dor+insônia' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '30mg/dia → 60mg/dia', nota: 'Se componente neuropático/nociplástico + humor. PCDT dor crônica inclui ISRSN' },
        { doseId: 'ibuprofeno-400', nome: 'AINE (ibuprofeno/naproxeno)', posologia: '400-600mg 8/8h por ciclos curtos', nota: 'ESHRE: pode ser oferecido para dor de endometriose (fraco). Curto prazo apenas' },
      ],
      segundaLinha: [
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75mg 12/12h, titular conforme resposta', nota: 'Se fenótipo neuropático confirmado (DN4≥4). ⚠ GaPP2: gabapentina falhou em DPC sem patologia' },
        { doseId: 'gabapentina-100', nome: 'Gabapentina', posologia: '300mg noite, titular lento', nota: '⚠ GaPP2 (ECR): SEM benefício em DPC sem patologia óbvia + mais EA. Só se neuropático CONFIRMADO' },
        { doseId: 'ciclobenzaprina-5', nome: 'Ciclobenzaprina', posologia: '5mg à noite', nota: 'Se componente miofascial + espasmo. Curto prazo' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50mg SN (exceção)', nota: '⚠ EAU/ACOG: opioides NÃO recomendados em DPC. Só exceção após avaliação multi + plano de monitorização' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'trigger-point', nome: 'Infiltração de trigger points (parede/assoalho)', indicacao: 'Dor miofascial com trigger points bem definidos', timing: 'Adjuvante à fisioterapia pélvica; não como tratamento isolado' },
      { bloqueioId: 'pudendo', nome: 'Bloqueio do nervo pudendo (diagnóstico/terapêutico)', indicacao: 'Suspeita de neuralgia pudenda (critérios de Nantes); dor perineal ao sentar', timing: 'Guiado por imagem (US/fluoro); valor diagnóstico incluso nos critérios de Nantes' },
      { bloqueioId: 'ganglio-impar', nome: 'Bloqueio do gânglio ímpar', indicacao: 'Dor perineal/coccígea/retal refratária', timing: 'Selecionados; evidência limitada em DPC benigna' },
      { bloqueioId: 'hipogastrico-superior', nome: 'Bloqueio plexo hipogástrico superior', indicacao: 'Dor visceral pélvica refratária', timing: 'Guiado por imagem; mais evidência em dor oncológica' },
    ],

    encaminhamentos: [
      { especialidade: 'Fisioterapia pélvica multimodal', indicacao: 'OBRIGATÓRIO — meta-análise: alta certeza de eficácia em DPC feminina', urgencia: 'eletivo' },
      { especialidade: 'Psicologia (TCC para dor + terapia sexual se dispareunia)', indicacao: 'Sofrimento psicológico, catastrofização, disfunção sexual associada', urgencia: 'eletivo' },
      { especialidade: 'Ginecologia', indicacao: 'Suspeita de endometriose/adenomiose; falha de hormonioterapia; indicação cirúrgica', urgencia: 'eletivo' },
      { especialidade: 'Urologia', indicacao: 'Dor vesical + LUTS persistente; suspeita Hunner; cistoscopia/instilações/botox', urgencia: 'eletivo' },
      { especialidade: 'Gastroenterologia/Coloproctologia', indicacao: 'Sinais de alarme GI; SII refratária; dor anorretal crônica', urgencia: 'eletivo' },
      { especialidade: 'Psiquiatria', indicacao: 'PHQ-9 ≥ 15, ideação suicida, abuso de substâncias', urgencia: 'urgente' },
      { especialidade: 'Centro especializado em dor pélvica', indicacao: 'Refratário a múltiplas linhas — EAU recomenda centro multidisciplinar', urgencia: 'eletivo' },
    ],

    evitar: [
      'Opioides como rotina em DPC — EAU/ACOG: não recomendados; risco > benefício',
      'Gabapentina em DPC sem patologia óbvia — GaPP2 (ECR): sem benefício + mais EA',
      'Adesiólise laparoscópica sem indicação específica — FEBRASGO: sem benefício em DPC',
      'LUNA (laparoscopic uterosacral nerve ablation) — sem evidência de eficácia',
      'Histerectomia "para tratar DPC" sem diagnóstico definido — risco de dor persistente',
      'Exames de imagem extensivos sem hipótese (gera ansiedade e sobretratamento)',
      'Escalar gabapentinoide indefinidamente sem benefício funcional',
      'Corticoides repetidos sem racional (sem eficácia em dor crônica pélvica)',
    ],

    naoFarmacologico: [
      'Fisioterapia pélvica multimodal — PILAR DO TRATAMENTO (alta certeza de evidência)',
      'Educação em neurofisiologia da dor + modelo biopsicossocial (EAU)',
      'TCC para dor crônica (benefício pequeno-moderado em síndromes de dor)',
      'Terapia sexual quando há dispareunia/disfunção sexual associada',
      'Exercício aeróbico progressivo (complementar à fisio pélvica)',
      'Manejo de sono como domínio-alvo (não sintoma secundário)',
      'Mindfulness/relaxamento/biofeedback do assoalho pélvico',
      'Hormonioterapia em endometriose (COC contínuo, progestagênio, DIU-LNG) — ESHRE 1ª linha',
    ],

    followUp: {
      intervaloSugerido: '6-8 semanas (ajuste por fenótipo)',
      criterioSucesso: 'PEG caiu ≥ 2 pontos + melhora funcional (sexo/trabalho/sono) + adesão ao plano',
      criterioFalha: 'Sem melhora em 12 semanas com boa adesão → reconfirmar fenótipo + checar hipertonia assoalho e humor/sono',
      criterioEncaminhamento: 'Refratário após 2-3 ajustes → centro especializado multidisciplinar; PHQ-9 ≥ 15 → psiquiatria',
    },

    protocolosRelacionados: ['nocioplastica'],
    bloqueiosRelacionados: ['trigger-point', 'pudendo', 'ganglio-impar', 'hipogastrico-superior'],
    dosesRelacionadas: ['amitriptilina-10', 'duloxetina-30', 'pregabalina-75', 'ibuprofeno-400'],
  },

  // ─── DOR CRÔNICA DE JOELHO ────────────────────────────
  {
    id: 'dor-joelho-cronica',
    diagnostico: 'Dor Crônica de Joelho',
    cid10: ['M17.1', 'M17.9', 'M25.561'],
    mecanismo: 'nociceptivo',

    redFlags: [
      { descricao: 'Artrite séptica: febre + joelho quente/edemaciado + impossibilidade de carga', acao: 'Artrocentese + cultura + hemograma urgente. Encaminhar emergência', urgencia: 'emergencia' },
      { descricao: 'Fratura aguda: trauma + deformidade + incapacidade súbita de carga', acao: 'Radiografia urgente + avaliação ortopédica', urgencia: 'emergencia' },
      { descricao: 'Síndrome compartimental: dor desproporcional + tensão + dor à extensão passiva', acao: 'Medir pressão intracompartimental urgente', urgencia: 'emergencia' },
      { descricao: 'Tumor ósseo: dor noturna persistente + perda de peso + massa palpável', acao: 'RM urgente + avaliação oncológica', urgencia: 'urgente' },
      { descricao: 'Trava verdadeira: bloqueio mecânico real do arco completo de movimento', acao: 'RM para menisco + referência ortopédica', urgencia: 'urgente' },
      { descricao: 'Déficit neurológico progressivo: pé caído, hipoestesia dermatômica nova', acao: 'ENMG + avaliação neurológica', urgencia: 'urgente' },
    ],

    exameFisico: [
      { manobra: 'Teste de McMurray (menisco)', interpretacao: 'Clique durante rotação: sugestivo de lesão meniscal' },
      { manobra: 'Teste de Apley (menisco)', interpretacao: 'Dor ao rodar tíbia com joelho flexionado' },
      { manobra: 'Gaveta anterior/posterior (LCA/LCP)', interpretacao: 'Gaveta anterior > 5mm: sugestivo de LCA' },
      { manobra: 'Teste de Lachman (LCA)', interpretacao: 'Sensibilidade 85% para LCA' },
      { manobra: 'Varo/valgo estresse (ligamentos colaterais)', interpretacao: 'Lassidão ligamentar' },
      { manobra: 'Palpação: interlinha, facetas patelares, tendão patelar', interpretacao: 'Localizar fonte de dor' },
      { manobra: 'Sinal da tecla/onda (derrame)', interpretacao: 'Presença de hemartrose/derrame sinovial' },
      { manobra: 'TUG (Timed Up and Go) — baseline funcional', interpretacao: 'Avalia mobilidade, equilíbrio, risco de queda' },
    ],

    instrumentos: ['peg', 'phq9', 'pcs_bp', 'dn4'],

    examesComplementares: [
      { exame: 'Radiografia de joelho (AP + perfil + axial patela)', indicacao: 'Sempre — avalia degeneração (Kellgren-Lawrence), osteófitos', prioridade: 'sempre' },
      { exame: 'Ultrassom articular', indicacao: 'Avalia derrame, Baker, sinovite, corpo livre', prioridade: 'condicional' },
      { exame: 'RM joelho', indicacao: 'Se dúvida meniscal/ligamentar, necrose avascular, ou achado incidental em US', prioridade: 'condicional' },
      { exame: 'Hemograma + VHS + PCR + ácido úrico', indicacao: 'Se suspeita inflamatória ou gota', prioridade: 'condicional' },
      { exame: 'Líquido sinovial (celularidade, cristais, cultura)', indicacao: 'Se derrame inexplicado ou febre', prioridade: 'condicional' },
    ],

    farmacologia: {
      primeiraLinha: [
        { doseId: 'diclofenaco-topico', nome: 'Diclofenaco tópico', posologia: '1% gel/pomada, 3-4x/dia no joelho', nota: 'Primeira escolha — menor risco sistêmico vs oral. NNT ~6 para OA' },
        { doseId: 'cetoprofeno-topico', nome: 'Cetoprofeno tópico', posologia: 'Gel 2-3x/dia', nota: 'Alternativa tópica, similar eficácia' },
        { doseId: 'paracetamol-500', nome: 'Paracetamol', posologia: '500-1000mg 6/6h', nota: 'Benefício limitado em OA — usar como complemento, não monoterapia. Máx 4g/dia' },
      ],
      segundaLinha: [
        { doseId: 'celecoxibe-200', nome: 'Celecoxibe', posologia: '200mg/dia', nota: 'AINE oral se tópico insuficiente. Avaliar risco CV/GI/renal' },
        { doseId: 'naproxeno-500', nome: 'Naproxeno', posologia: '500mg 12/12h', nota: 'Menor risco CV entre AINEs orais. Associar IBP se risco GI' },
        { doseId: 'duloxetina-30', nome: 'Duloxetina', posologia: '60mg/dia', nota: 'Evidência em OA joelho (meta-análise 2021). Útil se componente central/humor/sono' },
      ],
      terceiraLinha: [
        { doseId: 'tramadol-50', nome: 'Tramadol', posologia: '50-100mg 6/6h SN', nota: 'Opioide fraco — usar com cautela e por tempo limitado. Risco dependência' },
        { doseId: 'pregabalina-75', nome: 'Pregabalina', posologia: '75-150mg/dia', nota: 'Se fenótipo neuropático (ramo safeno) ou sensibilização central' },
      ],
    },

    procedimentos: [
      { bloqueioId: 'genicular-knee-rf', nome: 'Ablação por radiofrequência genicular', indicacao: 'OA refratária (Kellgren-Lawrence II-IV) + bloqueio diagnóstico positivo (≥50%)', timing: 'Após falha de ≥3 meses de conservador. NNT≈3 para ≥50% alívio em 6m (Chen 2020)' },
      { bloqueioId: 'infiltracao-joelho', nome: 'Infiltração intra-articular joelho', indicacao: 'Flare agudo com derrame (corticoides curto) — ATENÇÃO: CONITEC não recomenda CS IA rotineiro', timing: 'Uso pontual, não repetir cronicamente (risco condral McAlindon 2017)' },
      { bloqueioId: 'nervo-geniculado', nome: 'Bloqueio genicular diagnóstico/terapêutico', indicacao: 'Ponte para reabilitação. Pré-RFA obrigatório', timing: 'Antes de RFA ou como janela terapêutica (2-4 semanas)' },
    ],

    encaminhamentos: [
      { especialidade: 'Ortopedia', indicacao: 'Kellgren-Lawrence III-IV com falha conservadora; instabilidade ligamentar; trava verdadeira; indicação artroplastia/osteotomia', urgencia: 'eletivo' },
      { especialidade: 'Reumatologia', indicacao: 'Suspeita artrite inflamatória sistêmica (AR, gota, psoríase)', urgencia: 'eletivo' },
      { especialidade: 'Fisioterapia', indicacao: 'TODOS os casos — exercício supervisionado é core do tratamento', urgencia: 'eletivo' },
      { especialidade: 'Nutrição', indicacao: 'IMC ≥ 25 — meta ≥7% perda peso para impacto funcional', urgencia: 'eletivo' },
      { especialidade: 'Psicologia/TCC', indicacao: 'PCS elevado ou componente depressivo (PHQ-9 ≥ 10)', urgencia: 'eletivo' },
    ],

    evitar: [
      'Artroscopia para OA degenerativa sem trava verdadeira — sem benefício (recomendação FORTE contra)',
      'Infiltração IA repetida crônica com corticosteroide — dano condral (McAlindon 2017)',
      'Ácido hialurônico IA como rotina — AAOS contra uso rotineiro; CONITEC não recomenda',
      'PRP sem padronização e sem discussão honesta de evidência com paciente',
      'Terapias celulares (MSC/BMAC) fora de protocolo pesquisa — ACR contra',
      'Opioide forte como terapia longo prazo para OA',
    ],

    naoFarmacologico: [
      'Exercício terapêutico supervisionado — evidência forte; core de TODAS diretrizes',
      'Perda de peso ≥7% se sobrepeso/obesidade — network meta-analysis 2025 mostra impacto funcional significativo',
      'TENS como adjuvante — reduz dor e melhora marcha (revisão 2022)',
      'Órteses de descarga (medial unloader brace se OA medial)',
      'Terapia cognitivo-comportamental — se sensibilização central ou catastrofização',
      'Educação + autoeficácia + metas funcionais graduais',
    ],

    followUp: {
      intervaloSugerido: '4-8 semanas (core), 2-4 semanas (pós-GNB), 6 semanas (pós-RFA, depois 3m, 6m)',
      criterioSucesso: 'NRS redução, WOMAC/PEG melhora, TUG melhorado, adesão exercício mantida',
      criterioFalha: 'Sem resposta após 12 semanas de conservador com boa adesão → reavalia fenótipo + considerar procedimento',
      criterioEncaminhamento: 'KL III-IV refratário → ortopedia; PHQ-9 ≥ 15 → psiquiatria; resposta boa pós-RFA mas recorrência em 6-18m → pode repetir',
    },

    protocolosRelacionados: ['dor-joelho-cronica', 'osteoartrite'],
    bloqueiosRelacionados: ['genicular-knee-rf', 'infiltracao-joelho', 'nervo-geniculado'],
    dosesRelacionadas: ['diclofenaco-topico', 'cetoprofeno-topico', 'paracetamol-500', 'celecoxibe-200', 'naproxeno-500', 'duloxetina-30', 'tramadol-50', 'pregabalina-75'],
  },
];

/** Returns a lightweight list of all diagnoses for autocomplete/selectors */
export function getAllDiagnoses(): { id: string; diagnostico: string; mecanismo: string; cid10: string[] }[] {
  return condutasData.map(c => ({ id: c.id, diagnostico: c.diagnostico, mecanismo: c.mecanismo, cid10: c.cid10 }));
}
