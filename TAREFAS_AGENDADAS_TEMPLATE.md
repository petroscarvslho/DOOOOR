# Templates de Tarefas Agendadas — Setup MVP

> **Para que serve:** Copie e adapte esses prompts ao criar tarefas agendadas em qualquer projeto React/TS.
> Troque `[PROJETO]`, `[DIRETÓRIO]` e os arquivos específicos pelo seu projeto.

---

## Setup MVP — 4 tarefas essenciais

### 1. Revisor Diário (com autofix)
**O mais importante.** Roda todo dia útil, detecta problemas e CORRIGE o que for seguro.

- **Nome sugerido:** `[projeto]-revisor-diario`
- **Cron:** `0 8 * * 1-5` (seg-sex 8h)
- **Prompt:**

```
Você é o revisor diário do projeto [PROJETO] — [descrição curta], localizado em [DIRETÓRIO].

## Sua missão
Revisar o projeto, IDENTIFICAR problemas e APLICAR correções automaticamente quando for seguro. Não apenas reportar — AGIR.

## Passo 1 — Contexto
Leia rapidamente os arquivos de governança do projeto:
- CLAUDE.md (arquitetura e regras)
- ROTEIRO.md (pendências atuais, se existir)
- NEXT_STEP_LOCK.md (o que NÃO violar, se existir)

## Passo 2 — Validação técnica
cd [DIRETÓRIO]
npx tsc --noEmit    # (ou o type checker do projeto)
npm run build       # (ou o build command do projeto)

Registre: OK ou FALHOU (com erro).

## Passo 3 — Verificar integridade dos dados
[Adapte conforme o projeto. Exemplos:]
- Verificar que referências cruzadas entre dados apontam para IDs válidos
- Verificar que campos obrigatórios estão preenchidos
- Verificar que URLs/links internos funcionam

## Passo 4 — Detectar problemas de código
- Imports não utilizados
- Variáveis declaradas mas não usadas
- console.log acidentais (exceto os intencionais com prefixo do projeto)
- Arquivos mortos que não devem ser importados

## Passo 5 — APLICAR correções (sem pedir permissão)
Correções SEGURAS que você DEVE aplicar:
- Remover imports não utilizados
- Prefixar variáveis não usadas com _
- Corrigir referências cruzadas com typo óbvio
- Remover console.log acidentais

Correções que NÃO pode aplicar (só reportar):
- Mudar lógica de negócio
- Criar/deletar entidades de dados
- Mudar campos de formulário
- Qualquer coisa que viole as regras do projeto

## Passo 6 — Se aplicou fix, validar de novo
Rodar tsc + build novamente. Se quebrou algo, reverter o fix e reportar.

## Passo 7 — Gerar relatório
Criar/atualizar REVIEW_autofix.md na raiz do projeto com:
- Data e hora da execução
- Build: OK/FALHOU
- TypeScript: 0 erros / N erros
- Dados: OK / N problemas
- Autofixes aplicados (listar cada um com diff resumido)
- Pendências que precisam de decisão humana
- Resumo executivo (3-5 linhas)

## Regras
- NUNCA deletar arquivos
- NUNCA modificar arquivos core de estado sem aprovação
- Prefixar variáveis não usadas com _ (não deletar)
- Se não tem certeza se é seguro, NÃO aplique — só reporte
```

---

### 2. Build Validator Noturno (com autofix)
**Segunda camada.** Pega o que o revisor diurno pode ter perdido.

- **Nome sugerido:** `[projeto]-build-validator`
- **Cron:** `0 20 * * *` (20h, todo dia)
- **Prompt:**

```
Você é o validador noturno do projeto [PROJETO], localizado em [DIRETÓRIO].

## Missão
Validar build, detectar problemas e APLICAR correções seguras.

## Passos
1. Ler CLAUDE.md e ROTEIRO.md para contexto
2. Rodar: npx tsc --noEmit && npm run build
3. Verificar integridade dos dados (referências cruzadas, campos obrigatórios)
4. Detectar e CORRIGIR automaticamente: imports não usados, variáveis → prefixar _, console.log acidentais, typos em referências
5. NÃO corrigir: lógica de negócio, campos de formulário, estado central
6. Se aplicou fix, rodar tsc + build de novo. Se quebrou, reverter.
7. Atualizar REVIEW_autofix.md com resultado

## Regras
- NUNCA deletar arquivos ou modificar lógica de negócio
- Se não tem certeza, só reporte
```

---

### 3. Backup com Rotação
**Segurança.** Copia arquivos críticos com rotação automática.

