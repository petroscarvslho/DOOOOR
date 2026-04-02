# Roadmap DOR — Clínica da Dor

> **Gerado em:** 2026-03-25
> **Baseado em:** Análise completa de 60+ arquivos fonte, documentação, testes, build e dados clínicos.
> **Princípio:** "Isso deixa o app mais clínico, mais operacional e mais rápido de usar?"

---

## Snapshot do projeto (hoje)

| Métrica | Valor |
|---------|-------|
| Linhas de código (TS/TSX) | ~17.600 |
| CSS | 8.105 linhas |
| Bundle principal (JS) | 328 kB (92 kB gzip) |
| Bundle total (todos chunks) | ~746 kB (202 kB gzip) |
| Testes | 233 passing (9 arquivos) |
| Type check | ✅ 0 erros |
| Build | ✅ OK |
| Cross-links clínicos | ✅ 100% válidos |
| Protocolos | 29 |
| Bloqueios | 23 |
| Doses | 62 |
| Instrumentos | 18 |
| Referências rápidas | 53 |
| Templates de exame | 12 regiões |
| Campos do formulário | 82+ |

---

## Diagnóstico: O que está bom

1. **Arquitetura sólida** — Estado centralizado (useAppState), composition hooks, lazy loading, schema versionado
2. **Fluxo clínico completo** — 7 stages cobrindo contexto → dor → segurança → síntese → plano → procedimento → alta
3. **Dados clínicos ricos** — 29 protocolos, 23 bloqueios com técnica ASRA/SBA, 62 medicamentos com NNT
4. **Cross-links funcionais** — Navegação entre módulos com pendingSearch
5. **Guia clínico inteligente** — ClinicalPathwayPanel com sugestões por fase, expandíveis inline
6. **IA integrada** — 5 providers, contexto clínico automático
7. **Evolução do paciente** — Gráfico SVG de NRS/PEG + timeline de tratamentos
8. **PWA** — Instalável, offline-capable
9. **Auto-preenchimento** — Exame físico por região + procedimento a partir de bloqueio
10. **Build otimizado** — Code-splitting com 6 chunks de dados lazy-loaded

---

## Diagnóstico: Problemas e gaps

### 🔴 Críticos (segurança / integridade)

| # | Problema | Onde | Impacto |
|---|----------|------|---------|
| C1 | **XSS no AIChatPanel** — `dangerouslySetInnerHTML` com resposta da IA sem sanitização | AIChatPanel.tsx:326 | API comprometida pode injetar scripts, ler API keys do localStorage |
| C2 | **Sem validação de formulário** — Nenhuma validação de formato (data, telefone, range numérico) | Todos os Stages | Dados inválidos salvos silenciosamente |
| C3 | **localStorage sem warning de quota** — writeStorage retorna false mas caller não notifica usuário | useAppState.ts | Perda silenciosa de dados |

### 🟡 Importantes (qualidade / manutenção)

| # | Problema | Onde | Impacto |
|---|----------|------|---------|
| I1 | **28 componentes sem teste** — Zero testes de UI/integração | Todos os components/ | Regressões não detectadas |
| I2 | **CSS com ~20% de bloat** — ~1.600 linhas duplicadas ou não usadas | index.css (8.105 linhas) | Bundle CSS 20% maior que necessário |
| I3 | **Acessibilidade parcial** — Falta skip-link, aria-controls inconsistente, sem aria-invalid em forms | Vários componentes | Inacessível para leitores de tela |
| I4 | **Sem limpeza automática de histórico** — Cresce indefinidamente no localStorage | useAppState.ts | Risco de atingir quota (5-10 MB) |
| I5 | **AI error handling fraco** — Erros de API só logam no console, sem feedback ao usuário | AISettingsModal.tsx | Usuário não sabe por que IA não responde |

### 🔵 Oportunidades (features que faltam)

| # | Feature | Justificativa |
|---|---------|---------------|
| O1 | **WOMAC** (instrumento) | Padrão-ouro para joelho/quadril — 2ª articulação mais atendida |
| O2 | **Tópicos** (doses) | Diclofenaco gel, capsaicina creme — usados diariamente |
| O3 | **Red flags sistêmicos** | Arterite temporal, polimialgia, vasculite — faltam em referencia.ts |
| O4 | **Interações medicamentosas** | Opioides + SNRI, polypharmacy — campo novo em Dose |
| O5 | **Guia de ultrassom** | Posicionamento de probe por bloqueio — complemento prático |
| O6 | **Template mão/punho detalhado** | Exame genérico para MS — falta síndrome do túnel do carpo |
| O7 | **Capacitor** (iOS/Android) | Empacotamento nativo — dependia de PWA (já feito) |

---

## Roadmap: 6 fases

### Fase 0 — Segurança e integridade (1-2 sessões)
> **Objetivo:** Eliminar riscos de dados corrompidos e vetores de ataque.
> **Não muda nada visível para o usuário.**

