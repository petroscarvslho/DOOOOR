# REFATORAÇÃO DOR v3 — Assistente Clínico de Dor

## Visão Geral

**De:** Prontuário eletrônico com 82 campos manuais em 7 stages
**Para:** Assistente clínico diagnosis-driven com roteiro automático + PDF

### Fluxo Novo (Consulta Inicial)

```
1. Médico abre novo atendimento
2. Preenche: Nome + Queixa Principal
3. Seleciona diagnóstico (dropdown com 20+ opções mapeadas)
4. APP MOSTRA AUTOMATICAMENTE:
   ┌─────────────────────────────────────────┐
   │  ROTEIRO CLÍNICO: Radiculopatia Lombar  │
   │                                         │
   │  ⚠ RED FLAGS A VERIFICAR               │
   │  • Déficit neurológico progressivo      │
   │  • Síndrome da cauda equina             │
   │  • [Marcar como verificado ✓]           │
   │                                         │
   │  🔍 EXAME FÍSICO SUGERIDO              │
   │  • Lasègue, Lasègue cruzado            │
   │  • Dermátomo L4-S1                      │
   │  • Força MIE                            │
   │  • [Aplicar template → examDetails]     │
   │                                         │
   │  📋 INSTRUMENTOS RECOMENDADOS           │
   │  • DN4 (componente neuropático)         │
   │  • PEG (impacto funcional)              │
   │  • PHQ-9 (se dor > 3 meses)            │
   │  • [Aplicar instrumento]                │
   │                                         │
   │  🔬 EXAMES COMPLEMENTARES              │
   │  • RM coluna lombar                     │
   │  • ENMG (se dúvida diagnóstica)         │
   │  • [Copiar pedido]                      │
   │                                         │
   │  💊 FARMACOTERAPIA                      │
   │  ┌ 1ª LINHA ─────────────────────┐      │
   │  │ Pregabalina 75mg 12/12h       │      │
   │  │ OU Duloxetina 60mg/dia        │      │
   │  │ OU Amitriptilina 25mg noite   │      │
   │  │ [Aplicar à conduta]           │      │
   │  ├ 2ª LINHA ─────────────────────┤      │
   │  │ Associar AINE curto prazo     │      │
   │  │ Tramadol 50mg se NRS > 7      │      │
   │  ├ 3ª LINHA ─────────────────────┤      │
   │  │ Encaminhar: bloqueio TF       │      │
   │  └───────────────────────────────┘      │
   │                                         │
   │  🎯 PROCEDIMENTO (se refratário)       │
   │  • Bloqueio transforaminal L4-L5       │
   │  • [Auto-preencher detalhes]            │
   │                                         │
   │  📤 ENCAMINHAMENTO                      │
   │  • Fisioterapia (exercício + manual)    │
   │  • Neurocirurgia (se déficit prog.)     │
   │  • Psicologia (se PCS ≥30 ou PHQ ≥10)  │
   │                                         │
   │  ⛔ EVITAR                              │
   │  • Repouso absoluto                    │
   │  • Opioide forte como 1ª linha         │
   │  • Imagem antes de 6 semanas           │
   └─────────────────────────────────────────┘
5. Médico ajusta o que precisar
6. Clica "Gerar Prontuário PDF"
7. Documento formatado CFM-compliant pronto pra imprimir
```

### Fluxo Retorno

```
1. Seleciona paciente (carrega último atendimento)
2. Form reduzido aparece:
   - NRS atual (compara com baseline automático)
   - Evolução: melhorou/estável/piorou
   - Adesão ao tratamento
   - Efeitos adversos
   - Decisão: manter/ajustar/escalonar/encaminhar
3. Gera PDF de retorno
```

---

## Fase 1: Dados Clínicos — condutas.ts

### Nova interface ClinicalPathway

