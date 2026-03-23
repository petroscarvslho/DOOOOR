# Master Plan de Layout e Estrutura do Produto

## Objetivo deste arquivo
- Consolidar a estrutura final projetada para o produto.
- Servir como baseline prioritária de referência para layout, navegação, módulos, fronteiras de conteúdo e ordem de integração.
- Evitar que futuras implementações reabram decisões estruturais já fechadas ou substituam automaticamente o que já funciona.

## Como este arquivo deve ser usado
- Aproveitar primeiro o que já está validado no projeto atual.
- Usar este plano para decidir o que acrescentar, reorganizar ou simplificar.
- Não substituir fluxos validados apenas porque o plano descreve uma arquitetura-alvo mais ampla.
- Integrar a arquitetura nova de forma incremental e com escopo mínimo.

## Fontes que orientam este plano
- Discussão estrutural consolidada neste projeto.
- `referencias/manual_operacional_clinica_da_dor_modular_zap.pdf`
- `referencias/deep-research-report-2.md`
- Estado real do app atual em `src/App.tsx` e `src/index.css`

## Princípio central
- O produto é uma ferramenta clínica operacional para dor/anestesia ambulatorial.
- O foco é uso em tempo real.
- O app deve ajudar em decisão rápida, execução prática, conferência de segurança e retomada rápida.
- O produto não deve parecer biblioteca, artigo, prontuário corporativo pesado ou sistema administrativo.

## Regra de governança
- O manual governa fluxo, ritmo, modularidade, escaneabilidade e uso sob pressão.
- O relatório governa dado mínimo estruturado, segurança clínica, obrigatórios do atendimento e disclosure progressivo.
- O projeto atual não define mais a arquitetura final.
- O projeto atual é apenas legado parcial reaproveitável.

## Tese de produto travada
- O produto final deve ser um assistente operacional com documentação mínima embutida.
- O atendimento não pode continuar baseado principalmente em texto livre.
- O registro mínimo obrigatório precisa existir dentro do fluxo do caso ativo.

## Arquitetura-alvo recomendada
```text
APP
├─ Home
├─ Atendimento
├─ Protocolos
├─ Bloqueios
├─ Doses
└─ Referência rápida
```

## Função de cada módulo

### Home
- Entrada operacional.
- Retomada rápida.
- Atalhos críticos.
- Nunca vira dashboard pesado.

### Atendimento
- Caso ativo em tempo real.
- Triagem breve.
- Red flags.
- Registro mínimo estruturado.
- Plano.
- Alta.
- Quando houver intervenção, também incorpora o ramo procedimental.

### Protocolos
- Ajuda a decidir a conduta.
- Organiza o caminho clínico por cenário, síndrome ou situação.
- Não substitui execução técnica.

### Bloqueios
- Ajuda a executar tecnicamente.
- Organiza alvo anatômico, técnica, material e passos práticos.
- Não substitui decisão clínica.

### Doses
- Apoio numérico e de segurança.
- Diluição, concentração, volume, cautela.
- Não vira biblioteca farmacológica.

### Referência rápida
- Consulta sob pressão.
- LAST, emergência, monitorização, kit, checklists de segurança, critérios de alta e apoio transversal.
- Não compete com Protocolos.

## O que fica fora do eixo principal
- Pacientes como módulo principal.
- Editar como módulo principal.
- Importar/exportar como parte visível da navegação.
- Biblioteca, artigos, estudos e conteúdos acadêmicos longos.
- Dashboard corporativo.
- Sistema administrativo.
- IA sem papel clínico claro.
- Prontuário online robusto como proposta inicial.

## Barra lateral final
- Home
- Atendimento
- Protocolos
- Bloqueios
- Doses
- Referência rápida

## Leitura mental do produto
```text
Home entra
Atendimento conduz
Protocolos padronizam
Bloqueios executam
Doses conferem
Referência rápida apoia
```

## Fronteiras entre módulos

### Atendimento
Entra:
- contexto da visita
- dor atual e impacto funcional
- red flags
- alergias e riscos
- hipótese
- plano
- meta funcional
- evolução
- alta
- ramo procedimental condicional

Não entra como eixo:
- biblioteca
- catálogo grande de procedimentos
- configurações
- import/export

### Protocolos
Entra:
- quando indicar
- quando evitar
- raciocínio de conduta
- passo a passo clínico
- alertas

Não entra:
- técnica detalhada de execução
- farmacologia extensa
- checklist de alta como fluxo principal

### Bloqueios
Entra:
- alvo
- região
- técnica
- material
- observações práticas
- dose resumida
- alertas técnicos

Não entra:
- decisão clínica extensa
- árvores completas de conduta
- emergência transversal

### Doses
Entra:
- diluição
- concentração
- volume
- conferência numérica
- cautela

Não entra:
- enciclopédia farmacológica
- conteúdo emergencial transversal

### Referência rápida
Entra:
- LAST
- kit de emergência
- monitorização mínima
- alertas
- critérios de alta
- documentação mínima em espelho

Não entra:
- conduta clínica completa
- passo a passo técnico de procedimento
- duplicação do conteúdo inteiro dos outros módulos

