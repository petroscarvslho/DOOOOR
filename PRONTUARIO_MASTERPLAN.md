# PRONTUÁRIO MASTERPLAN v2 — Assistente Clínico + PDF

> **Objetivo:** Transformar o app DOR de "formulário que você preenche" em "assistente que te guia".
> Validar este documento ANTES de codar qualquer coisa.
> Data: 2026-03-27

---

## 1. Problema atual

O app tem 82 campos em 7 stages. Você preenche tudo manualmente. Os dados clínicos (protocolos, doses, bloqueios) ficam em abas separadas como "consulta de referência", desconectados do formulário.

**O que falta:**
1. O app não te diz O QUE FAZER — você precisa saber de cabeça
2. O app não gera PDF profissional — o texto final é texto puro
3. O formulário é o mesmo pra primeira consulta e retorno — deveria ser diferente

---

## 2. Visão-alvo

### Cenário: Primeira consulta

```
1. Você abre novo atendimento
2. Preenche nome, queixa ("lombalgia com irradiação para MIE")
3. O app detecta: "provável radiculopatia lombar"
4. Aparece painel lateral: ROTEIRO CLÍNICO
   ├── Red flags a verificar: cauda equina, déficit motor progressivo
   ├── Exame físico: Lasègue, força L5/S1, reflexos, sensibilidade
   ├── Instrumentos: DN4 (suspeita neuropática), PEG, NRS
   ├── Exames: RNM lombar (se >6 sem ou déficit), EMG (se dúvida)
   ├── Farmacologia 1ª linha: gabapentina 300mg/noite (titular)
   ├── Procedimento: bloqueio transforaminal (se refratário)
   └── Encaminhamento: neurocirurgia se déficit progressivo
5. Cada item tem botão "Aplicar" que preenche o campo correspondente
6. Você completa/ajusta conforme o paciente
7. Clica "Gerar PDF" → documento formatado CFM-compliant
```

### Cenário: Retorno

```
1. Carrega paciente → form pré-preenchido do último atendimento
2. App mostra: formulário REDUZIDO de retorno
   ├── NRS agora + PEG (comparação automática com baseline)
   ├── Evolução: melhorou/estável/piorou
   ├── Adesão: medicação + exercício
   ├── Eventos adversos
   ├── Decisão: manter/ajustar/suspender/encaminhar
   └── Justificativa + próximo retorno
3. Gera PDF de follow-up
```

---

## 3. Arquitetura das mudanças

### 3.1 Novo arquivo de dados: `condutas.ts`

Mapeia diagnósticos → roteiro clínico completo. Baseado diretamente no GUIA_CLINICO_DOR_v3.md (Partes 6, 8, 11, 12).

```typescript
interface ClinicalPathway {
  id: string;
  diagnostico: string;                    // ex: "Radiculopatia lombar"
  cid10: string;                          // ex: "M54.1"
  mecanismo: 'nociceptivo' | 'neuropatico' | 'nociplastico' | 'misto';
  keywords: string[];                     // triggers de detecção

  redFlags: string[];                     // red flags específicos
  exameFisico: string[];                  // o que examinar
  instrumentos: string[];                 // IDs dos instrumentos a aplicar
  exames: ExamRequest[];                  // exames a solicitar

  farmacologia: FarmacoLine[];            // escalonamento por linha
  naoFarmacologico: string[];             // exercício, TCC, PNE...
  procedimentos: string[];                // IDs dos bloqueios relacionados

  encaminhamento: ReferralCriteria[];     // quando encaminhar
  evitar: string[];                       // o que NÃO fazer

  followUp: {
    intervalo: string;                    // "4-6 semanas"
    criterioSucesso: string;              // "NRS -30% + PEG melhora"
    criterioFalha: string;               // "Sem melhora funcional em 8 sem"
  };
}

interface ExamRequest {
  nome: string;                           // "RNM coluna lombar"
  quando: string;                         // "Se >6 sem ou déficit neurológico"
  justificativa: string;
}

interface FarmacoLine {
  linha: number;                          // 1, 2, 3
  opcoes: FarmacoOption[];
}

interface FarmacoOption {
  doseId?: string;                        // ref para doses.ts se existir
  nome: string;
  dose: string;                           // "300mg/noite → titular até 900-3600mg/dia"
  evidencia: string;                      // "NeuPSIG 2015 — Forte"
  nnt?: string;
  quando: string;                         // "1ª linha neuropática"
  evitar?: string;                        // contraindicações resumidas
}

interface ReferralCriteria {
  para: string;                           // "Neurocirurgia"
  quando: string;                         // "Déficit motor progressivo"
  urgencia: 'emergencia' | 'urgente' | 'eletivo';
}
```

