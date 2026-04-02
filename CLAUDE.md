# DOR — Clínica da Dor (MVP)

App clínico para atendimento em clínica da dor. React 19 + Vite 8 + TypeScript 5.9. Sem backend — tudo em localStorage.

## Stack & Build

```
React 19.2.4 | Vite 8.0.1 | TypeScript 5.9.3 (strict)
Zero dependências externas (só react + react-dom)
ESM ("type": "module")
```

```bash
npm run dev    # Vite dev server, porta 3000
npm run build  # Produção → ./build/ (base relativa "./")
npx tsc --noEmit  # Type check sem emitir
```

O build usa base `"./"` para funcionar offline/local. Se o diretório `build/` já existir com permissão travada, use `--outDir /tmp/dor-build --emptyOutDir`.

## Arquitetura — Visão Geral

```
App.tsx (root)
├── useAppState()          ← HUB CENTRAL de estado
│   ├── useFormState()     ← form + undo/redo (30 entries)
│   ├── useFeedback()      ← 6 toasts com auto-dismiss
│   └── derived values     ← useMemo (patientKey, suggestions, etc.)
├── Topbar + Sidebar       ← navegação + ações globais
├── renderSectionContent() ← switch por SectionKey (11 rotas)
│   ├── HomeSection        (eager)
│   ├── AttendanceSection  (eager) → 7 Stages
│   ├── 5 módulos clínicos (React.lazy + Suspense)
│   ├── DocumentsSection   (React.lazy) → geração de documentos médicos
│   └── 3 cards suporte    (React.lazy + SupportFrame)
└── ShortcutsHelp          ← modal de atalhos
```

## Regras de Ouro

1. **Estado centralizado**: Toda mutação passa por `useAppState`. Nunca exponha raw `setHistory`, `setPatients`, etc. na API pública — use action handlers (`handleSaveHistory`, `handleDeletePatient`, etc.).

2. **Composition over inheritance**: `useFormState` e `useFeedback` são hooks isolados compostos dentro de `useAppState`. Não adicione dependências cruzadas entre eles.

3. **localStorage é a única persistência**: Debounce 500ms via `persistTimerRef`. Schema versionado (atual: v2). Migrações em `utils/migrations.ts`. Sempre adicione campos novos no `defaultForm` E na migração.

4. **Deep clone só quando necessário**: `instrumentScores` é o único campo que precisa de `JSON.parse(JSON.stringify(...))`. Os demais são primitivos/strings — spread é suficiente.

5. **Lazy loading**: Módulos pesados (Protocolos, Bloqueios, Doses, Instrumentos, Referência, PatientsCard, HistoryCard, TemplatesCard) são `React.lazy()`. Nunca importe esses componentes diretamente no App.tsx.

6. **Idioma**: Todo texto visível ao usuário é pt-BR. Nomes de variáveis/tipos em inglês. Dados clínicos em português.

## Estrutura de Arquivos

