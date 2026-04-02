# AGENTS

## Objetivo destas instruções
- Estas regras locais valem mais do que o prompt mestre genérico para este projeto.
- O objetivo é proteger o escopo sem deixar o trabalho visual fraco ou excessivamente travado.

## Regras que continuam obrigatórias
- Sempre trabalhar em mudanças pequenas.
- Sempre preservar o fluxo funcional já validado, salvo pedido explícito.
- Nunca refatorar fora do escopo sem explicar.
- Sempre informar arquivos alterados.
- Sempre informar como testar.
- Sempre apontar riscos de regressão.
- Sempre atualizar `CONTINUIDADE.md`, `CHANGELOG.md` e `NEXT_STEP_LOCK.md` quando o estado real mudar.

## Overrides essenciais deste projeto

### 1. Visual pode ser um ciclo um pouco mais amplo
- Para layout e interface, um ciclo pode mexer em vários ajustes visuais da mesma tela ao mesmo tempo.
- Isso continua sendo um único ciclo se não criar nova funcionalidade, nova tela ou nova arquitetura.
- Evitar microajustes tímidos quando o problema for claramente de direção visual.

### 2. Limpeza visual é prioridade real
- Preferir aparência sóbria, profissional e limpa.
- Preferir menos efeitos, menos caixas dentro de caixas e menos competição horizontal.
- Preferir composição vertical quando isso melhorar leitura e uso.
- Preferir cards claros, fundo neutro, sombras suaves e hierarquia visual simples.

### 3. Referências visuais devem guiar melhor o trabalho
- Quando o usuário trouxer referência de layout, usar essa referência como direção principal da interface.
- Não copiar arquitetura ou escopo do app de referência.
- Copiar linguagem visual, proporção, densidade e clareza quando isso ajudar.

### 4. O lock não deve atrapalhar progresso útil
- `NEXT_STEP_LOCK.md` continua soberano.
- Mas, se o lock estiver estreito demais e gerar progresso visual fraco, é permitido ajustar o lock para um passo visual mais coerente, desde que:
  - continue no mesmo fluxo
  - não abra nova funcionalidade
  - isso seja dito explicitamente no fechamento

### 5. Processo não pode engessar a execução
- Continuidade e disciplina são obrigatórias.
- Burocracia desnecessária não é.
- Se uma regra estiver piorando o resultado em vez de protegê-lo, ajustar a regra localmente e registrar isso.

## Validação para este projeto
- `npm run build` continua obrigatório quando houver mudança de código.
- Validação manual do fluxo tocado continua obrigatória.
- Para mudança visual, evidência por screenshot é desejável, mas não pode bloquear o ciclo quando a captura não for prática nesta sessão.
- Quando não houver screenshot, dizer isso explicitamente.

## Rotina de fechamento automático (OBRIGATÓRIA ao final de toda tarefa)

Ao terminar QUALQUER tarefa neste projeto (seja código, visual, dados clínicos ou documentação), o agente DEVE executar automaticamente — sem pedir permissão — os passos abaixo:

### Passo 1 — Validação técnica
```bash
cd <diretório-do-projeto>
npx tsc --noEmit
npm run build
```
Se o build falhar por EPERM, usar `--outDir /tmp/dor-build --emptyOutDir`.

### Passo 2 — Verificar integridade dos dados clínicos
Rodar script rápido (Node.js ou bash) que:
- Extrai todos os IDs de `src/data/protocolos.ts`
- Verifica que cada ID em `relacionados[]` dos protocolos existe
- Verifica que cada ID em `protocolosRelacionados[]` dos bloqueios aponta para protocolo válido
- Reporta cross-links quebrados (se houver)

### Passo 3 — Autofix seguro (aplicar sem perguntar)
Se detectar algum destes problemas, corrigir automaticamente:
- Imports não utilizados → remover
- Variáveis declaradas mas não usadas → prefixar com `_`
- Cross-links quebrados com correção óbvia (typo, ID renomeado) → substituir
- `console.log` acidentais (exceto `console.error('[DOR]')`) → remover

### Passo 4 — Reportar o que NÃO pode corrigir sozinho
Se encontrar problemas que precisam de decisão humana, listar claramente:
- Problemas de lógica de negócio
- Campos faltando no formulário
- Novos protocolos/bloqueios/doses a criar
- Mudanças arquiteturais

### Passo 5 — Atualizar documentação
- Atualizar `CONTINUIDADE.md` com o que foi feito nesta tarefa
- Atualizar `CHANGELOG.md` com entradas novas
- Atualizar `NEXT_STEP_LOCK.md` se o próximo passo mudou
- Atualizar `ROTEIRO.md` se o status de alguma pendência mudou

### O que NÃO corrigir automaticamente
- Qualquer coisa em `useAppState.ts` sem aprovação
- Criar protocolos/bloqueios/doses novos
- Deletar arquivos (EPERM no fs montado)
- Mudar lógica de negócio
- Violar o `NEXT_STEP_LOCK.md`

## Formato da resposta
- Resumo curto
- Arquivos afetados
- Riscos
- Como validar
- Próximo passo
- **Resultado da rotina de fechamento** (build ✅/❌, tsc ✅/❌, cross-links ✅/❌, autofixes aplicados)