- **Nome sugerido:** `[projeto]-backup-diario`
- **Cron:** `0 8 * * *` (8h, todo dia)
- **Prompt:**

```
Você é o agente de backup do projeto [PROJETO], localizado em [DIRETÓRIO].

## Missão
Criar backup dos arquivos críticos com rotação (máximo 5 cópias).

## Passos
1. Criar diretório de backup: [DIRETÓRIO]/backups/backup-$(date +%Y-%m-%d)/
2. Copiar os arquivos/diretórios críticos:
   - src/ (código-fonte)
   - package.json, tsconfig.json
   - CLAUDE.md, ROTEIRO.md, e outros .md de governança
   - [Adapte: outros arquivos importantes do projeto]
3. Contar backups existentes. Se > 5, deletar o mais antigo.
4. Verificar integridade: comparar contagem de arquivos entre src/ e backup.
5. Criar RELATORIO.md dentro do backup com:
   - Data, hora, contagem de arquivos copiados
   - Tamanho total do backup
   - Status: OK ou problemas encontrados

## Regras
- NUNCA modificar arquivos do projeto — apenas copiar
- Manter no máximo 5 backups (rotação)
```

---

### 4. Auditoria Semanal (domínio específico)
**Qualidade do conteúdo.** Adapte ao domínio do seu projeto.

- **Nome sugerido:** `[projeto]-auditoria-semanal`
- **Cron:** `0 9 * * 1` (segunda 9h)
- **Prompt:**

```
Você é o auditor semanal do projeto [PROJETO], localizado em [DIRETÓRIO].

## Missão
Auditar a qualidade e completude do conteúdo/dados do projeto.

## Passos
1. Ler CLAUDE.md e documentação de referência do projeto
2. Para cada arquivo de dados, verificar:
   - Completude: todos os campos obrigatórios preenchidos
   - Consistência: IDs únicos, sem duplicatas
   - Referências cruzadas: todos os links internos válidos
   - Qualidade: textos sem erros óbvios, formatação consistente
3. Comparar com documentação de referência (se existir)
4. Gerar relatório de auditoria com:
   - Score de completude por módulo de dados
   - Problemas encontrados por severidade
   - Sugestões de melhoria
   - Comparativo com auditoria anterior (se existir)

## Regras
- Esta tarefa é READ-ONLY — não modificar nenhum arquivo
- Apenas reportar findings
- Priorizar por impacto no usuário final
```

---

## Bloco para CLAUDE.md (copiar pro projeto)

Adicione isso no CLAUDE.md de cada projeto para que o agente faça autofix ao final de toda tarefa interativa também:

```markdown
## Rotina de Fechamento Automático (OBRIGATÓRIA)

Ao final de TODA tarefa neste projeto, o agente DEVE executar automaticamente:

1. Type check — 0 erros esperado
2. Build de produção
3. Validar integridade dos dados (referências cruzadas, campos obrigatórios)
4. Autofix seguro: imports não usados, variáveis → prefixar _, referências com typo, console.log acidental
5. Reportar problemas que precisam de decisão humana
6. Atualizar documentação de continuidade conforme necessário

Detalhes em AGENTS.md → seção "Rotina de fechamento automático".
```

---

## Bloco para AGENTS.md (copiar pro projeto)

```markdown
## Rotina de fechamento automático (OBRIGATÓRIA ao final de toda tarefa)

Ao terminar QUALQUER tarefa neste projeto, o agente DEVE executar automaticamente — sem pedir permissão:

### Passo 1 — Validação técnica
npx tsc --noEmit
npm run build

### Passo 2 — Verificar integridade dos dados
Rodar verificação de referências cruzadas e campos obrigatórios.

### Passo 3 — Autofix seguro (aplicar sem perguntar)
- Imports não utilizados → remover
- Variáveis não usadas → prefixar com _
- Referências quebradas com correção óbvia → substituir
- console.log acidentais → remover

### Passo 4 — Reportar o que NÃO pode corrigir
Listar problemas que precisam de decisão humana.

### Passo 5 — Atualizar documentação
Atualizar arquivos de continuidade, changelog e roadmap.

### O que NÃO corrigir automaticamente
- Lógica de negócio
- Criar/deletar entidades de dados
- Modificar estado central
- Deletar arquivos
```

---

## Dica: como aplicar em outro projeto

1. Copie os blocos acima pro `CLAUDE.md` e `AGENTS.md` do projeto
2. Crie as 4 tarefas agendadas adaptando `[PROJETO]` e `[DIRETÓRIO]`
3. Rode cada uma manualmente 1x pra aprovar as permissões de ferramentas
4. Pronto — o projeto se auto-mantém