```
src/
├── main.tsx                      # Bootstrap
├── App.tsx                       # Root + routing (287 lines)
├── types.ts                      # TODOS os tipos + defaults (259 lines)
├── index.css                     # Design system completo (7313 lines)
│
├── hooks/
│   ├── useAppState.ts            # Hub central (608 lines) ★ MAIS IMPORTANTE
│   ├── useFormState.ts           # Form + undo/redo (90 lines)
│   ├── useFeedback.ts            # Toasts auto-dismiss (59 lines)
│   ├── useClinicalSuggestions.ts  # Engine de sugestões clínicas (331 lines)
│   ├── useBackup.ts              # ⚠ DEAD CODE (não importado)
│   ├── useHistory.ts             # ⚠ DEAD CODE (não importado)
│   └── usePatients.ts            # ⚠ DEAD CODE (não importado)
│
├── data/                         # Dados clínicos estáticos
│   ├── protocolos.ts             # 29 protocolos clínicos
│   ├── bloqueios.ts              # 34 bloqueios com descricaoTecnica
│   ├── doses.ts                  # 83 medicamentos com doses/diluição
│   ├── instrumentos.ts           # 8+ escalas validadas (DN4, PHQ-9, PCS...)
│   ├── referencia.ts             # Emergência, checklists, LAST, red flags
│   ├── exameFisico.ts            # 10 templates de exame por região
│   ├── condutas.ts              # 22 pathways diagnóstico-driven
│   └── documentTemplates.ts     # 8 templates de documentos médicos (CFM 2.381/2024)
│
├── components/
│   ├── AttendanceSection.tsx     # Wrapper dos 7 stages
│   ├── HomeSection.tsx           # Home + recent + modules
│   ├── Topbar.tsx                # Header fixo + menu
│   ├── Sidebar.tsx               # Nav lateral
│   ├── SuggestionsPanel.tsx      # Recomendações contextuais
│   ├── ClinicalPathwayPanel.tsx    # (eager) Guia clínico por diagnóstico
│   ├── PatientEvolutionPanel.tsx   # (eager) Gráfico evolução NRS/PEG
│   ├── InlineInstrument.tsx        # Aplicação inline de instrumentos
│   ├── AIChatPanel.tsx             # Chat IA assistente
│   ├── AISettingsModal.tsx         # Config API IA
│   ├── ShortcutsHelp.tsx         # Modal atalhos (?)
│   ├── ErrorBoundary.tsx         # Fallback de erro
│   ├── SupportFrame.tsx          # Wrapper layout para cards
│   ├── ProtocolosSection.tsx     # (lazy) Browser de protocolos
│   ├── BloqueiosSection.tsx      # (lazy) Browser de bloqueios
│   ├── DosesSection.tsx          # (lazy) Browser de doses
│   ├── InstrumentosSection.tsx   # (lazy) Aplicar instrumentos clínicos
│   ├── ReferenciaSection.tsx     # (lazy) Referência rápida
│   ├── DocumentsSection.tsx      # (lazy) Geração de documentos médicos
│   ├── PatientsCard.tsx          # (lazy) Cadastro local
│   ├── HistoryCard.tsx           # (lazy) Histórico de atendimentos
│   ├── TemplatesCard.tsx         # (lazy) Editor de templates
│   └── stages/                   # 7 stages do atendimento
│       ├── ContextStage.tsx      # 1. Dados do paciente/visita
│       ├── PainStage.tsx         # 2. Dor, NRS, PEG, exame físico
│       ├── SafetyStage.tsx       # 3. Red flags, alergias, riscos
│       ├── SynthesisStage.tsx    # 4. Hipótese, síndrome, meta
│       ├── PlanStage.tsx         # 5. Conduta (conservador/procedimental)
│       ├── ProcedureStage.tsx    # 6. Detalhes do procedimento
│       ├── ClosingStage.tsx      # 7. Alta, orientações, status
│       └── index.ts              # Re-exports
│
└── utils/
    ├── storage.ts                # localStorage read/write + validação
    ├── textBuilder.ts            # Gera texto do atendimento (293 lines)
    ├── documentBuilder.ts        # Engine de geração de documentos médicos
    ├── formatters.ts             # Datas, escalas, normalização (58 lines)
    └── migrations.ts             # Schema v1→v2 (101 lines)
```

## Tipos Principais (types.ts)

```typescript
AttendanceForm    // 82 campos — formulário completo de atendimento (dor crônica)
Templates         // 4 templates editáveis (normalExam, alteredExam, defaultConduct, stamp)
SavedAttendance   // Atendimento salvo (id, patientKey, form, finalText, savedAt)
PatientRecord     // Cadastro de paciente (id, key, name, birthDate, contact, savedAt)
SectionKey        // 11 rotas: 'inicio' | 'atendimento' | 'protocolos' | ... | 'documentos'
StoredState       // Estado completo para backup JSON (schemaVersion: 2)
ExamMode          // 'normal' | 'alterado'
```