| Task | Descrição | Arquivo(s) | Esforço |
|------|-----------|------------|---------|
| 0.1 | Sanitizar HTML da IA — usar escape de entidades HTML antes do dangerouslySetInnerHTML, ou trocar por renderização segura (text nodes + formatação manual) | AIChatPanel.tsx | Pequeno |
| 0.2 | Validação de formulário — normalizeScaleValue já existe para 0-10; adicionar validação de data ISO, telefone BR, e ranges numéricos nos Stages | PainStage, ContextStage, SafetyStage, formatters.ts | Médio |
| 0.3 | Warning de quota — calcular tamanho estimado do localStorage e mostrar toast quando > 80% | storage.ts, useAppState.ts, useFeedback.ts | Pequeno |
| 0.4 | Limpeza automática de histórico — opção "Manter últimos N atendimentos" ou warning quando > 200 | useAppState.ts | Pequeno |
| 0.5 | Validar baseUrl da AI config — verificar se é URL válida antes de fetch | AISettingsModal.tsx | Mínimo |

**Critério de saída:** XSS corrigido, formulário não aceita lixo, quota monitorada.

---

### Fase 1 — Testes de componentes (2-3 sessões)
> **Objetivo:** Cobertura mínima dos 7 Stages + componentes críticos.
> **Permite refatorar com segurança depois.**

| Task | Descrição | Prioridade |
|------|-----------|------------|
| 1.1 | Testes dos 7 Stages — render, onChange, chips/toggles, validação visual | Alta |
| 1.2 | Teste do AttendanceSection — stage navigation, collapse, preview | Alta |
| 1.3 | Teste do ErrorBoundary — error capture, export de backup | Média |
| 1.4 | Teste do AIChatPanel — envio, abort, formatação de resposta | Média |
| 1.5 | Teste do InstrumentosSection — questionário, scoring, persistência | Média |
| 1.6 | Teste do ClinicalPathwayPanel — sugestões, expansão, navegação cruzada | Baixa |

**Meta:** 400+ testes, cobrindo lógica de negócio + interações básicas de UI.
**Critério de saída:** Stages testados, ErrorBoundary testado, nenhum componente com lógica complexa sem teste.

---

### Fase 2 — Dados clínicos v2 (2-3 sessões)
> **Objetivo:** Expandir cobertura clínica nas áreas mais usadas no dia a dia.

| Task | Descrição | Impacto clínico |
|------|-----------|----------------|
| 2.1 | **WOMAC** — Adicionar instrumento completo (24 questões, 3 subescalas) | Joelho/quadril — caso mais comum depois de lombar |
| 2.2 | **Tópicos** — Adicionar 4-5 medicações tópicas (diclofenaco gel, capsaicina, mentol, lidocaína patch) | Prescrição diária |
| 2.3 | **Red flags sistêmicos** — Arterite temporal, polimialgia reumática, vasculite, mielopatia cervical | Segurança clínica |
| 2.4 | **Aliases clínicos** — Expandir CLINICAL_ALIASES para cefaleia em salvas, whiplash, mielopatia, systemic diseases | Sugestões mais inteligentes |
| 2.5 | **Template mão/punho** — Detalhamento para síndrome do túnel do carpo, Finkelstein, nervo ulnar | Exame mais preciso |
| 2.6 | **Interações** — Adicionar campo `interacoes[]` na interface Dose para polypharmacy warnings | Segurança farmacológica |

**Critério de saída:** WOMAC aplicável, tópicos prescritíveis, red flags expandidos, cross-links validados.

---

### Fase 3 — UX e acessibilidade (2-3 sessões)
> **Objetivo:** App mais profissional, acessível e rápido de operar.

| Task | Descrição | Justificativa |
|------|-----------|---------------|
| 3.1 | **CSS cleanup** — Remover ~1.600 linhas de CSS morto/duplicado, consolidar media queries | Bundle CSS 20% menor |
| 3.2 | **Acessibilidade WCAG 2.1 AA** — Skip-link, aria-controls nos colapsáveis, aria-invalid nos forms, focus management | Obrigatório para app médico profissional |
| 3.3 | **Keyboard navigation completa** — Tab order nos Stages, Enter para expandir/colapsar, Escape para fechar painéis | Velocidade operacional |
| 3.4 | **Export PDF** — Gerar PDF do atendimento (via html2canvas ou jsPDF) em vez de só texto/impressão | Compartilhamento com paciente |
| 3.5 | **Busca global** — Ctrl+K para buscar em protocolos, doses, bloqueios, referência de uma vez | Velocidade operacional |
| 3.6 | **Favoritos/recentes por módulo** — Marcar protocolos/bloqueios/doses usados frequentemente | Acesso rápido no dia a dia |

**Critério de saída:** CSS < 6.500 linhas, WCAG AA nos forms, keyboard navigation funcional.

---

### Fase 4 — App nativo (2-4 sessões)
> **Objetivo:** DOR rodando como app nativo em iOS e Android.
> **Pré-requisitos:** PWA ✅, testes ✅, segurança ✅

