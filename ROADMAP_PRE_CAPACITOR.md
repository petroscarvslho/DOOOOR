# Roadmap Pré-Capacitor — Perfeição MVP

> **Objetivo:** Lista exaustiva de tudo que precisa ser corrigido/melhorado antes de empacotar com Capacitor.
> Cada item é independente e pode ser feito em qualquer ordem (salvo dependências marcadas).
> Última atualização: 2026-03-28 (baseado em audit triplo: UX/func, CSS/perf, dados clínicos)

---

## ETAPA 0 — MÓDULO DOCUMENTOS (MVP) ✅ Implementado / 🔧 Em refinamento

> **Objetivo:** Geração automatizada de documentos médicos a partir dos dados do atendimento.
> **Base legal:** Resolução CFM 2.381/2024. Referência completa em `src/data/referencia-documentos-cfm.md`.

### 0.1 Infraestrutura base ✅
- [x] `src/data/documentTemplates.ts` — 8 templates com campos, checklist ético, modelo de texto
- [x] `src/utils/documentBuilder.ts` — engine de substituição `{{placeholder}}` + blocos condicionais `{{#cidAutorizado}}...{{/cidAutorizado}}`
- [x] `src/components/DocumentsSection.tsx` — UI 3 etapas (selecionar → configurar → preview)
- [x] Integração: types.ts (SectionKey 'documentos'), App.tsx (lazy load), Sidebar, index.css (~275 linhas)
- [x] Persistência de dados profissionais em localStorage (`dor_professional_info`)
- [x] Auto-preenchimento a partir do form ativo (nome, data, queixa, scores, procedimento)

### 0.2 Templates implementados ✅
| # | Template | Categoria | Risco |
|---|----------|-----------|-------|
| 1 | Atestado de afastamento | atestado | alto |
| 2 | Declaração de comparecimento | atestado | baixo |
| 3 | Relatório circunstanciado | relatorio | alto |
| 4 | Relatório para INSS | relatorio | alto |
| 5 | Relatório de limitação funcional | relatorio | medio |
| 6 | Relatório de procedimento realizado | relatorio | medio |
| 7 | Encaminhamento (fisio/reumato/orto/psico/psiq) | encaminhamento | baixo |
| 8 | Resumo automático do atendimento | resumo | baixo |

### 0.3 Melhorias pendentes (próximas sessões)
- [x] **Validação obrigatória** — campos mínimos por template com asterisco visual + bloqueio de avanço ✅
- [x] **Receituário simples** — template de receita com medicamentos do form.conduct ✅
- [x] **Solicitação de exames** — template com exames e justificativa clínica ✅
- [x] **Aviso de responsabilidade** — banner amarelo no preview ✅
- [ ] **Histórico de documentos gerados** — salvar em localStorage com data, tipo, paciente
- [ ] **Exportar documento como PDF** — usar print CSS dedicado ou jsPDF
- [ ] **Templates customizáveis** — permitir edição do modelo base (como já faz com TemplatesCard)
- [ ] **Campos CID-10 com autocomplete** — dropdown pesquisável de CIDs comuns em dor crônica
- [ ] **Assinatura digital** — placeholder para futuro certificado digital ICP-Brasil
- [ ] **TCLE inline** — gerar TCLE pré-preenchido a partir do procedimento selecionado (9 TCLEs já existem em `documentos/`)

### 0.4 Conformidade CFM 2.381/2024
- [x] Checklist ético por template (orientações ao profissional)
- [x] Toggle CID autorizado (não incluir sem consentimento do paciente)
- [x] Campos de destinatário e finalidade em relatórios
- [x] Referência completa da resolução salva no projeto
- [x] **Aviso de responsabilidade** — banner amarelo no preview ✅
- [ ] **Log de consentimento CID** — registrar se paciente autorizou inclusão do CID

---

## ETAPA 1 — DADOS CLÍNICOS COMPLETOS (Alta prioridade) ✅

### 1.1 Preencher descricaoTecnica dos 9 bloqueios vazios ✅ (já preenchidas)
**Arquivo:** `src/data/bloqueios.ts`
**Impacto:** Usuário clica em "Preencher a partir de bloqueio" no ProcedureStage e recebe campo vazio.

Bloqueios sem descricaoTecnica:
- [ ] `faceta-lombar` — RF faceta lombar medial branch (técnica Bogduk)
- [ ] `trigger-point` — Agulhamento seco/úmido de PG miofascial
- [ ] `nervo-geniculado` — Bloqueio dos nervos geniculados superomedial/superolateral/inferolateral
- [ ] `hidrodisseccao-carpo` — Hidrodissecção do nervo mediano no túnel do carpo USG-guiado
- [ ] `hidrodisseccao-ciatico` — Hidrodissecção do nervo ciático USG-guiado
- [ ] `proloterapia` — Proloterapia com dextrose hipertônica 15-25%
- [ ] `occipital-maior` — Bloqueio do nervo occipital maior USG-guiado
- [ ] `supraescapular` — Bloqueio do nervo supraescapular USG-guiado
- [ ] `cluneal-superior` — Bloqueio dos nervos cluneal superiores USG-guiado