**Ao adicionar novo campo ao formulário:**
1. Adicione o tipo em `AttendanceForm` (types.ts)
2. Adicione o valor default em `defaultForm` (types.ts)
3. Adicione migração em `migrations.ts` se necessário
4. Renderize no Stage apropriado
5. Inclua no `textBuilder.ts` se deve aparecer no texto final

## Fluxo de Dados

```
Usuário digita → Stage.handleChange() → useFormState.updateForm()
  → snapshot push no undoStack (deep clone instrumentScores se houver)
  → setForm({ ...current, [field]: value })
  → useAppState.persistTimerRef debounce 500ms
  → writeStorage(STORAGE_KEY, JSON.stringify(buildStoredState(...)))
  → localStorage.setItem()

Usuário salva → handleSaveHistory()
  → cria SavedAttendance com form snapshot
  → prepend em history[]
  → feedback toast "Salvo: NomePaciente"
```

## Dados Clínicos — Interfaces

```typescript
// protocolos.ts
Protocol { id, titulo, objetivo, quandoUsar, quandoEvitar, passoAPasso[], alertas[], relacionados[] }

// bloqueios.ts
Bloqueio { id, titulo, regiao, indicacao, contraindicacao, posicao, alvo, material,
           solucao, volume, observacoes, alertas[], protocolosRelacionados[], descricaoTecnica }

// doses.ts
Dose { id, nome, classe, apresentacao, usos, doseResumo, diluicaoPadrao, cautela, observacao, nnt? }

// instrumentos.ts
ClinicalInstrument { id, nome, nomeCompleto, objetivo, quandoAplicar, tempoEstimado,
                     interpretacao[], questoes[], pontuacaoMaxima, referencias[], observacoes[] }
InstrumentQuestion { id, text, options[{ label, value }] }

// exameFisico.ts
ExameFisicoTemplate { id, regiao, label, normal, alterado }

// referencia.ts
Referencia { id, titulo, categoria, itens[], alertaDestaque? }
```

## Módulo Documentos (DocumentsSection)

Geração automatizada de documentos médicos a partir do atendimento ativo. Conformidade CFM 2.381/2024.

**Arquitetura:**
- `src/data/documentTemplates.ts` — 8 templates com campos, checklist ético, modelo de texto
- `src/utils/documentBuilder.ts` — engine `{{placeholder}}` + condicionais `{{#cidAutorizado}}...{{/cidAutorizado}}`
- `src/components/DocumentsSection.tsx` — UI 3 etapas (selecionar → configurar → preview)

**Templates:** atestado afastamento, declaração comparecimento, relatório circunstanciado, relatório INSS, relatório limitação funcional, relatório procedimento, encaminhamento (5 especialidades), resumo automático.

**Dados profissionais** persistidos em localStorage key `dor_professional_info` (nome, CRM, especialidade). Auto-preenchidos do form ativo: nome paciente, data, queixa, scores, procedimento.

**Ao adicionar novo template:**
1. Adicionar objeto em `documentTemplates.ts` (id, titulo, modelo, camposUtilizados, checklistEtico)
2. Adicionar campos extras em `DocumentExtraFields` e `defaultExtraFields` se necessário
3. Adicionar renderização condicional em `DocumentsSection.tsx` → `renderExtraFields()`
4. Testar substituição de placeholders em `buildDocumentText()`

## CSS / Design System (index.css)

```
Fontes: Manrope (corpo) + Plus Jakarta Sans (headings)
Cor primária: teal (#0d9488 accent-600)
Paleta: slate (navy #1a1f2e, text #475569, surface #fff)
Border-radius: 8px padrão, 12px cards
Sombras: --shadow-card, --shadow-card-hover, --shadow-elevated
Transitions: --transition-fast (0.15s), --transition-medium (0.25s)
```

**Cores por stage** (CSS classes `.stage-*`):
- context = slate/gray
- pain = amber
- safety = red
- synthesis = purple
- plan = blue
- procedure = teal
- closing = green