| Task | Descrição |
|------|-----------|
| 4.1 | **Capacitor init** — Inicializar Capacitor com iOS + Android targets |
| 4.2 | **Adaptar storage** — Capacitor Preferences em vez de localStorage (mais confiável em mobile) |
| 4.3 | **Splash + icons** — Tela de splash e ícones nativos (1024x1024 base) |
| 4.4 | **Safe area** — Ajustar padding para notch/dynamic island (iOS) e navigation bar (Android) |
| 4.5 | **Haptics** — Feedback tátil em ações críticas (salvar, deletar, alerta) |
| 4.6 | **Build + teste** — TestFlight (iOS) e Internal Testing (Android) |
| 4.7 | **Publicar** — App Store e Google Play (ou distribuição interna via Ad Hoc/APK) |

**Critério de saída:** App instalável e funcional em iOS e Android via Capacitor.

---

### Fase 5 — Evolução do produto (backlog contínuo)
> **Objetivo:** Features que aumentam o valor mas não são urgentes.

| Task | Descrição | Prioridade |
|------|-----------|------------|
| 5.1 | **Sync entre dispositivos** — Export/import automático via iCloud/Google Drive | Média |
| 5.2 | **Templates de conduta** — Condutas salvas reutilizáveis (ex: "fibromialgia padrão") | Média |
| 5.3 | **Relatório de atendimentos** — Resumo mensal (total, por tipo, por hipótese) | Baixa |
| 5.4 | **Compartilhar caso** — Gerar link/QR com caso anonimizado para discussão clínica | Baixa |
| 5.5 | **Timer de procedimento** — Cronômetro inline durante execução de bloqueio | Baixa |
| 5.6 | **Import de instrumentos custom** — Permitir adicionar escalas novas via JSON | Baixa |
| 5.7 | **Fotos clínicas** — Anexar foto ao atendimento (stored as base64 no localStorage) | Média |
| 5.8 | **Notificações de retorno** — Lembrete quando paciente tem retorno programado | Média |
| 5.9 | **Multi-idioma** — Internacionalização (inglês como segundo idioma) | Baixa |

---

## Fora do escopo (confirmado)

Itens que **NÃO entram** no roadmap por decisão de produto:

- ❌ Login / autenticação
- ❌ Firebase / backend
- ❌ Sincronização online (exceto via export/import file)
- ❌ Dashboard complexo
- ❌ Receitas ou atestados eletrônicos
- ❌ Prontuário online robusto
- ❌ Biblioteca/artigos/estudos acadêmicos
- ❌ Dark mode (removido — decisão do usuário)
- ❌ Sistema administrativo

---

## Ordem recomendada de execução

```
Fase 0 (Segurança)     ██████░░░░░░░░  1-2 sessões    ← COMEÇAR AQUI
Fase 1 (Testes)         ████████░░░░░░  2-3 sessões
Fase 2 (Dados v2)       ████████░░░░░░  2-3 sessões    ← pode paralelar com Fase 1
Fase 3 (UX/a11y)        ████████░░░░░░  2-3 sessões
Fase 4 (Capacitor)      ██████████░░░░  2-4 sessões
Fase 5 (Evolução)       ██████████████  contínuo
```

**Nota sobre paralelismo:** Fases 1 e 2 podem rodar em paralelo porque modificam arquivos diferentes (testes vs dados clínicos). Fase 0 é pré-requisito para tudo.

---

## Dívidas técnicas conhecidas

| Dívida | Severidade | Quando resolver |
|--------|-----------|-----------------|
| 3 hooks mortos (useBackup, useHistory, usePatients) | Baixa | Nunca (EPERM no fs montado, Vite faz tree-shake) |
| CSS 8.105 linhas com ~20% bloat | Média | Fase 3 |
| Build dir 21 MB (inclui assets não-comprimidos) | Baixa | Fase 4 (Capacitor otimiza) |
| Sem code coverage report nos testes | Baixa | Fase 1 (adicionar vitest --coverage) |
| AI responses sem rate limiting | Baixa | Fase 5 |

---

## Métricas de sucesso por fase

| Fase | Métrica | Target |
|------|---------|--------|
| 0 | Vulnerabilidades XSS | 0 |
| 0 | Campos com validação de formato | ≥ 5 (data, hora, telefone, NRS, PEG) |
| 1 | Testes totais | ≥ 400 |
| 1 | Componentes com teste | ≥ 15 (hoje: 0) |
| 2 | Instrumentos | ≥ 19 (+WOMAC) |
| 2 | Medicações | ≥ 66 (+tópicos) |
| 3 | CSS linhas | < 6.500 |
| 3 | Acessibilidade WCAG AA | Pass em forms + navigation |
| 4 | App nativo funcional | iOS + Android |

---

> **Quando em dúvida, pergunte:** "Isso deixa o app mais clínico, mais operacional e mais rápido de usar?"
> Se não, não entra.