### 1.2 Adicionar procedimentos às 2 condutas vazias ✅
**Arquivo:** `src/data/condutas.ts`

- [x] `neuropatica-generica` — 5 procedimentos (PRF, simpático, estimulação medular, ketamina IV, lidocaína IV)
- [x] `lombalgia-aguda` — 3 procedimentos (trigger point, epidural interlaminar, faceta lombar)

### 1.3 Preencher terceiraLinha vazia em 3 condutas ✅
**Arquivo:** `src/data/condutas.ts`

- [x] `cervicalgia-cronica` — 4 medicamentos (tramadol, tapentadol, metadona, toxina botulínica)
- [x] `dor-sacroiliaca` — 3 medicamentos (tramadol, tapentadol, duloxetina)
- [x] `lombalgia-aguda` — 2 medicamentos (tramadol, codeína + paracetamol)

### 1.4 Adicionar protocolosRelacionados à conduta dor-joelho-cronica ✅
**Arquivo:** `src/data/condutas.ts`
- [x] Linkado com `osteoartrite` de protocolos.ts

---

## ETAPA 2 — ROBUSTEZ DO CÓDIGO (Alta prioridade) ✅

### 2.1 Console.error nos catch blocks ✅
**Arquivo:** `src/hooks/useAppState.ts`
- [x] `handleExportState`, `handleExportAttendance`, `handleExportAttendanceJSON`, `handleExportHistoryCSV` — todos com logging

### 2.2 Validação de entrada no handleLoadPatient ✅
**Arquivo:** `src/hooks/useAppState.ts`
- [x] Null/undefined checks + validação de campos obrigatórios + logging detalhado

### 2.3 SuggestionsPanel marcado dead code ✅
**Arquivo:** `src/components/SuggestionsPanel.tsx`
- [x] Comentário de dead code adicionado (EPERM impede remoção)

### 2.4 Precache do Service Worker melhorado ✅
**Arquivo:** `public/sw.js`
- [x] manifest.json adicionado ao PRECACHE_URLS
- [x] Handler especializado para Google Fonts (cache-first + fallback)

### 2.5 Meta tags PWA completadas ✅
**Arquivo:** `index.html`
- [x] Fallback favicon.ico adicionado

---

## ETAPA 3 — CSS CLEANUP (Média prioridade)

### 3.1 Remover classes CSS não utilizadas (~209 classes)
**Arquivo:** `src/index.css`
- [ ] Identificar e remover classes mortas (estimativa: 200+ classes, ~500-800 linhas)
- [ ] Classes candidatas a remoção incluem: `home-action-buttons`, `home-action-card`, `home-bridge-*`, `history-*-summary`, `category-badge`, `category-checklist`, `closing-warning*`, `form-section-head-copy`, `form-section-kicker`
- [ ] Fazer em lotes pequenos + build pra garantir que nada quebra

### 3.2 Consolidar seletores CSS duplicados (~108 duplicados)
**Arquivo:** `src/index.css`
- [ ] Identificar seletores que aparecem 2+ vezes e consolidar regras
- [ ] Estimativa: redução de ~300-500 linhas

### 3.3 Consolidar media queries fragmentadas
**Arquivo:** `src/index.css`
- [ ] Agrupar todas as regras do mesmo breakpoint em um único bloco
- [ ] Breakpoints a consolidar: `720px` (8 ocorrências), `480px` (19 ocorrências), `768px` (8 ocorrências)
- [ ] Estabelecer sistema de breakpoints claro: sm (480), md (720), lg (960)

### 3.4 Criar sistema de design tokens CSS
**Arquivo:** `src/index.css`
- [ ] Criar variáveis para spacing: `--spacing-xs: 0.25rem`, `--spacing-sm: 0.5rem`, `--spacing-md: 1rem`, `--spacing-lg: 1.5rem`, `--spacing-xl: 2rem`
- [ ] Criar variáveis semânticas de cor: `--text-primary`, `--text-secondary`, `--text-muted`, `--text-on-primary`
- [ ] Criar variáveis de sombra: `--shadow-sm`, `--shadow-md`, `--shadow-lg` (consolidar 103 box-shadow)
- [ ] Migrar hardcoded px/hex para tokens gradualmente

### 3.5 Garantir focus states em todos os elementos interativos
**Arquivo:** `src/index.css`
- [ ] Auditar botões, links, inputs para focus-visible states
- [ ] Adicionar outline ou box-shadow focus para acessibilidade WCAG 2.1 AA
- [ ] Garantir que chips, filter pills e toggle buttons tenham focus visível