**Responsivo:** Mobile-first. Sidebar vira hamburger. Grid colapsa. Breakpoint principal: 768px.

## textBuilder — Ordem das Seções no Texto Final

```
1.  ATENDIMENTO — CLÍNICA DA DOR (header + data/hora)
2.  DADOS DO PACIENTE
3.  QUEIXA PRINCIPAL
4.  AVALIAÇÃO DE DOR (NRS, PEG, duração, classificação)
5.  INSTRUMENTOS APLICADOS (se houver scores)
6.  HISTÓRIA CLÍNICA (caráter, irradiação, padrão, gatilhos)
7.  SÍNTESE DO CASO (hipótese, síndrome, caminho, meta)
8.  EXAME FÍSICO (Normal/Alterado) — usa examRegion se selecionado
9.  SEGURANÇA CLÍNICA (só se houver alertas)
10. PLANO TERAPÊUTICO (ramo, conduta, próximos passos)
11. DETALHES DO PROCEDIMENTO (se procedimental)
12. ACOMPANHAMENTO (evolução, visitas, resposta ao plano)
13. ALTA E ORIENTAÇÕES
14. OBSERVAÇÕES
15. STATUS DE REGISTRO
16. Carimbo (assinatura)
```

## Atalhos de Teclado

| Atalho | Ação | Contexto |
|--------|------|----------|
| `?` | Mostrar atalhos | Global |
| `Cmd/Ctrl+S` | Salvar atendimento | Atendimento |
| `Cmd/Ctrl+P` | Imprimir | Atendimento |
| `Cmd/Ctrl+Z` | Desfazer | Atendimento |
| `Cmd/Ctrl+Shift+Z` ou `Cmd/Ctrl+Y` | Refazer | Atendimento |

## Engine de Sugestões (useClinicalSuggestions)

Extrai keywords do form → normaliza (lowercase, sem acentos) → expande com aliases clínicos → pontua match contra protocolos, doses, bloqueios, instrumentos, red flags → retorna top 12 por prioridade.

Os dados clínicos são carregados via dynamic import() com cache de módulo (não mais static imports).

Aliases clínicos (ex: 'lombar' → ['coluna', 'faceta', 'radiculopatia', 'hernia', 'sacroiliaca']).
Sempre sugere DN4 se detectar hints neuropáticos. Sempre sugere PHQ-9 se detectar hints psicológicos.

## Auto-preenchimento

**Exame físico:** Seletor de região no PainStage → preenche `examDetails` com template completo (normal ou alterado). Toggle Normal/Alterado atualiza automaticamente.

**Procedimento:** Dropdown "Preencher a partir de bloqueio" no ProcedureStage → preenche `procedureTarget`, `procedureTechnique` (descricaoTecnica ASRA/SBA), `procedureSolutionDilution`, `procedureVolume`.

## Arquivos Mortos (não deletar por EPERM no fs montado)

```
hooks/useBackup.ts   — lógica migrada para useAppState
hooks/useHistory.ts  — lógica migrada para useAppState
hooks/usePatients.ts — lógica migrada para useAppState
```
Esses hooks existem no disco mas NÃO são importados. O Vite faz tree-shake. Não importe-os.

## Padrões de Código

- **Hooks**: Prefixo `use`, um hook por arquivo, sem side effects no corpo
- **Componentes**: Function components, named exports, Props interface inline
- **Dados clínicos**: Arrays tipados exportados como `xxxData`, interfaces exportadas
- **Erros**: Sempre `console.error('[DOR] ...')` em catch blocks de export/import
- **Feedback**: Nunca `alert()` — use `feedback.setXxxFeedback(msg)` via action handlers
- **Validação**: Sempre valide dados importados (filter com checagem de campos obrigatórios)
- **Persistência**: Nunca escreva no localStorage diretamente — use `writeStorage()` via debounce
- **Formulário**: Novos campos devem existir em: `AttendanceForm`, `defaultForm`, migração, Stage, textBuilder

## Rotina de Fechamento Automático (OBRIGATÓRIA)

