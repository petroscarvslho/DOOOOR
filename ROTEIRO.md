# Roteiro do Projeto DOR — Clínica da Dor

> **Objetivo:** Guia para abrir qualquer sessão de trabalho no projeto.
> Ler este arquivo ANTES de implementar qualquer coisa.
> Última atualização: 2026-04-02 (revisão automática noturna: tsc ✅, build ✅ 453ms, cross-links ✅, 0 fixes necessários)

---

## 1. Checklist de entrada (faça sempre)

```bash
# 1. Limpar lixo acumulado (SEMPRE rodar primeiro)
#    - Validar cross-links dos dados clínicos (protocolos.relacionados + bloqueios.protocolosRelacionados)
#    - Remover imports não usados, variáveis → prefixar _, console.log acidental
#    - Corrigir cross-links com typo óbvio
#    - Reportar problemas que precisam de decisão humana

# 2. Verificar se compila
npx tsc --noEmit

# 3. Verificar se builda
npm run build

# 4. Subir dev server e testar no browser
npm run dev
```

Se o build falhar por EPERM no `build/`, usar `npm run build -- --outDir /tmp/dor-build --emptyOutDir`.

---

## 2. Arquivos de governança (ler antes de codar)

| Arquivo | Função | Quando ler |
|---------|--------|------------|
| `CLAUDE.md` | Arquitetura, tipos, regras de ouro, padrões de código | Sempre |
| `LAYOUT_MASTERPLAN.md` | Baseline de produto, fronteiras de módulo, MVP | Antes de mudar layout/navegação |
| `AGENTS.md` | Overrides locais de processo e validação | Sempre |
| `VALIDATION.md` | Checklist de validação por ciclo | Ao fechar ciclo |
| `NEXT_STEP_LOCK.md` | Próximo passo travado (soberano) | Antes de começar qualquer trabalho |
| `CONTINUIDADE.md` | Histórico do que já foi feito e validado | Para contexto |
| `CHANGELOG.md` | Log detalhado de mudanças | Para contexto |

---

## 3. Pendências por prioridade

### ✅ P0 — Bugs funcionais (RESOLVIDO)

~~3.1 Cross-links quebrados~~ — Todos os 22 cross-links corrigidos. Validação automatizada confirmou 0 IDs inválidos em `protocolos.ts` e `bloqueios.ts` (verificado em 2026-03-24).

---

### ✅ P1 — Code quality / cleanup (RESOLVIDO)

~~3.2 EPERM no build~~ — Build passa direto com `npm run build` (outDir `./build/`). Sem necessidade de workaround.
~~3.3 Imports/variáveis não usados~~ — Zero erros com `noUnusedLocals` + `noUnusedParameters`.
~~3.4 Strict unused no tsconfig~~ — `noUnusedLocals: true` e `noUnusedParameters: true` já habilitados.
~~3.5 ID Unicode~~ — `migranea` já está sem acento (ASCII puro).

---

### 🟢 P2 — Features planejadas (Roadmap)

#### 3.15 Módulo Documentos (geração automática) ✅ base / 🔧 refinamento
- Geração automatizada de 8 tipos de documento médico a partir do atendimento ativo
- Templates: atestado afastamento, declaração comparecimento, relatório circunstanciado, relatório INSS, relatório limitação funcional, relatório procedimento, encaminhamento (5 especialidades), resumo automático
- Engine de substituição `{{placeholder}}` + blocos condicionais `{{#cidAutorizado}}`
- UI 3 etapas: selecionar → configurar → preview com copiar/imprimir
- Conformidade CFM 2.381/2024 (checklist ético, toggle CID autorizado)
- Persistência de dados profissionais (CRM, especialidade)
- **Pendente**: histórico de documentos, export PDF, templates customizáveis, receituário, solicitação de exames, TCLE inline
- Ver detalhes completos em `ROADMAP_PRE_CAPACITOR.md` → Etapa 0

#### 3.6 PWA manifest + service worker ✅
- ~~Offline completo no celular~~ — manifest.json, sw.js, ícones implementados
- ~~Maior impacto para uso real em consultório~~ — app instalável no celular/desktop
- Pré-requisito para Capacitor — ✅ cumprido

#### 3.7 Suspense loading spinners customizados ✅
- ~~Hoje é "Carregando..." genérico~~ — componente `SectionLoader` com dots animados
- ~~Trocar por skeleton/spinner por módulo~~ — label específico por seção (8 módulos)

#### 3.8 Testes unitários (vitest) ✅
- ~~Priorizar: `useFormState`, `useAppState`, `textBuilder`, `migrations`~~ — 233 testes, 9 arquivos
- ~~Depois: componentes de Stage~~ — 235 testes de componente, 7 arquivos (todos os 7 Stages cobertos)
- Total: **531 testes**, 18 arquivos

#### 3.9 Capacitor (iOS/Android)
- Empacotar como app nativo
- Depende de PWA estar estável primeiro
- Depende de módulo Documentos MVP completo (Etapa 0 do ROADMAP_PRE_CAPACITOR)