**Diagnósticos a mapear (extraídos do Guia, Parte 6):**

| # | Diagnóstico | Mecanismo | Seção do Guia |
|---|-------------|-----------|---------------|
| 1 | Lombalgia mecânica inespecífica | Nociceptivo | 6.1, 8.4a |
| 2 | Radiculopatia lombar / ciática | Neuropático | 6.1, 6.2, 8.4b |
| 3 | Estenose de canal lombar | Misto | 6.2 |
| 4 | Dor sacroilíaca | Nociceptivo | 6.1 |
| 5 | Síndrome miofascial | Nociceptivo | 6.1 |
| 6 | Lombalgia crônica primária | Nociplástico | 8.4c |
| 7 | Lombalgia crônica secundária | Variável | 8.4d |
| 8 | Fibromialgia | Nociplástico | 6.3, 8.3 |
| 9 | Neuropatia diabética | Neuropático | 6.4, 8.2 |
| 10 | Neuralgia pós-herpética | Neuropático | 6.4, 8.2 |
| 11 | Neuropatia compressiva (STC) | Neuropático | 6.4 |
| 12 | CRPS tipo I e II | Misto | 6.5, 8.5 |
| 13 | Cervicalgia mecânica | Nociceptivo | Análogo 6.1 |
| 14 | Radiculopatia cervical | Neuropático | Análogo 6.2 |
| 15 | Cefaleia tensional episódica | Nociceptivo | 6.6, 8.6 |
| 16 | Cefaleia tensional crônica | Nociplástico | 6.6, 8.6 |
| 17 | Migrânea sem aura | Misto | 6.6, 8.6 |
| 18 | Migrânea com aura | Misto | 6.6, 8.6 |
| 19 | Cefaleia em salvas | Neuropático | 6.6, 8.6 |
| 20 | Cefaleia por uso excessivo de analgésicos | — | 6.6, 8.6 |

### 3.2 Motor de detecção: evolução do `useClinicalSuggestions`

O hook atual já extrai keywords e faz matching. A evolução:

**Hoje:** keywords → match genérico contra protocolos/doses/bloqueios
**Proposta:** keywords + mecanismo + diagnóstico → match contra `condutas.ts` → roteiro estruturado

```
Usuário digita hipótese "radiculopatia L5"
  → Engine detecta: conduta #2 (Radiculopatia lombar)
  → Retorna ClinicalPathway completo
  → ClinicalPathwayPanel renderiza como roteiro acionável
```

**Triggers de detecção (prioridade):**
1. Campo `mainHypothesis` (SynthesisStage) — match direto
2. Campo `chiefComplaint` (PainStage) — match por keywords
3. Campo `syndromeOrTargetRegion` — match complementar
4. Instrumentos aplicados (ex: DN4 ≥ 4 → mecanismo neuropático)

### 3.3 Painel de Roteiro Clínico (evolução do ClinicalPathwayPanel)

O ClinicalPathwayPanel atual já agrupa sugestões por fase. A evolução:

**Hoje:** Sugestões genéricas agrupadas (red flags, farmacológico, procedimental...)
**Proposta:** Roteiro específico do diagnóstico com dados completos + botões de ação

```
┌─────────────────────────────────────────────┐
│ 🎯 ROTEIRO: Radiculopatia lombar (M54.1)    │
│    Mecanismo: Neuropático                    │
├─────────────────────────────────────────────┤
│ ⚠ RED FLAGS                                 │
│   □ Cauda equina (esfíncter, sela, bilateral)│
│   □ Déficit motor progressivo                │
│   □ Mielopatia cervical                      │
├─────────────────────────────────────────────┤
│ 🔍 EXAME FÍSICO                             │
│   • Lasègue / Lasègue cruzado                │
│   • Força L5 (dorsiflexão), S1 (plantar)     │
│   • Reflexo aquileu (S1)                     │
│   • Sensibilidade dermatomal                 │
├─────────────────────────────────────────────┤
│ 📋 INSTRUMENTOS                              │
│   [Aplicar DN4]  [Aplicar PEG]  [Aplicar NRS]│
├─────────────────────────────────────────────┤
│ 🧪 EXAMES                                    │
│   • RNM lombar — se >6 sem ou déficit        │
│   • EMG/ENMG — se dúvida diagnóstica         │
│   [Copiar p/ conduta]                        │
├─────────────────────────────────────────────┤
│ 💊 FARMACOLOGIA                              │
│ 1ª linha:                                    │
│   Gabapentina 300mg/noite → 900-3600mg/dia   │
│     NNT ~6-8 · NeuPSIG 2015 Forte           │
│   OU Duloxetina 30→60mg/dia                  │
│     NNT ~5 · NeuPSIG 2015 Forte             │
│   OU Amitriptilina 10-25mg/noite             │
│     NNT ~3.5 · se insônia associada          │
│   [Aplicar ao plano]                         │
│                                              │
│ 2ª linha (se falha):                         │
│   Lidocaína tópica 5% + Tramadol 50mg q8h    │
│   [Aplicar ao plano]                         │
├─────────────────────────────────────────────┤
│ 🔧 PROCEDIMENTOS                             │
│   Bloqueio transforaminal L5                  │
│     Se refratário a tto conservador 6-12 sem  │
│   [Preencher procedimento]                   │
├─────────────────────────────────────────────┤
│ ❌ EVITAR                                    │
│   • Opioides para ciática crônica            │
│   • Gabapentinoides sem componente neuropático│
│   • Corticoide sistêmico rotineiro           │
├─────────────────────────────────────────────┤
│ ↩ ENCAMINHAMENTO                             │
│   Neurocirurgia — se déficit progressivo      │
│   (urgente 24-72h)                           │
├─────────────────────────────────────────────┤
│ 📅 FOLLOW-UP                                 │
│   Intervalo: 4-6 semanas                     │
│   Sucesso: NRS -30% + melhora funcional      │
│   Falha: sem melhora funcional em 8 sem      │
└─────────────────────────────────────────────┘
```

