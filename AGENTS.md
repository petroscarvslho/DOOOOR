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

## Formato da resposta
- Resumo curto
- Arquivos afetados
- Riscos
- Como validar
- Próximo passo