#### 3.10 Limpar dados locais (Reset do app) ✅
- ~~Opção acessível no app~~ — botão "Limpar dados locais" no menu Ferramentas do Topbar
- ~~Confirmação dupla~~ — duas etapas de window.confirm
- Limpa localStorage, reseta form/templates/history/patients, navega para início

#### 3.11 Bundle optimization ✅
- ~~Chunk principal 642 kB~~ → Reduzido para **354 kB (99 kB gzip)** (~45% de redução)
- useClinicalSuggestions refatorado para dynamic imports
- Dados clínicos em 8 chunks separados (~480 KB total, carregados sob demanda)
- Zero warnings de INEFFECTIVE_DYNAMIC_IMPORT

#### 3.12 TCLEs ✅
- 9 documentos DOCX (geral + 8 por procedimento) em `documentos/`

---

### ⚪ P3 — Melhorias de arquitetura (não urgente)

#### 3.13 Code-splitting do bundle JS principal ✅
- ~~O chunk principal (`index-*.js`) concentrava 565 kB (157 kB gzip)~~ → Reduzido para **298 kB (85 kB gzip)** (~47% de redução)
- Lazy-load: `useClinicalSuggestions` agora carrega 5 data files via `import()` dinâmico
- Lazy-load: `ProcedureStage` carrega `bloqueiosData` sob demanda
- Lazy-load: `PainStage` carrega `exameFisicoTemplates` sob demanda
- `HomeSection` e `App.tsx` usam `DATA_COUNTS` (módulo leve) em vez de importar dados pesados
- Dados clínicos agora são 6 chunks separados (~270 KB total, carregados sob demanda)

#### 3.14 Refinar peso visual do hero da Home ✅
- ~~Hero competia visualmente com o card principal~~ → Welcome header rebaixado para barra inline discreta
- Hero card: borda teal esquerda, gradiente sutil, sombra elevada, pulse no badge "Em andamento"
- Empty state com ícone estilizado em vez de "+" plain
- Stats inline com números menores e cores neutras
- Responsivo: welcome empilha em telas < 720px

---

## 4. Fora do escopo (não fazer agora)

- Login / autenticação
- Firebase / backend
- Sincronização online
- Dashboard complexo
- ~~Receitas ou atestados eletrônicos~~ → Módulo Documentos implementado (MVP)
- Implementar módulos completos de uma vez
- Prontuário online robusto
- Biblioteca/artigos/estudos acadêmicos
- Import/export como identidade do produto
- Pacientes como eixo da navegação

---

## 5. Regras de ouro (resumo rápido)

1. **Estado centralizado** — toda mutação via `useAppState`
2. **Composition over inheritance** — hooks isolados
3. **localStorage é a única persistência** — debounce 500ms, schema v2
4. **Deep clone só para `instrumentScores`** — resto é spread
5. **Lazy loading** — nunca importar módulos pesados direto no App.tsx
6. **Idioma** — UI em pt-BR, código em inglês

---

## 6. Checklist ao adicionar campo novo

1. Tipo em `AttendanceForm` (`types.ts`)
2. Default em `defaultForm` (`types.ts`)
3. Migração em `migrations.ts` (se necessário)
4. Renderizar no Stage apropriado
5. Incluir no `textBuilder.ts` (se deve aparecer no texto final)

---

## 7. Validação ao fechar ciclo

1. `npx tsc --noEmit` → 0 erros
2. `npm run build` → OK (ou via outDir alternativo)
3. `npm run dev` → testar fluxo tocado
4. Informar arquivos alterados
5. Informar riscos de regressão
6. Screenshot se mexeu em interface (desejável, não obrigatório)
7. Atualizar: `CONTINUIDADE.md`, `CHANGELOG.md`, `NEXT_STEP_LOCK.md`

---

## 8. Hooks mortos (NÃO importar)

```
hooks/useBackup.ts   — migrado para useAppState
hooks/useHistory.ts  — migrado para useAppState
hooks/usePatients.ts — migrado para useAppState
```

Existem no disco por EPERM. Vite faz tree-shake. **Nunca importar.**

---

## 9. Fluxos que devem continuar funcionando

- Preencher atendimento completo (7 stages)
- Salvar/carregar paciente no cadastro local
- Salvar/carregar atendimento no histórico
- Exportar/importar backup JSON
- Editar e restaurar modelos
- Visualizar e imprimir texto final
- Undo/redo no atendimento
- Sugestões clínicas contextuais
- Gerar documentos médicos (8 templates) a partir do atendimento ativo

---

## 10. Ordem de implementação obrigatória (do LAYOUT_MASTERPLAN)

```
1. Shell          ✅ feito
2. Home           ✅ feito
3. Atendimento    ✅ feito (7 stages)
4. Protocolos     ✅ feito (browser)
5. Bloqueios      ✅ feito (browser)
6. Doses          ✅ feito (browser)
7. Referência     ✅ feito (browser)
8. Limpeza legado ✅ feito (P0 + P1 resolvidos, cross-links validados, strict unused habilitado)
```

---

> **Quando em dúvida, pergunte:** "Isso deixa o app mais clínico, mais operacional e mais rápido de usar?"
> Se não, não entra.