```typescript
interface ClinicalPathway {
  id: string;
  diagnostico: string;           // Nome pt-BR
  cid10: string[];               // Ex: ['M54.5', 'M54.4']
  mecanismo: 'nociceptivo' | 'neuropatico' | 'nociplastico' | 'misto';

  redFlags: RedFlagItem[];       // Red flags específicos do diagnóstico
  exameFisico: ExamItem[];       // Manobras e achados esperados
  instrumentos: string[];        // IDs de instrumentos recomendados (ex: 'dn4', 'phq9')

  examesComplementares: ExamRequest[];  // Exames a solicitar

  farmacologia: {
    primeiraLinha: FarmacoLine[];
    segundaLinha: FarmacoLine[];
    terceiraLinha: FarmacoLine[];
  };

  procedimentos: ProcedureOption[];    // Bloqueios/procedimentos indicados
  encaminhamentos: ReferralItem[];     // Fisio, psico, cirurgia, etc.
  evitar: string[];                    // O que NÃO fazer

  naoFarmacologico: string[];          // Exercício, TCC, educação, etc.

  followUp: {
    intervaloSugerido: string;         // Ex: '4-6 semanas'
    criterioSucesso: string;           // Ex: 'NRS < 4 + melhora funcional'
    criterioFalha: string;             // Ex: 'Sem melhora em 8 semanas → escalonar'
    criterioEncaminhamento: string;    // Ex: 'Déficit progressivo → neurocirurgia urgente'
  };

  protocolosRelacionados: string[];    // IDs de protocolos.ts
  bloqueiosRelacionados: string[];     // IDs de bloqueios.ts
  dosesRelacionadas: string[];         // IDs de doses.ts
}

interface RedFlagItem {
  descricao: string;
  acao: string;                        // O que fazer se positivo
  urgencia: 'emergencia' | 'urgente' | 'eletivo';
}

interface ExamItem {
  manobra: string;
  interpretacao: string;               // O que significa se positivo
}

interface ExamRequest {
  exame: string;
  indicacao: string;                   // Quando solicitar
  prioridade: 'sempre' | 'condicional' | 'opcional';
}

interface FarmacoLine {
  doseId: string;                      // ID de doses.ts
  posologia: string;                   // Ex: '75mg 12/12h, titular até 300mg/dia'
  nota?: string;                       // Ex: 'Preferir se comorbidade com ansiedade'
}

interface ProcedureOption {
  bloqueioId: string;                  // ID de bloqueios.ts
  indicacao: string;                   // Quando indicar
  timing: string;                      // Ex: 'Após falha de 6-8 semanas conservador'
}

interface ReferralItem {
  especialidade: string;
  indicacao: string;
  urgencia: 'emergencia' | 'urgente' | 'eletivo';
}
```

### Diagnósticos a Mapear (20 iniciais, do GUIA_CLINICO_DOR_v3.md)

| # | Diagnóstico | CID-10 | Mecanismo | Protocolo Base |
|---|-------------|--------|-----------|----------------|
| 1 | Lombalgia mecânica aguda | M54.5 | Nociceptivo | lombalgia-aguda |
| 2 | Lombalgia crônica inespecífica | M54.5 | Misto | lombalgia-cronica |
| 3 | Radiculopatia lombar / ciatalgia | M54.3, M54.4 | Neuropático | radiculopatia |
| 4 | Estenose de canal lombar | M48.0 | Misto | estenose-canal |
| 5 | Dor sacroilíaca | M53.3 | Nociceptivo | dor-sacroiliaca |
| 6 | Cervicalgia crônica | M54.2 | Misto | cervicalgia-cronica |
| 7 | Síndrome miofascial | M79.1 | Nociceptivo | dor-miofascial |
| 8 | Fibromialgia | M79.7 | Nociplástico | fibromialgia |
| 9 | Dor neuropática (genérica) | G62.9 | Neuropático | neuropatica |
| 10 | Neuropatia diabética | G63.2 | Neuropático | neuropatia-periferica |
| 11 | Neuralgia pós-herpética | B02.2 | Neuropático | neuralgia-pos-herpetica |
| 12 | CRPS | G90.5 | Misto | crps |
| 13 | Neuralgia do trigêmeo | G50.0 | Neuropático | neuralgia-trigeminal |
| 14 | Migrânea | G43 | Misto | migranea |
| 15 | Cefaleia tensional | G44.2 | Nociceptivo | cefaleia-tensional |
| 16 | Cefaleia em salvas | G44.0 | Misto | cefaleia-salvas |
| 17 | Dor no ombro | M75 | Nociceptivo | dor-ombro |
| 18 | Osteoartrite | M19 | Nociceptivo | osteoartrite |
| 19 | Dor oncológica | R52 | Misto | dor-oncologica |
| 20 | Síndrome do piriforme | G57.0 | Misto | sindrome-piriforme |