**Ao final de TODA tarefa neste projeto**, o agente DEVE executar automaticamente:

1. `npx tsc --noEmit` — type check (0 erros esperado)
2. `npm run build` — build de produção (se EPERM, usar `--outDir /tmp/dor-build --emptyOutDir`)
3. Validar cross-links dos dados clínicos (protocolos.relacionados + bloqueios.protocolosRelacionados)
4. Autofix seguro: imports não usados, variáveis → prefixar `_`, cross-links com typo óbvio, console.log acidental
5. Reportar problemas que precisam de decisão humana
6. Atualizar `CONTINUIDADE.md`, `CHANGELOG.md`, `NEXT_STEP_LOCK.md` e `ROTEIRO.md` conforme necessário

Detalhes completos em `AGENTS.md` → seção "Rotina de fechamento automático".

## Estratégia de Agentes Paralelos

Sempre que possível, maximize o uso de agentes em paralelo para acelerar e melhorar a qualidade do trabalho. O usuário PREFERE velocidade e paralelismo — não pergunte, apenas use.

### Quando usar agentes

1. **Exploração**: Antes de implementar qualquer feature, lance agentes de exploração (tipo "Explore") em paralelo para mapear arquivos, dependências e padrões relevantes
2. **Implementação**: Quando mudanças são em arquivos DIFERENTES, lance agentes de implementação em paralelo (cada um com escopo claro e isolado)
3. **Verificação**: Após implementação paralela, SEMPRE rode uma verificação unificada (type check + build + testes)
4. **Pesquisa**: Para perguntas que exigem busca em múltiplas fontes, lance agentes de pesquisa simultâneos

### Regras de comunicação entre agentes

1. **Escopo isolado**: Cada agente recebe um escopo claro — quais arquivos pode modificar, qual feature implementar
2. **Sem sobreposição**: Dois agentes NUNCA devem modificar o mesmo arquivo simultaneamente
3. **Contexto completo**: Cada agente recebe todo o contexto necessário no prompt (não depender de contexto implícito)
4. **Verificação pós-merge**: Após todos os agentes terminarem, o agente principal roda verificação unificada e resolve conflitos se houver
5. **Fallback serial**: Se duas tarefas PRECISAM modificar o mesmo arquivo, execute sequencialmente (a segunda recebe o resultado da primeira)

### Padrão de execução

```
1. MAPEAR   → Agentes de exploração em paralelo (entender o estado atual)
2. PLANEJAR → Dividir trabalho em tarefas independentes por arquivo/módulo
3. EXECUTAR → Agentes de implementação em paralelo (cada um em seu escopo)
4. VERIFICAR → Type check + build + review unificado
5. CORRIGIR → Resolver conflitos ou erros (sequencial se necessário)
```

### Verificação pós-merge (DOR)

```bash
npx tsc --noEmit                    # Type check
npm run build                       # Build produção
# Validar cross-links dados clínicos
node -e "..." # (script de validação de IDs em protocolos.ts e bloqueios.ts)
```

### Quantidade de agentes

- Não há limite fixo — use quantos forem necessários para a tarefa
- Para tarefas grandes (3+ features), lance 3-5 agentes simultâneos
- Para exploração, lance 2-4 agentes buscando aspectos diferentes
- O objetivo é minimizar tempo total, não número de agentes

### Qualidade

- Cada agente deve receber instruções DETALHADAS (interfaces, padrões, regras do projeto)
- Cada agente deve VALIDAR seu próprio trabalho antes de retornar
- O agente principal faz a verificação final integrada

## Próximos Passos (Roadmap)

- [x] PWA manifest + service worker para offline completo
- [x] Suspense loading spinners customizados (SectionLoader com dots animados)
- [x] Testes unitários (vitest) — 531 testes, 18 arquivos (utils, hooks, componentes, dados)
- [x] Bundle optimization — chunk principal 642 kB → 354 kB (-45%)
- [ ] Capacitor (iOS/Android) — empacotar como app nativo