## Regra de dono por função
- Protocolos = decidir
- Bloqueios = executar
- Doses = calcular e conferir
- Referência rápida = consultar sob pressão
- Atendimento = conduzir e registrar o caso ativo

## Estrutura detalhada do módulo Atendimento
```text
Atendimento
├─ 1. Contexto da visita
├─ 2. Dor atual e impacto funcional
├─ 3. Segurança clínica
├─ 4. Síntese do caso
├─ 5. Plano
├─ 6. Ramo procedimental (condicional)
├─ 7. Alta / encerramento
└─ 8. Linha do tempo básica
```

### 1. Contexto da visita
Sempre visível:
- data/hora
- profissional
- tipo de visita
- identificação mínima do caso

Condicional:
- primeira consulta ou retorno

### 2. Dor atual e impacto funcional
Sempre visível:
- queixa principal
- duração / classificação temporal
- localização principal
- PQRST leve
- NRS
- PEG

### 3. Segurança clínica
Sempre visível:
- red flags
- alergias
- contexto de risco

Condicional:
- anticoagulante
- infecção
- déficit basal
- fatores adicionais quando houver procedimento

### 4. Síntese do caso
Sempre visível:
- hipótese principal
- síndrome ou região-alvo
- meta funcional
- caminho clínico inicial

### 5. Plano
Sempre visível:
- conduta principal
- próximos passos
- decisão entre ramo conservador e ramo procedimental

### 6. Ramo procedimental
Só aparece quando houver intervenção.

Sempre visível dentro do ramo:
- alvo
- lateralidade
- checklist pré-procedimento
- técnica selecionada
- solução / diluição / volume
- resposta imediata
- intercorrências
- documentação mínima procedimental

### 7. Alta / encerramento
Sempre visível:
- checklist de alta
- orientações
- status final
- registro mínimo da visita

### 8. Linha do tempo básica
Sempre visível:
- visita atual
- comparação curta com a anterior
- evolução básica de dor e função

## Campos essenciais travados do Atendimento
- identificação mínima
- data/hora e profissional
- queixa principal
- duração / classificação temporal
- PQRST leve
- NRS
- PEG
- red flags
- alergias / contexto de risco
- hipótese
- plano
- meta funcional
- evolução
- alta
- cronologia básica

## Campos condicionais travados do Atendimento
- checklist pré-procedimento
- lateralidade
- técnica
- solução / diluição / volume
- resposta imediata
- intercorrências
- checklist de alta procedimental

## Chamadas internas a partir do Atendimento
- Protocolos: da síntese e do plano
- Bloqueios: do ramo procedimental
- Doses: da conferência de técnica e solução
- Referência rápida: da segurança, emergência e alta

## Layout estrutural do app

### Shell principal
```text
App
├─ Sidebar fixa no desktop
│  ├─ marca
│  └─ módulos principais
└─ Área principal
   ├─ header do módulo
   └─ conteúdo da view ativa
```

### Home
```text
Header
- título curto
- subtítulo curto

Bloco 1
- Card principal: Novo atendimento

Bloco 2
- Histórico recente

Bloco 3
- Últimos acessos

Bloco 4
- Protocolos mais usados
```

### Atendimento no desktop
```text
Layout em 2 colunas
├─ coluna principal maior
│  ├─ fluxo do caso
│  ├─ dor atual e impacto
│  ├─ segurança clínica
│  ├─ síntese
│  ├─ plano
│  └─ ramo procedimental quando existir
└─ coluna lateral menor
   ├─ resumo do caso
   ├─ linha do tempo curta
   └─ apoio de histórico
```

### Atendimento no mobile
```text
1. header
2. contexto e dor atual
3. segurança clínica
4. síntese e plano
5. ramo procedimental, quando houver
6. resumo final
7. linha do tempo / histórico de apoio
```

### Protocolos
```text
Entrada
- categorias simples
- lista curta

Detalhe
- objetivo
- quando usar
- quando evitar
- preparação
- passo a passo
- alertas
- após o procedimento
- relacionados
```

### Bloqueios
```text
Entrada
- por região
- por técnica

Detalhe
- região
- indicação
- contraindicação
- técnica
- dose resumida
- observações
- alertas
- protocolos relacionados
```

### Doses
```text
Entrada
- anestésicos locais
- corticoides
- misturas

Detalhe
- nome
- classe
- uso principal
- dose
- cautela
- observação curta
- relacionados
```

### Referência rápida
```text
Entrada
- indicações
- contraindicações
- alertas

Detalhe
- situação
- quando considerar
- quando evitar
- alerta
- revisar antes de seguir
- relacionados
```

## Templates mínimos de conteúdo

### Protocolo
- objetivo clínico
- quando usar
- quando evitar
- preparação
- passo a passo
- alertas
- após
- relacionados

### Bloqueio
- região
- indicação
- contraindicação
- técnica
- dose
- observações
- alertas
- relacionados

### Dose
- nome
- classe
- uso
- dose
- cautela
- observação
- relacionados

### Referência rápida
- situação
- quando considerar
- quando evitar
- alerta
- revisar antes de seguir
- relacionados