---

## Fase 2: Formulário Simplificado

### Campos Essenciais (27 campos vs 82 atuais)

```typescript
interface AttendanceFormV3 {
  // === CONTEXTO (4) ===
  patientName: string;
  appointmentDate: string;
  visitTime: string;
  visitType: 'primeira' | 'retorno';

  // === DOR (8) ===
  chiefComplaint: string;           // Queixa principal livre
  diagnosis: string;                // ID do ClinicalPathway selecionado
  painScore: string;                // NRS 0-10
  painCharacter: string;            // Chips: queimação, choque, pressão, etc.
  painRadiation: string;            // Onde irradia
  painDuration: string;             // Chips: < 1 mês, 1-3 meses, > 3 meses
  examMode: ExamMode;               // Normal / Alterado
  examDetails: string;              // Auto-preenchido pelo pathway

  // === SEGURANÇA (4) ===
  redFlagsChecked: string;          // Red flags verificados (do pathway)
  allergies: string;                // Alergias
  anticoagulantStatus: string;      // Anticoagulação
  relevantComorbidity: string;      // Comorbidades relevantes

  // === SÍNTESE (2) ===
  mainHypothesis: string;           // Auto-sugerido pelo pathway
  functionalGoal: string;           // Meta funcional

  // === PLANO (3) ===
  careBranch: string;               // Conservador / Procedimental
  conduct: string;                  // Auto-preenchido pelo pathway
  nextSteps: string;                // Próximos passos + encaminhamentos

  // === PROCEDIMENTO (4, condicional) ===
  procedureTarget: string;          // Auto do pathway
  procedureTechnique: string;       // Auto do bloqueio
  procedureSolutionDilution: string;
  procedureVolume: string;

  // === FECHAMENTO (2) ===
  finalStatus: string;              // Em acompanhamento / Alta / Encaminhado
  dischargeGuidance: string;        // Orientações de alta

  // === META ===
  instrumentScores: Record<string, { score: number; max: number; label: string }>;
  notes: string;                    // Observações livres
}
```

### Campos Removidos (55 campos)

A maioria dos campos removidos serão:
- **Auto-preenchidos pelo pathway** (examDetails, conduct, procedureTechnique)
- **Consolidados** (28 campos de safety → 4)
- **Derivados** (visitSequence, patientKey, syndromeOrTargetRegion)
- **Opcionais movidos para notes** (currentHistory, riskContext, baselineDeficit)

### Migração v2 → v3

```typescript
// migrations.ts
function migrateV2toV3(state: StoredState): StoredState {
  // Mapear campos antigos → novos
  // Campos removidos → concatenar em notes se tinham conteúdo
  // Novo campo diagnosis → '' (usuário precisa selecionar)
  // Novo campo visitType → inferir de visitSequence se possível
  return { ...state, schemaVersion: 3 };
}
```

---

## Fase 3: UI — Fluxo Diagnosis-Driven

### Estrutura de Stages Simplificada