---

## ETAPA 4 — PERFORMANCE REACT (Média prioridade)

### 4.1 Adicionar React.memo nos componentes Stage
**Arquivos:** `src/components/stages/*.tsx`
- [ ] `ContextStage` — wrappear com React.memo
- [ ] `PainStage` — wrappear com React.memo
- [ ] `SafetyStage` — wrappear com React.memo
- [ ] `SynthesisStage` — wrappear com React.memo
- [ ] `PlanStage` — wrappear com React.memo
- [ ] `ProcedureStage` — wrappear com React.memo
- [ ] `ClosingStage` — wrappear com React.memo

### 4.2 Adicionar React.memo nos componentes pesados
**Arquivos:** `src/components/*.tsx`
- [ ] `ClinicalPathwayPanel` — componente grande que recebe form+suggestions
- [ ] `PatientEvolutionPanel` — gráfico SVG + cálculos
- [ ] `Sidebar` — renderiza lista de seções
- [ ] `Topbar` — barra fixa
- [ ] `SupportFrame` — wrapper de cards

### 4.3 Memoizar callbacks com useCallback
**Arquivo:** `src/components/ClinicalPathwayPanel.tsx`
- [ ] `applyToConduct` — novo callback a cada render
- [ ] `applyToProcedure` — novo callback a cada render
- [ ] `applyExamTemplate` — novo callback a cada render

**Arquivo:** `src/components/AttendanceSection.tsx`
- [ ] `getStageProgress()` — cria novo array a cada render

**Arquivo:** `src/components/BloqueiosSection.tsx`
- [ ] `extractDoseReferences()` — executa a cada render mesmo sem mudança

### 4.4 Eliminar inline styles
**Arquivos:** Múltiplos componentes (36+ instâncias)
- [ ] Mover `style={{ ... }}` inline para classes CSS
- [ ] Priorizar: `BloqueiosSection.tsx`, `Topbar.tsx`, Stage components
- [ ] Criar CSS utility classes para padrões repetidos (`cursor-pointer`, `block`, `margin-bottom-sm`)

### 4.5 Memoizar computações caras com useMemo
**Arquivo:** `src/components/ClinicalPathwayPanel.tsx`
- [ ] Memoizar resultado de `find()` operations em arrays de dados clínicos
- [ ] Memoizar `renderDetail()` JSX quando dados não mudam

**Arquivo:** `src/components/AttendanceSection.tsx`
- [ ] Memoizar `filledCount` calculation

---

## ETAPA 5 — BUNDLE / CODE-SPLITTING (Baixa prioridade) ✅

### 5.1 Resolver warnings de INEFFECTIVE_DYNAMIC_IMPORT ✅
**Arquivos:** `ClinicalPathwayPanel.tsx`, `ProcedureStage.tsx` + Section components
- [x] Dados clínicos (protocolos, doses, bloqueios, instrumentos, referencia) são importados estaticamente em `useClinicalSuggestions` e em Section components, tornando os dynamic imports ineficazes
- [x] Opção A: Mover useClinicalSuggestions para lazy-load
- [x] Opção B: Remover dynamic imports duplicados e aceitar bundle maior
- [x] Opção C: Extrair engine de sugestões para web worker

### 5.2 Lazy-load condutas.ts sob demanda ✅
**Arquivo:** `src/data/condutas.ts` (116 KB)
- [x] Só carregar quando diagnóstico for selecionado no SynthesisStage
- [x] Atualmente importado estaticamente em ClinicalPathwayPanel

### 5.3 Otimizar chunk principal (637 kB → meta: < 500 kB) ✅
- [x] Identificar top contributors ao bundle com `npx vite-bundle-visualizer`
- [x] Considerar separar examGuide (68 KB) e exameFisico (22 KB) em chunks separados
- [x] Meta: chunk principal < 500 kB

---

## ETAPA 6 — UX POLISH (Baixa prioridade)

### 6.1 Touch target do botão de atalhos no Topbar ✅
**Arquivo:** `src/components/Topbar.tsx`
- [x] Botão de atalhos usa `minHeight: 36px` inline — deveria ser 44px (WCAG)
- [x] Mover para CSS class

### 6.2 Melhorar empty states ✅
- [x] Verificar todos os módulos quando não há dados (pacientes vazio, histórico vazio, etc.)
- [x] Garantir mensagem amigável + CTA em cada empty state

### 6.3 Loading states para dados lazy-loaded
- [ ] ClinicalPathwayPanel: mostrar skeleton enquanto carrega condutas
- [ ] SynthesisStage: mostrar loading enquanto carrega diagnósticos