### 3.4 Modo Consulta Inicial vs. Retorno

**Não é um toggle manual** — o app detecta automaticamente:
- Se `visitType === 'Primeira consulta'` → formulário completo (7 stages)
- Se `visitType === 'Retorno'` → formulário reduzido (stages adaptados)

**Retorno mostra:**
1. **Context** (reduzido): nome já preenchido, data, profissional
2. **Pain** (reduzido): NRS + PEG + comparação automática com último atendimento
3. **Evolução** (do SynthesisStage): melhora/estável/piora, adesão, eventos adversos
4. **Plan** (reduzido): decisão (manter/ajustar/suspender) + justificativa
5. **Closing**: próximo retorno + status

**Stages ocultos no retorno:** SafetyStage completo (só aparece se red flag novo), ProcedureStage (só se procedimento novo), exame físico detalhado.

### 3.5 Geração de PDF

**Tecnologia:** HTML → PDF via `window.print()` com CSS `@media print` dedicado. Zero dependências externas (mantém a regra do projeto).

**Estrutura do PDF (baseada no checklist CFM — Guia 12.3):**

```
┌──────────────────────────────────────┐
│        CLÍNICA DA DOR                │
│  Atendimento Ambulatorial            │
│  Data: 27/03/2026  Hora: 14:30       │
├──────────────────────────────────────┤
│                                      │
│  IDENTIFICAÇÃO                       │
│  Nome: João da Silva                 │
│  Nascimento: 15/03/1975 (51 anos)    │
│  Contato: (71) 99999-9999            │
│  Tipo: Primeira consulta             │
│                                      │
│  QUEIXA PRINCIPAL                    │
│  Lombalgia com irradiação para MIE   │
│  há 4 meses, NRS 7/10               │
│                                      │
│  AVALIAÇÃO DE DOR                    │
│  NRS: 7 | PEG: 6.3 (P:7 E:6 G:6)   │
│  Duração: >3 meses (crônica)        │
│  Mecanismo: Neuropático (DN4: 6)     │
│                                      │
│  INSTRUMENTOS APLICADOS              │
│  DN4: 6/10 (positivo ≥4)            │
│  PHQ-9: 8 (leve)                    │
│                                      │
│  HISTÓRIA CLÍNICA                    │
│  [texto do currentHistory]           │
│                                      │
│  EXAME FÍSICO                        │
│  [texto do examDetails]              │
│                                      │
│  SEGURANÇA CLÍNICA                   │
│  Red flags: ausentes                 │
│  Alergias: dipirona                  │
│                                      │
│  HIPÓTESE DIAGNÓSTICA                │
│  Radiculopatia lombar L5 (M54.1)    │
│  Síndrome: dor neuropática periférica│
│  Meta: retorno ao trabalho sem       │
│  limitação funcional                 │
│                                      │
│  PLANO TERAPÊUTICO                   │
│  Ramo: Conservador                   │
│  [texto da conduta]                  │
│  Próximos passos: [nextSteps]        │
│                                      │
│  ORIENTAÇÕES DE ALTA                 │
│  [texto do dischargeGuidance]        │
│                                      │
│  Status: Em acompanhamento           │
│  Retorno programado: 4 semanas       │
│                                      │
│  ________________________________    │
│  Dr(a). Nome do Profissional         │
│  CRM/UF 00000                        │
│  Anestesiologia / Dor                │
│                                      │
└──────────────────────────────────────┘
```