```
ANTES (7 stages, todos visíveis):
  Context → Pain → Safety → Synthesis → Plan → Procedure → Closing

DEPOIS (3 stages + painel lateral):
  1. IDENTIFICAÇÃO (Context simplificado)
     - Nome, Data, Tipo consulta

  2. AVALIAÇÃO + DIAGNÓSTICO (Pain + Safety + Synthesis fundidos)
     - Queixa principal (textarea)
     - Seletor de diagnóstico (dropdown ou busca)
     - NRS + escala de dor
     - Exame físico (auto-preenchido)
     - Red flags (checklist do pathway)
     - Instrumentos (aplicar do pathway)

  3. CONDUTA + FECHAMENTO (Plan + Procedure + Closing fundidos)
     - Conduta (auto-preenchida, editável)
     - Procedimento (se aplicável)
     - Próximos passos + encaminhamentos
     - Status + orientações de alta

  PAINEL LATERAL: ClinicalPathwayPanel
     - Aparece quando diagnóstico é selecionado
     - Mostra roteiro completo
     - Botões "Aplicar" preenchem campos automaticamente
```

### Componentes Novos

```
src/
├── components/
│   ├── stages/
│   │   ├── IdentificationStage.tsx    # Stage 1 (simples)
│   │   ├── AssessmentStage.tsx        # Stage 2 (avaliação + diagnóstico)
│   │   └── ConductStage.tsx           # Stage 3 (plano + procedimento + alta)
│   ├── ClinicalPathwayPanel.tsx       # Painel lateral com roteiro
│   ├── DiagnosisSelector.tsx          # Dropdown/busca de diagnósticos
│   ├── RedFlagChecklist.tsx           # Checklist interativo de red flags
│   ├── PharmacologyPanel.tsx          # 1ª/2ª/3ª linha com apply
│   └── PrintableRecord.tsx            # Componente de impressão/PDF
├── data/
│   └── condutas.ts                    # NOVO: 20 ClinicalPathways completos
```

### ClinicalPathwayPanel — Comportamento

```
1. diagnosis === '' → Painel oculto
2. diagnosis selecionado → Painel aparece com roteiro completo
3. Seções do painel:
   - Red Flags (checklist, marca como verificado)
   - Exame Físico (template, botão "Aplicar ao exame")
   - Instrumentos (botões para abrir cada instrumento)
   - Exames Complementares (lista, botão "Copiar pedido")
   - Farmacoterapia (1ª/2ª/3ª linha, botão "Aplicar à conduta")
   - Procedimentos (se indicado, botão "Auto-preencher")
   - Encaminhamentos (lista)
   - Evitar (alertas em vermelho)
   - Follow-up (intervalos sugeridos)
4. Cada "Aplicar" chama updateForm() com texto formatado
```

---

## Fase 4: Geração de PDF

### Abordagem: CSS @media print

Sem dependência externa. Usa `window.print()` com CSS customizado.

```css
@media print {
  /* Esconde sidebar, topbar, painel lateral */
  .sidebar, .topbar, .pathway-panel { display: none; }

  /* Mostra componente PrintableRecord */
  .printable-record { display: block; }

  /* Layout CFM-compliant */
  .print-header { /* Logo, dados do consultório */ }
  .print-patient { /* Dados do paciente */ }
  .print-body { /* Conteúdo clínico formatado */ }
  .print-footer { /* Assinatura, CRM, data */ }

  @page {
    size: A4;
    margin: 2cm;
  }
}
```

### Seções do PDF