### 6.4 Feedback visual de salvamento
- [ ] Indicador visual no Topbar/ActionBar quando dados são persistidos (debounce 500ms)
- [ ] Ícone de "salvo" ou "salvando..." discreto

### 6.5 Impressão (print CSS) ✅
**Arquivo:** `src/index.css`
- [x] Auditar @media print — verificar se todo o texto final é impresso corretamente
- [x] Esconder sidebar, topbar, action bar na impressão
- [x] Garantir quebras de página adequadas

---

## ETAPA 7 — TESTES (Baixa prioridade)

### 7.1 Aumentar cobertura de testes
- [x] Testar ClinicalPathwayPanel (componente complexo, zero testes)
- [ ] Testar PatientEvolutionPanel (gráfico + cálculos)
- [ ] Testar HomeSection (renderização de módulos, recent items)
- [ ] Testar Topbar (ações, menu)
- [ ] Testar Sidebar (navegação)

### 7.2 Testes de integração
- [ ] Teste end-to-end: preencher atendimento completo → salvar → carregar → verificar texto
- [ ] Teste de migração: schema v1 → v2 → v3 com dados reais
- [ ] Teste de import/export: exportar JSON → importar → verificar integridade

### 7.3 Testes de dados clínicos ✅
- [x] Validação automatizada de cross-links (rodar em CI)
- [x] Validação de completude (nenhum campo crítico vazio)
- [x] Validação de IDs únicos em cada arquivo de dados

---

## ETAPA 8 — DOCUMENTAÇÃO (Antes do Capacitor)

### 8.1 Atualizar CLAUDE.md
- [ ] Atualizar contagens: 34 bloqueios, 83 doses, 29 protocolos, 22 condutas
- [ ] Adicionar seção sobre ClinicalPathwayPanel e PatientEvolutionPanel
- [ ] Documentar sistema de diagnóstico/condutas (schema v3)
- [ ] Atualizar linha count dos arquivos

### 8.2 Atualizar ROTEIRO.md
- [ ] Marcar Capacitor como próximo após este roadmap
- [ ] Adicionar referência a este arquivo

### 8.3 Limpar arquivos TCLE do root ✅
- [x] Mover `TCLE_*.docx` para pasta `documentos/` ou `tcle/`

---

## RESUMO POR PRIORIDADE

| Etapa | Items | Concluído | Prioridade | Estimativa |
|-------|-------|-----------|-----------|------------|
| 0. Documentos MVP | 13 items | 10/13 ✅ | 🔴 Alta | 1 sessão |
| 1. Dados clínicos | 15 items | 15/15 ✅ | ✅ Feito | - |
| 2. Robustez código | 5 items | 5/5 ✅ | ✅ Feito | - |
| 3. CSS cleanup | 5 items | - | 🟡 Média | 2-3 sessões |
| 4. Performance React | 5 items | - | 🟡 Média | 1-2 sessões |
| 5. Bundle | 3 items | 3/3 ✅ | 🟢 Baixa | 1 sessão |
| 6. UX polish | 5 items | 3/5 | 🟢 Baixa | 1 sessão |
| 7. Testes | 3 items | 1/3 | 🟢 Baixa | 2 sessões |
| 8. Documentação | 3 items | 1/3 | 🟢 Baixa | 1 sessão |
| **TOTAL** | **57 items** | **17/57** | | **~12-16 sessões** |

---

## ORDEM SUGERIDA DE EXECUÇÃO

```
Sessão 1:  Etapa 0.3 (Documentos — histórico + PDF + validação obrigatória)
Sessão 2:  Etapa 0.3 cont. (receituário + solicitação exames + TCLE inline)
Sessão 3:  Etapa 0.4 (conformidade CFM — aviso responsabilidade + log CID)
Sessão 4:  Etapa 1.1 (9 descricaoTecnica) — paralelizável com agentes
Sessão 5:  Etapa 1.2-1.4 (condutas) + Etapa 2 (robustez código)
Sessão 6:  Etapa 3.1 (CSS classes mortas — maior impacto)
Sessão 7:  Etapa 3.2-3.3 (CSS duplicados + media queries)
Sessão 8:  Etapa 3.4-3.5 (design tokens + focus states)
Sessão 9:  Etapa 4.1-4.2 (React.memo)
Sessão 10: Etapa 4.3-4.5 (useCallback + inline styles + useMemo)
Sessão 11: Etapa 6 (UX polish restante) + Etapa 7 (testes Documentos)
Sessão 12: Etapa 8 (docs) → ✅ PRONTO PARA CAPACITOR
```

---

> **Critério de "MVP perfeito":** Todas as etapas 1-2 concluídas, etapas 3-4 com 80%+ dos items, etapas 5-8 com items críticos feitos.
> Depois disso → Capacitor.