**Campos CFM obrigatórios (Guia 12.3) que o PDF DEVE ter:**
1. ★ Nome completo + nascimento
2. ★ Data e hora do atendimento
3. ★ Queixa principal
4. ★ Hipótese diagnóstica + CID-10
5. ★ Plano / conduta
6. ★ Nome + CRM + assinatura + carimbo

### 3.6 Novo campo: CID-10

Precisa de um campo `cid10` no formulário. O assistente clínico sugere automaticamente quando detecta o diagnóstico, mas o médico pode editar.

**Adições em `AttendanceForm`:**
```typescript
cid10: string;                    // "M54.1"
painMechanism: string;            // "nociceptivo" | "neuropatico" | "nociplastico" | "misto"
consultationType: 'inicial' | 'retorno';  // derivado de visitType
```

---

## 4. O que NÃO muda

- Estrutura do app (React + Vite + TS + localStorage)
- Os 7 stages existentes (só mudam visibilidade conforme tipo de consulta)
- Dados clínicos existentes (protocolos.ts, bloqueios.ts, doses.ts, instrumentos.ts)
- O ClinicalPathwayPanel (evolui, não é substituído)
- O textBuilder (evolui pra incluir novos campos + CSS de impressão)
- Hooks existentes (useAppState, useFormState, useFeedback)
- Zero dependências externas

---

## 5. Ordem de implementação

### Fase 1: Dados (`condutas.ts`) — ~2 sessões
1. Criar interface `ClinicalPathway` em `types.ts`
2. Criar `src/data/condutas.ts` com os 20 diagnósticos mapeados
3. Cada conduta linkada aos IDs existentes de doses/bloqueios/protocolos/instrumentos
4. Testes de validação (cross-links com dados existentes)

### Fase 2: Motor de detecção — ~1 sessão
1. Evoluir `useClinicalSuggestions` para detectar condutas por keywords
2. Quando há match de conduta, retornar `ClinicalPathway` completo
3. Manter fallback para sugestões genéricas quando sem match

### Fase 3: Painel de roteiro — ~1-2 sessões
1. Evoluir `ClinicalPathwayPanel` para renderizar roteiro estruturado
2. Botões "Aplicar" que preenchem campos do formulário
3. Seções expandíveis com dados completos inline

### Fase 4: Novos campos + modo retorno — ~1 sessão
1. Adicionar `cid10`, `painMechanism` ao AttendanceForm
2. Migração schema v2 → v3
3. Lógica de visibilidade por tipo de consulta (inicial/retorno)
4. Atualizar textBuilder

### Fase 5: PDF — ~1 sessão
1. Criar componente `PrintableRecord` com layout de impressão
2. CSS `@media print` dedicado
3. Botão "Gerar PDF" que abre `window.print()` com layout formatado
4. Garantir campos CFM obrigatórios

### Fase 6: IA contextual — ~1 sessão
1. Prompts pré-montados no AIChatPanel: "Monte conduta para este paciente"
2. Contexto clínico enviado automaticamente (diagnóstico + mecanismo + NRS + PEG + instrumentos)
3. Funciona como second opinion para casos fora dos 20 mapeados

---

## 6. Riscos e mitigações

| Risco | Mitigação |
|-------|-----------|
| condutas.ts ficar enorme e difícil de manter | Cada conduta é um objeto isolado. Editor de condutas futuro. |
| Detecção errada de diagnóstico | Sempre sugestão, nunca auto-preenchimento forçado. Usuário confirma. |
| PDF não funcionar em todos os browsers | `window.print()` é universal. CSS print bem testado. |
| Modo retorno esconder campo que o médico precisa | Botão "Mostrar formulário completo" sempre acessível. |
| Conteúdo clínico desatualizado | Referências do Guia com data. Campo "última revisão" por conduta. |

---

## 7. Fora do escopo (não entra agora)

- Prescrição eletrônica / receituário digital
- Integração com SNCR (controlados)
- HL7 FHIR / interoperabilidade
- Certificado digital ICP-Brasil
- Body map interativo
- Calculadora de dose por peso
- Dashboard de KPIs clínicos (Guia Parte 16)

---

## 8. Validação

> **Petros, revisa este plano e me diz:**
> 1. Os 20 diagnósticos cobrem o que você vai atender?
> 2. O layout do painel de roteiro faz sentido?
> 3. O modo retorno reduzido tá ok ou quer mais/menos campos?
> 4. O PDF tá com as seções certas?
> 5. A ordem de implementação faz sentido?
> 6. Tem algo que eu esqueci?