```
┌──────────────────────────────────────────┐
│           CLÍNICA DA DOR                 │
│     [Logo/Nome do Consultório]           │
│                                          │
│ PRONTUÁRIO DE ATENDIMENTO               │
│ Data: 27/03/2026  Hora: 14:30           │
│                                          │
│ PACIENTE: João da Silva                  │
│ Tipo: Primeira consulta                  │
│                                          │
│ ─────────────────────────────────────── │
│                                          │
│ QUEIXA PRINCIPAL                         │
│ Lombalgia com irradiação para MIE há     │
│ 3 meses, com piora progressiva.          │
│                                          │
│ DIAGNÓSTICO: Radiculopatia lombar        │
│ CID-10: M54.4                            │
│ Mecanismo: Neuropático                   │
│                                          │
│ AVALIAÇÃO DE DOR                         │
│ NRS: 7/10                                │
│ DN4: 6/10 (neuropática confirmada)       │
│ PEG: Dor 7, Prazer 4, Atividade 3       │
│                                          │
│ EXAME FÍSICO                             │
│ Lasègue positivo 40° à esquerda.         │
│ Hipoestesia dermátomo L5 MIE.           │
│ Força dorsiflexão MIE grau 4.           │
│                                          │
│ SEGURANÇA CLÍNICA                        │
│ Red flags: Ausentes ✓                    │
│ Alergias: AINE (urticária)               │
│ Anticoagulação: Não                      │
│                                          │
│ CONDUTA                                  │
│ 1. Pregabalina 75mg 12/12h (titular)     │
│ 2. Paracetamol 1g 6/6h SN               │
│ 3. Fisioterapia: exercício + manual      │
│ 4. Orientação: manter atividade leve     │
│                                          │
│ EXAMES SOLICITADOS                       │
│ • RM coluna lombossacra                  │
│                                          │
│ ENCAMINHAMENTOS                          │
│ • Fisioterapia                           │
│                                          │
│ PRÓXIMOS PASSOS                          │
│ Retorno em 4-6 semanas para reavaliação. │
│ Se piora neurológica → contato imediato. │
│                                          │
│ STATUS: Em acompanhamento                │
│                                          │
│ ─────────────────────────────────────── │
│ Dr. Petros Leão                          │
│ CRM-BA XXXXX | RQE XXXXX                │
│ Anestesiologista — Clínica da Dor        │
└──────────────────────────────────────────┘
```

---

## Ordem de Implementação

### Sprint 1: Dados (condutas.ts) — ~2h
1. Criar interfaces TypeScript em types.ts
2. Criar condutas.ts com 5 diagnósticos iniciais (lombalgia aguda, radiculopatia, fibromialgia, neuropatia diabética, migrânea)
3. Cross-link com protocolos.ts, bloqueios.ts, doses.ts existentes

### Sprint 2: Form Simplificado — ~2h
1. Criar AttendanceFormV3 em types.ts (manter V2 para migração)
2. Migração v2→v3
3. Atualizar defaultForm
4. Atualizar useFormState, useAppState

### Sprint 3: UI Nova — ~4h
1. Criar 3 novos stages (Identification, Assessment, Conduct)
2. Criar ClinicalPathwayPanel + sub-componentes
3. Criar DiagnosisSelector
4. Atualizar AttendanceSection para novos stages
5. Atualizar textBuilder para V3

### Sprint 4: PDF — ~2h
1. Criar PrintableRecord.tsx
2. CSS @media print
3. Botão "Gerar PDF" → window.print()

### Sprint 5: Polish — ~1h
1. Testar fluxo completo
2. Adicionar mais 15 diagnósticos
3. Ajustar textBuilder
4. Type check + build

---

## O que NÃO muda

- Stack: React 19 + Vite 8 + TypeScript 5.9
- Zero dependências externas
- localStorage como persistência
- Lazy loading dos módulos pesados
- Dados clínicos existentes (protocolos, bloqueios, doses, instrumentos)
- useAppState como hub central
- Design system (CSS variables, cores, fontes)
- Atalhos de teclado
- Sidebar + Topbar (com ajustes menores)

---

## Riscos

1. **Migração de dados**: Usuários com dados v2 no localStorage precisam de migração suave
2. **Campos removidos**: Dados salvos em campos removidos devem ir para `notes` na migração
3. **textBuilder**: Precisa ser reescrito para V3, mas a lógica de "omit empty" se mantém
4. **Testes**: 468 testes existentes vão quebrar — precisam ser atualizados junto

---

## Decisão Necessária

Antes de começar: o GUIA_CLINICO_DOR_v3.md tem dados suficientes para mapear os 20 diagnósticos?

Resposta: **SIM.** O guia cobre todos os 20 diagnósticos listados com:
- Red flags por diagnóstico
- Farmacoterapia por mecanismo (nociceptivo/neuropático/nociplástico)
- Instrumentos recomendados
- Exames complementares
- Critérios de encaminhamento
- Procedimentos indicados

Tudo pronto pra extrair e estruturar em condutas.ts.