## Matriz de prioridade do MVP

### Essencial
- shell principal
- Home
- Atendimento com core dataset mínimo estruturado
- red flags
- PQRST leve
- NRS
- PEG
- hipótese
- plano
- alta
- cronologia básica
- Protocolos
- Bloqueios
- Doses
- Referência rápida

### Importante, mas depois
- questionários ampliados
- mapa corporal mais rico
- histórico longitudinal mais sofisticado
- busca e filtros melhores
- favoritos
- atalhos inteligentes
- consentimentos e fluxos acessórios mais ricos

### Ruído / risco de escopo
- intake gigante logo na primeira tela
- prontuário online amplo
- dashboard corporativo
- biblioteca extensa
- catálogo enorme de procedimentos na largada
- import/export como identidade do produto
- pacientes como eixo da navegação
- gerador de texto livre como coração do app
- interoperabilidade formal como prioridade inicial

## Mapa do legado atual para a nova arquitetura

### Reaproveitar
- persistência local
- histórico recente
- parte útil do fluxo principal atual
- resumo / prévia final

### Adaptar
- tela principal atual para viver só dentro de Atendimento
- ações de novo atendimento
- estrutura visual base, sem preservar a composição de tela única

### Tirar do centro
- pacientes
- modelos editáveis
- importação/exportação
- restauração de modelos
- hero e lógica de landing
- arquitetura de tela única

## Ordem obrigatória de integração
```text
1. Shell
2. Home
3. Atendimento
4. Protocolos
5. Bloqueios
6. Doses
7. Referência rápida
8. Limpeza do legado
```

## Pacote oficial do ciclo 1
- Criar shell principal.
- Criar sidebar com os 6 módulos finais.
- Abrir o app em Home.
- Fazer Home com Novo atendimento, Histórico recente, Últimos acessos e Protocolos mais usados.
- Reencaixar o legado útil dentro de Atendimento.
- Criar placeholders estruturais para Protocolos, Bloqueios, Doses e Referência rápida.
- Tirar pacientes, modelos editáveis e import/export da superfície principal.

## Critério de pronto do ciclo 1
- O app abre em Home.
- A sidebar explica o produto sozinha.
- Novo atendimento leva a Atendimento.
- Atendimento concentra o legado útil.
- Protocolos, Bloqueios, Doses e Referência rápida já existem como destinos reais.
- O app deixa de parecer uma tela única com blocos empilhados.

## Critério de decisão para qualquer implementação futura
- Isso deixa o app mais clínico, mais operacional e mais rápido de usar?
- Isso ajuda decisão clínica?
- Isso ajuda execução?
- Isso ajuda segurança?
- Isso ajuda retomada rápida?

Se a resposta for não, não entra.

## Sinais de desvio
- Atendimento volta a absorver tudo.
- Home vira dashboard inchado.
- Protocolos e Bloqueios duplicam função.
- Referência rápida vira depósito genérico.
- O produto volta a parecer formulário local com cadastro.

## Prompt pronto para outro chat implementar no projeto
```text
Leia primeiro o arquivo `LAYOUT_MASTERPLAN.md` na raiz do projeto e trate esse arquivo como baseline prioritária de arquitetura, não como ordem de substituição cega do que já funciona.

Implemente usando esse arquivo como direção principal, mas preserve o que já estiver validado quando isso fizer mais sentido para o MVP.

Objetivo:
- evoluir o app atual na direção da arquitetura-alvo recomendada
- sem reabrir escopo
- sem inventar novos módulos
- sem empurrar o produto para prontuário pesado, biblioteca ou sistema administrativo

Arquitetura obrigatória:
- Home
- Atendimento
- Protocolos
- Bloqueios
- Doses
- Referência rápida

Regras:
- o manual governa fluxo e uso em tempo real
- o relatório governa campos mínimos obrigatórios e disclosure progressivo
- o app é assistente operacional com documentação mínima embutida
- o projeto atual é apenas legado parcial
- o legado validado pode ser reaproveitado quando ajudar o MVP

Ordem obrigatória de implementação:
1. Shell
2. Home
3. Atendimento
4. Protocolos
5. Bloqueios
6. Doses
7. Referência rápida
8. Limpeza do legado

No ciclo 1:
- revisar o shell atual
- preservar o que já funciona
- aplicar apenas o menor ajuste estrutural com ganho real
- evitar remover fluxos úteis antes de existirem substitutos claros

Não fazer:
- não criar novos módulos
- não colocar pacientes, editar, biblioteca, artigos, estudos, import/export ou configurações na navegação principal
- não tratar a tela atual como arquitetura final
- não expandir conteúdo clínico além do ciclo pedido

Sempre valide a implementação contra o `LAYOUT_MASTERPLAN.md`.
Se algo no código atual conflitar com o arquivo, analise o custo/benefício e preserve primeiro o que já funciona melhor para o MVP.
```

## Uso deste arquivo
- Usar como baseline estrutural.
- Revisar qualquer implementação nova contra este documento.
- Só alterar este documento quando houver decisão explícita de produto.
