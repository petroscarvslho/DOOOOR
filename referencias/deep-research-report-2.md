# Prontuário, anamnese e exame físico em ambulatório de clínica da dor para prontuário online

## Resumo executivo

Este relatório consolida recomendações **clínicas, legais e de engenharia de prontuário eletrônico** para atendimento ambulatorial de dor (crônica e aguda), com foco em criar um **prontuário online** que seja: **(i)** útil na prática (decisão clínica e continuidade), **(ii)** robusto jurídico‑eticamente e **(iii)** interoperável e auditável.

Assunções explícitas (porque você não delimitou): público majoritariamente **adulto** em ambulatório, incluindo dor crônica (≥3 meses) e agudizações/subaguda; atuação de médico com treinamento em dor (frequentemente anestesiologia) e equipe multiprofissional quando disponível. A estrutura abaixo é facilmente adaptável para pediatria (há escalas próprias). citeturn13view1turn35search0turn34view0

As decisões de maior impacto para um prontuário online de dor são:

1) **Obrigatório é “obrigatório”**: no mínimo, cumprir os itens mandatórios de prontuário e documentação (identificação, anamnese, exame físico, exames, hipótese/diagnóstico, plano/tratamento e evolução com data/hora/assinatura/CRM), além das regras de sigilo e acesso ao prontuário. Isso vem direto do entity["organization","Conselho Federal de Medicina","medical council brazil"] (Resoluções e Código de Ética). citeturn32view0turn21view0turn21view1

2) **Dor não é só “nota 0–10”**: diretrizes e consensos modernos reforçam que avaliação de dor precisa capturar **intensidade + impacto funcional + dimensões emocionais e sociais**, e ser **repetida ao longo do tempo** (monitoramento). Isso aparece tanto em materiais da entity["organization","International Association for the Study of Pain","pain society global"] quanto em recomendações tipo IMMPACT (domínios: dor, função física, função emocional, eventos adversos etc.). citeturn33view0turn33view3turn5search0turn22view0

3) **Core dataset de clínica da dor**: o prontuário precisa obrigatoriamente armazenar, de forma estruturada, pelo menos: **história da dor em padrão PQRST/OPQRST**, localização/radiação, cronologia, gatilhos, interferência funcional (ex.: PEG ou BPI), sono, humor (triagem), comorbidades, medicações (incluindo uso prévio e resposta), alergias, uso de substâncias, exames e tratamentos prévios, e **metas funcionais** acordadas. citeturn33view3turn5search1turn11search0turn13view1

4) **Legal + tecnologia**: digitalização/guarda eletrônica de prontuário exige **integridade, autenticidade e confidencialidade**, com uso de certificado digital (ICP‑Brasil ou padrão legal aceito), proteção contra acesso/alteração não autorizados e trilha de auditoria. A Lei 13.787/2018 e pareceres/Resoluções do CFM deixam isso bem explícito e ainda amarram **prazos de guarda** (regra geral: 20 anos; condições específicas podem existir). citeturn27view0turn16view0turn16view1turn17view0

5) **Controlados virou “projeto de software” também**: se você quer prescrever controlados via prontuário online, o sistema precisa acompanhar a regulação de receituário (Portaria 344/1998 + SNCR + RDCs recentes). Há regras para receitas eletrônicas “natas digitais”, integração e validação no SNCR e requisitos específicos para emissão/controle. citeturn8search2turn8search1turn8search0turn0search3

6) **Interoperabilidade não é luxo**: se o prontuário pretende conversar com outros sistemas, o caminho mais pragmático é modelar dados compatíveis com **HL7 FHIR** (Patient, Encounter, Condition, Observation, MedicationRequest etc.) e terminologias (CID/ICD; quando possível SNOMED CT/LOINC). No ambiente nacional, a entity["organization","Rede Nacional de Dados em Saúde","health data network brazil"] é referência de integração e publica guia/modelos. citeturn4search27turn4search28turn4search29turn4search31

## Base normativa e diretrizes prioritárias

### Normas nacionais mandatórias para prontuário e prontuário eletrônico

A Resolução CFM 1.638/2002 é o **marco operacional** do que deve constar no prontuário, em qualquer meio: define prontuário como documento único com informações/sinais/imagens sobre saúde e assistência, de caráter legal/sigiloso/científico; e lista itens obrigatórios (identificação completa; anamnese; exame físico; exames; hipóteses/diagnóstico; tratamento; evolução com data/hora e identificação profissional). Também torna obrigatória a Comissão de Revisão de Prontuários. citeturn32view0turn32view1

O Código de Ética Médica (Resolução CFM 2.217/2018) reforça deveres diretamente traduzíveis em regras de sistema: prontuário **legível**, com dados clínicos necessários, preenchido cronologicamente e em cada avaliação com **data, hora, assinatura e número de registro**; além de regras para guarda, acesso do paciente e sigilo. citeturn21view0turn21view1

A Lei 13.787/2018 (digitalização e uso de sistemas informatizados) é a base legal de prontuário digital: digitalização deve assegurar **integridade, autenticidade e confidencialidade**, reproduzir todas as informações do original, usar certificado digital ICP‑Brasil (ou outro padrão aceito) e prever armazenamento seguro; o documento digital (conforme regras) tem **valor probatório**; há regra geral de **20 anos** para eliminação e exigência de comissão para análise/eliminação, sempre preservando intimidade/sigilo. citeturn27view0

Para “paperless” com segurança jurídica e técnica, entram as regras de sistemas informatizados e níveis de segurança discutidos em pareceres do CFM (ex.: NGS2 exigindo assinatura digital e requisitos técnicos). citeturn16view0turn16view1

A certificação SBIS‑CFM funciona como referência prática de qualidade e segurança de S‑RES (processo voluntário, com foco em estrutura, conteúdo, segurança e aderência normativa). Para desenho de prontuário online, isso vira checklist de engenharia: controle de acesso, rastreabilidade, integridade, confidencialidade e governança. citeturn17view0turn17view1

LGPD: dado de saúde é **dado pessoal sensível**; o tratamento precisa obedecer princípios (finalidade, necessidade, segurança etc.) e tem hipóteses legais específicas para tutela da saúde por profissionais/serviços de saúde, além de obrigações de transparência e controles de risco. Isso deve estar refletido em arquitetura, perfis de acesso e auditoria. citeturn28view0

### Normas nacionais sobre prescrição controlada e implicações no prontuário online

A base histórica de controle especial é a Portaria SVS/MS 344/1998 (listas, tipos de receituário, regras de prescrição/dispensação) e atualizações regulatórias. citeturn0search3

Nos últimos anos, a entity["organization","Agência Nacional de Vigilância Sanitária","health regulator brazil"] implementou o **SNCR** e publicou RDCs que alteram o fluxo nacional de numeração/controle de receituários e viabilizam receituário eletrônico para controlados sob condições específicas (incluindo definição do que é receituário eletrônico “originariamente eletrônico”, responsabilidades do prescritor e requisitos de controle). Isso afeta diretamente requisitos do software (integração, validação, registro de utilização, geração de numeração, logs). citeturn8search2turn8search0turn8search1turn8search10

### Diretrizes clínicas prioritárias de dor que mais impactam a coleta de dados

Diretrizes nacionais de dor crônica do entity["organization","Ministério da Saúde","health ministry brazil"] via entity["organization","Comissão Nacional de Incorporação de Tecnologias no SUS","health tech assessment brazil"] (PCDT Dor Crônica, 2024): define dor crônica por duração (≥3 meses), reforça que diagnóstico começa por **anamnese e exame físico**, com complementares quando necessário; prioriza plano multimodal, cuidado centrado na pessoa, metas realistas e necessidade de informar riscos/efeitos adversos ao paciente. Isso vira campos obrigatórios: duração, caracterização, comorbidades, metas, registro de orientação e risco. citeturn13view0turn13view1turn13view2

Materiais internacionais estruturantes para “como avaliar” (independente da etiologia):
- IASP: avaliação de dor como processo sistemático e multidimensional, com escalas padronizadas e impacto na vida do paciente; reforça centralidade do autorrelato e de instrumentos validados. citeturn33view0  
- Guia de “Pain History and Pain Assessment” (capítulo com abordagem PQRST): descreve componentes críticos (localização, descrição/qualidade, intensidade, duração, fatores agravantes/atenuantes, fatores associados, impacto na vida) e reforça avaliação contínua, não evento único. citeturn33view3  
- WHO: diretriz de lombalgia crônica primária (não cirúrgica) enfatiza cuidado **holístico, centrado na pessoa, integrado e coordenado**, e que a avaliação deve considerar mistura de fatores físicos/psicológicos/sociais; serve como “template mental” do que capturar no prontuário (psicossocial e função não são acessórios). citeturn34view0

Diretrizes de prescrição de opioides que impactam variables obrigatórias (risco/monitoramento):
- CDC 2022 (adultos ambulatoriais): define dor aguda/subaguda/crônica por duração e recomenda reavaliação precoce (ex.: 1–4 semanas após início/escalada), acompanhamento e mitigação de riscos. Isso exige prontuário estruturado para: indicação, metas, risco, eventos adversos, reavaliações e decisão de manter/ajustar. citeturn35search0turn35search4  
- Recomendações brasileiras sobre opioides pela entity["organization","Sociedade Brasileira para o Estudo da Dor","pain society brazil"] (publicadas em periódico nacional) reforçam seleção adequada, monitoramento e boa prática para uso prolongado — o que também “obriga” o prontuário a ter módulos de risco e seguimento. citeturn7search2turn7search18

Consensos “transversais” úteis para desenhar dados:
- IMMPACT (domínios centrais de desfecho em dor crônica): dor, função física, função emocional, melhora global/satisfação, sintomas/eventos adversos, adesão/disposição. Isso vira estrutura nativa de follow‑up (não só narrativa). citeturn5search0  
- NeuPSIG (farmacoterapia da dor neuropática) e guias correlatos justificam documentar triagem fenotípica/neuropática (instrumentos como DN4/painDETECT) e resposta terapêutica orientada por mecanismo. citeturn23search4turn6search0turn6search1  
- NICE (dor crônica e lombalgia/ciatalgia) e EULAR (fibromialgia) são úteis como “check de completude” de avaliação biopsicossocial e funcional em síndromes comuns no ambulatório. citeturn23search1turn23search2turn23search39

## Conteúdo clínico essencial do prontuário de dor

### O “mínimo legal” vira o “mínimo clínico” (e o sistema tem que forçar isso)

Os itens obrigatórios do prontuário (qualquer meio) incluem identificação do paciente, anamnese, exame físico, exames complementares solicitados e resultados, hipóteses/diagnóstico, tratamento e evolução com data/hora e identificação profissional. citeturn32view0turn21view0turn21view1

Para ambulatório de dor, a diferença é que “anamnese/exame” precisam ser **especializados e mensuráveis**: o cuidado costuma ser longitudinal, então você precisa de campos estruturados para comparar visitas (baseline vs follow‑up), e não ficar refém de texto livre. Isso é consistente com recomendações de avaliação contínua e multidimensional. citeturn33view3turn22view0turn5search0

### Dataset essencial orientado por desfechos e mecanismo

Uma forma prática de evitar prontuário “romance” (e ainda assim robusto) é organizar o core dataset em 6 blocos:

**Bloco A — Identificação, contexto e segurança**
Inclui identificação completa (conforme CFM), contatos e responsável, além de aspectos que mudam conduta (gestação, anticoagulantes/antiagregantes, comorbidades relevantes, alergias). citeturn32view0

**Bloco B — História da dor (PQRST + extensões de dor crônica)**
Use PQRST/OPQRST como molde para estrutura: provocadores/paliativos, qualidade, região/radiação, severidade, tempo/cronologia. Acrescente periodicidade, padrão de crise, “baseline vs flare”, e fatores associados (náusea, constipação, depressão etc.) para não tratar dor isolada. citeturn33view3

**Bloco C — Medidas padronizadas (PROMs) e triagens**
Aqui você separa “intensidade” de “impacto”:
- Intensidade: NRS 0–10 ou VAS são citadas como medidas comuns; escolha uma e padronize (salve como número, não texto). citeturn9search7turn9search27turn22view0  
- Interferência/impacto funcional curto: PEG (3 itens) é útil para monitoramento rápido e comparável ao BPI em validade, em contextos ambulatoriais. citeturn11search0turn11search4  
- Interferência multidimensional: BPI (Brief Pain Inventory) mede severidade + interferência e tem ampla utilização e versões validadas. citeturn5search1turn5search13  
- Dor neuropática: DN4 e painDETECT são instrumentos de triagem (não substituem diagnóstico clínico, mas ajudam a fenotipar). citeturn6search0turn6search1turn6search8  
- Função por condição: ODI/Roland‑Morris para lombalgia; escolha conforme população. ODI é um dos instrumentos clássicos em distúrbios de coluna. citeturn5search3turn5search31  
- Humor/ansiedade: se o ambulatório lida com dor crônica, faz sentido triagem sistemática (ex.: PHQ‑9, GAD‑7) — não para “psiquiatrizar” tudo, mas para não perder comorbidade que muda prognóstico/adesão. citeturn6search6turn6search7  

image_group{"layout":"carousel","aspect_ratio":"16:9","query":["numeric rating scale pain 0-10 chart","body pain diagram front back template","Brief Pain Inventory sample form","DN4 neuropathic pain questionnaire example"],"num_per_query":1}

**Bloco D — Exame físico focalizado e sinalização de risco**
Você precisa armazenar achados positivos e negativos “de alto valor”: déficit neurológico, sinais de alarme, testes provocativos e função. Diretrizes reforçam que a avaliação clínica (história + exame) é a base, com complementares quando mudam conduta. citeturn13view1turn23search2turn34view0

**Bloco E — Tratamentos prévios e resposta (linha do tempo)**
Dor crônica é tentativa‑e‑erro orientada por hipótese; o prontuário tem que guardar:
- tratamentos (farmacológicos e não farmacológicos),
- dose/duração,
- adesão,
- resposta (idealmente em números: NRS/PEG/BPI),
- eventos adversos,
- motivos de interrupção.  
Isso se alinha a IMMPACT (incluir eventos adversos e disposição/adesão) e a diretrizes de manejo longitudinal. citeturn5search0turn33view3turn35search4

**Bloco F — Plano e metas**
O PCDT nacional enfatiza metas realistas e melhora de funcionalidade/qualidade de vida (não só “zerar dor”), e cuidado centrado na pessoa. Registre metas funcionais (ex.: caminhar X min, dormir X horas, voltar ao trabalho parcial), plano multimodal e revisões programadas. citeturn13view2turn13view3turn34view0

## Roteiro de anamnese e exame físico focalizado

### Anamnese estruturada para dor crônica

**Abertura (1 minuto, mas salva o resto da consulta):** “Qual é o objetivo mais importante desta consulta?” Isso vira campo “meta do paciente” e orienta plano (e discussão de risco/benefício). A lógica está alinhada a cuidado centrado na pessoa. citeturn13view2turn34view0

**PQRST/OPQRST (núcleo obrigatório)**
- **Provoca/Piora e Palia/Melhora:** movimentos, posturas, esforço, estresse, medicações, calor/frio, repouso.  
- **Qualidade:** queimação, choque, latejante, peso, pontada (e se muda).  
- **Região/Radiação:** mapa corporal, dermátomos, padrões (ex.: para membro inferior).  
- **Severidade:** NRS/VAS atual, média, pior, melhor; e “nota aceitável”.  
- **Tempo/cronologia:** início, evolução, padrão diário, crises, duração, gatilhos e recidivas. citeturn33view3turn9search27

**Extensões essenciais em dor crônica**
- **Impacto funcional** (em linguagem do paciente + escala): caminhar, sentar, levantar, trabalho, autocuidado; use PEG ou BPI‑interferência para padronizar. citeturn11search0turn5search1  
- **Sono e fadiga:** qualidade do sono, despertares por dor, sonolência diurna. (Diretrizes de dor crônica reconhecem impacto amplo e necessidade de abordagem integral.) citeturn23search1turn13view2  
- **Humor/ansiedade e estresse:** triagem objetiva (PHQ‑9/GAD‑7) para guiar encaminhamento e plano. citeturn6search6turn6search7  
- **Sinais de sensibilização central / amplificação:** alodinia, hiperalgesia, dor desproporcional, fadiga/cognição; particularmente em síndromes como fibromialgia (EULAR ressalta avaliação de dor, função e contexto psicossocial). citeturn23search39  
- **Triagem de componente neuropático:** sintomas e sinais compatíveis (usar DN4/painDETECT como apoio). citeturn6search0turn6search1turn6search8  
- **Histórico terapêutico completo:** o que já foi tentado e o que deu ruim (ineficaz, evento adverso, custo, adesão). Isso reduz re-trabalho e melhora segurança. citeturn33view3turn5search0  
- **Medicações atuais e passadas**: dose, frequência, PRN vs fixo; especialmente relevante em opioides (monitoramento e reavaliações são parte explícita de diretrizes). citeturn35search0turn35search4turn7search2  
- **Uso de substâncias:** álcool, tabaco, cannabis/THC, benzodiazepínicos/hipnóticos, estimulantes; histórico de transtorno por uso. Isso é crítico se houver plano com opioide. citeturn35search0turn11search1  
- **Comorbidades e fatores de risco clínico:** renal/hepático, cardiovascular, gastrintestinal (AINE), apneia do sono, quedas, osteoporose; e psiquiátricas. citeturn13view3turn35search0  
- **Contexto ocupacional e psicossocial:** trabalho, afastamento, litígio/indenização, mencionado em muitos formulários de dor; clinicamente afeta prognóstico e planejamento. (Seja cuidadoso com vieses; registre como contexto, não como “julgamento”.) citeturn33view3turn34view0

### Anamnese para dor aguda (e agudização) no ambulatório

A CDC define dor aguda como <1 mês e subaguda como 1–3 meses (útil para padronizar campos e relatórios). citeturn35search0

Na prática, o roteiro muda:
- foco em **gatilho/mecanismo** (trauma, esforço, procedimento, infecção),
- **red flags** (abaixo),
- exame físico e neurológico mais “duro”,
- plano com janela de reavaliação curta (e registro explícito).  
Isso se alinha a recomendações de seguimento quando há intervenção farmacológica de maior risco (ex.: opioides). citeturn35search4

### Exame físico focalizado para clínica da dor

Não existe um “exame de dor” único; existe um **pacote mínimo** que deve ser repetível e registrável:

1) **Inspeção**
Postura antálgica, marcha, assimetria, atrofia, edema, alterações tróficas, cicatrizes, padrão de movimento espontâneo. (Registre com texto curto + checkboxes). citeturn13view1

2) **Palpação**
Pontos dolorosos, gatilhos miofasciais, temperatura, sensibilidade superficial (alodinia), pulsos quando aplicável.

3) **Mobilidade e função**
ROM ativo/passivo, teste funcional (sentar‑levantar, agachamento parcial, alcance), limitação por dor vs bloqueio mecânico.

4) **Neurológico**
Força segmentar, reflexos, sensibilidade (tátil/pontiaguda), coordenação; sinais radiculares/periféricos conforme topografia. (Dor neuropática tem triagem e exame sensitivo como parte do constructo de instrumentos e diretrizes.) citeturn6search0turn6search8turn23search4

5) **Testes específicos (por região)**
Exemplos típicos a parametrizar no sistema (checkbox + resultado + dor reproduzida?):
- coluna lombar: Lasègue/SLR, slump, facet loading;
- coluna cervical: Spurling, distração, testes de ombro/plexo;
- quadril/SI: FABER, FADIR;
- ombro: Neer/Hawkins, Jobe;
- túnel do carpo/periféricos: Phalen/Tinel.  
A recomendação aqui é de **produto**: o prontuário deve permitir “sub‑templates” por região/diagnóstico provável (lombalgia, cervicalgia, ombro etc.), porque um template único vira bagunça.

6) **Sinais de alarme (devem virar campo obrigatório de triagem)**
- febre, perda ponderal, história de câncer, imunossupressão (infecção/neoplasia);
- déficit neurológico progressivo, alteração esfincteriana, anestesia em sela (síndrome compressiva importante);
- dor noturna progressiva, dor em repouso sem relação mecânica;
- trauma relevante/osteoporose;
- dor torácica/dispneia (quando aplicável).  
Guidelines de avaliação de lombalgia e dor crônica reforçam que exame e avaliação clínica orientam necessidade de exames e encaminhamentos, e que intervenções devem ser escolhidas pelo perfil de risco/benefício. citeturn23search2turn23search14turn34view0turn13view1

## Aspectos legais, consentimento e prescrição controlada

### Regras de registro, guarda e acesso

O prontuário precisa ser **legível**, com dados clínicos necessários, preenchido em ordem cronológica, **com data, hora, assinatura e CRM**, e há dever de guarda e regras de acesso/cópia ao paciente e de sigilo. Isso deve ser refletido em UI (campo “assinatura digital/identificação do profissional”, carimbo de data/hora automático, trilha de auditoria, e módulo de exportação de cópia). citeturn21view0turn21view1

Digitalização/guarda eletrônica: a Lei 13.787/2018 exige integridade/autenticidade/confidencialidade e uso de certificado digital (ICP‑Brasil ou padrão aceito). E ainda impõe proteção contra acesso/alteração/reprodução/destruição não autorizados e registro formal de eliminação/destinação. Isso exige decisões técnicas: criptografia, controle de acesso, logs e gestão documental. citeturn27view0

Prazos: a lei e pareceres do CFM apontam regra geral de **prazo mínimo de 20 anos** a partir do último registro para eliminação (com nuances e exceções), e discutem condições para eliminar papel e necessidade de comissão. Seu sistema deve ter política de retenção, descarte e auditoria (senão vira bomba-relógio jurídica). citeturn27view0turn16view0turn16view1

### Consentimento e registro de riscos: o que não pode faltar em clínica da dor

O PCDT nacional torna explícita a necessidade de **cientificação do paciente** sobre potenciais riscos e efeitos adversos de procedimentos/medicamentos usados no tratamento de dor crônica. No prontuário online, isso vira: termo(s) de consentimento + campo de “orientações dadas” + confirmação do paciente/responsável (assinatura ou aceite). citeturn13view0

Para opioides, diretrizes (CDC e recomendações brasileiras) convergem para: definir indicação, metas, revisar riscos, monitorar eventos adversos, reavaliar em prazos curtos quando iniciou/aumentou e revisar periodicamente. Isso exige campos estruturados de “risco/benefício” e follow‑up, não só texto livre. citeturn35search4turn7search2turn5search0

Triagens de risco (ex.: ORT, SOAPP‑R, COMM) existem com validação e uso difundido, mas não são “detectores de mentira”; se você incluir, trate como apoio, com campo para julgamento clínico e plano de monitoramento. citeturn11search1turn11search2turn11search3

### Prescrição controlada e o impacto no prontuário online

Se o prontuário online emitir receita, ele precisa:
- classificar substâncias conforme controle especial (Portaria 344/1998);
- gerar e armazenar a prescrição de forma rastreável;
- acompanhar mudanças regulatórias (SNCR, RDC 873/2024 e RDC 1.000/2025 etc.). citeturn0search3turn8search0turn8search1turn8search2

Como regra de produto, planeje dois modos:
- **Modo 1 (compatibilidade máxima):** imprimir/gerar PDF e assinar conforme regras aceitas, mantendo suporte físico onde exigido/mais prático.
- **Modo 2 (receituário eletrônico integrado):** quando a norma exigir/permitir, integrar serviços de prescrição ao SNCR (e gerenciar numeração/validação/registro de uso). A Anvisa explicitamente estruturou SNCR e regras para receituários eletrônicos. citeturn8search6turn8search1turn8search2turn8search10

### LGPD aplicada ao prontuário de dor

Dado de saúde é **sensível** (LGPD) e o tratamento deve seguir princípios de necessidade, segurança e responsabilização, com base legal adequada (inclui tutela da saúde por profissionais/serviços). Isso se traduz em requisitos técnicos: mínimo necessário, segregação por perfil, logs, resposta a incidentes, política de privacidade e gestão de consentimentos quando aplicável. citeturn28view0turn27view0

## Arquitetura e melhores práticas de prontuário eletrônico

### Estrutura de dados: como desenhar para não virar planilha glorificada

As práticas mais consistentes com normas e diretrizes de avaliação de dor são:

- **Separar dado estruturado do texto narrativo**: texto livre é inevitável (contexto), mas os desfechos e variáveis críticas (NRS/PEG/BPI, localização codificada, medicações, eventos adversos, red flags, diagnóstico) devem ser estruturados para comparação longitudinal. citeturn33view3turn5search0turn32view0

- **Linha do tempo nativa**: cada visita/ponto de contato como “Encounter”, com medidas repetíveis e comparáveis. Isso é coerente com avaliação contínua e com necessidade de data/hora e cronologia. citeturn21view0turn33view3

- **Metas e reavaliação programada**: para opioides e intervenções de risco, prazos recomendados (ex.: reavaliar em 1–4 semanas após início/escalada) precisam virar lembretes e campos obrigatórios de revisão. citeturn35search4turn35search0

### Interoperabilidade: alinhar desde o começo

A entity["organization","HL7 International","health standards org"] FHIR é o padrão mais pragmático hoje para interoperabilidade clínica. Para dor, isso se traduz em mapear seus campos para recursos como Patient, Encounter, Condition, Observation, Procedure, MedicationRequest, DiagnosticReport etc. citeturn4search29turn10search12

No cenário nacional, a RNDS se posiciona como plataforma de integração e publica guias/modelos, e materiais públicos descrevem o uso de padrões HL7, com FHIR como padrão de integração em contextos de RNDS. citeturn4search27turn4search31

### Templates e UX: o segredo é “forçar o que importa sem odiar a vida”

Boas regras de desenho:
- campos obrigatórios apenas para o que é **legal/segurança** (identificação, consentimentos, alergias, red flags, assinatura, motivo/queixa, plano);
- o resto com “progressive disclosure” (sub‑templates por região/síndrome);
- pré‑consulta com questionários (PEG/BPI, PHQ‑9/GAD‑7, diagrama corporal) para economizar tempo de médico e melhorar padronização. Isso é compatível com uso de instrumentos e avaliação contínua. citeturn11search0turn5search1turn33view3

### Segurança e auditabilidade: sem isso, “online” vira “prova contra você”

Requisitos que derivam diretamente de lei/ética e guias de certificação:
- controle de acesso por papéis (RBAC) + logs de acesso;
- trilha de auditoria para alterações (versionamento; nada de “apagar e reescrever”);
- backup, retenção e descarte formal;
- assinatura digital quando aplicável (e quando exigida por níveis de segurança/validade);
- criptografia em trânsito e em repouso (boa prática compatível com exigência de confidencialidade e proteção contra acesso não autorizado). citeturn27view0turn16view1turn17view0turn21view1

## Modelos existentes e avaliação crítica

Abaixo estão exemplos públicos (formularizados ou plataformas) que ajudam a calibrar seu template — com avaliação franca do que prestam e do que não prestam.

### Formulários de intake/seguimento em clínicas de dor (o que geralmente fazem bem)

Muitos formulários de “new patient intake” de pain clinics incluem: mapa corporal, padrão temporal (constante/intermitente), escala 0–10 (agora/melhor/pior), fatores que pioram/melhoram e histórico de exames/tratamentos — isso bate com PQRST e com itens essenciais. citeturn9search3turn9search29turn33view3

Exemplo de intake que explicita triagens psicossociais (ansiedade, depressão, medo de movimento, catastrofização) mostra uma tendência real: clínica da dor madura coleta biopsicossocial de forma estruturada. Ponto forte: rastreabilidade e encaminhamento. Ponto fraco comum: virar questionário infinito sem integração com decisão clínica se não houver “painel resumo”. citeturn9search17turn34view0

Um exemplo de progress note estruturado em dor crônica (formato checklist) evidencia prática útil: padronizar analgesia/função/efeitos adversos/uso aberrante — isso “materializa” IMMPACT (domínios de dor + função + eventos adversos + adesão). citeturn9search8turn5search0

### Plataformas e templates digitais (prós/contras)

**Open-source EHRs**  
- entity["organization","OpenEMR","open source ehr project"]: tem ecossistema de templates e portal do paciente; bom para prototipar, mas você terá trabalho para tropicalizar fluxos regulatórios e LGPD. citeturn10search0turn9search16  
- entity["organization","OpenMRS","open source ehr platform"]: plataforma forte e modular, com histórico de implementações; mais “plataforma” do que “produto pronto”. citeturn10search1turn10search10  
- entity["organization","GNU Health","free/libre health his"]: HIS/EMR livre, bom para quem quer stack aberta; novamente, exige governança e adaptação local. citeturn10search2turn10search5  

**Modelagem clínica reutilizável (openEHR)**  
A entity["organization","openEHR Foundation","ehr standard org"] e seus repositórios de arquétipos mostram como representar escalas e sintomas de modo padronizado (ex.: escalas de dor), útil se você quer modelagem forte e interoperável “por construção”. citeturn9search15turn9search1turn9search34  

**Integração via apps (SMART on FHIR)**  
Para expandir o prontuário com módulos (ex.: dashboard de dor, calculadoras, PROMs), entity["organization","SMART Health IT","smart on fhir project"] é referência de framework de apps sobre FHIR. citeturn10search12turn10search16  

### Modelos e referências mais relevantes no contexto nacional

- PCDT Dor Crônica (2024) é referência normativa clínica do SUS e ainda fala explicitamente em fluxo de rede e cientificação de risco — bom como “checklist clínico‑administrativo” do que seu prontuário precisa conseguir registrar. citeturn13view0turn13view3  
- Cartilhas e manuais SBIS/CFM (certificação) são úteis como “requisitos não-funcionais” (segurança, auditoria, integridade). citeturn17view0turn17view1  
- RNDS e publicações de e‑SUS APS ajudam a alinhar interoperabilidade e representação de problemas/condições, especialmente se houver ambição de integração com ecossistema público. citeturn4search27turn4search36  

## Template proposto, fluxos e checklist de implementação

### Template tabelado de prontuário online para clínica da dor

Legenda: **Obrigatório** = o sistema não deixa finalizar a nota/consulta sem preencher; **Condicional** = obrigatório se aplicável; **Opcional** = recomendado.

| Seção | Campo | Tipo de dado | Obrigatoriedade | Observações / padronização sugerida |
|---|---|---:|---|---|
| Identificação | Nome completo | string | Obrigatório | Base CFM 1.638 (identificação). citeturn32view0 |
| Identificação | Data de nascimento | date | Obrigatório |  |
| Identificação | Sexo | enum | Obrigatório |  |
| Identificação | Nome da mãe | string | Condicional | Requisito explícito de identificação em CFM 1.638. citeturn32view0 |
| Identificação | Naturalidade (município/UF) | string | Condicional |  |
| Identificação | Endereço completo | string | Condicional |  |
| Identificação | Contato (telefone/e-mail) | string | Condicional | Boa prática; útil para follow‑up e segurança. |
| Identificação | Responsável legal | string | Condicional | Para incapazes/idosos vulneráveis. |
| Queixa | Queixa principal | string | Obrigatório | Texto curto (“dor lombar há 2 anos”). |
| História da dor | Duração (em dias/meses) | integer | Obrigatório | Permite classificar aguda/subaguda/crônica (CDC; PCDT). citeturn35search0turn13view1 |
| História da dor | Classificação temporal | enum | Obrigatório | aguda / subaguda / crônica (definições CDC). citeturn35search0 |
| História da dor (PQRST) | Localização principal | string/código | Obrigatório | Preferir lista anatômica + mapa corporal anexável. citeturn33view3 |
| História da dor (PQRST) | Radiação | string | Condicional |  |
| História da dor (PQRST) | Qualidade | multiselect | Obrigatório | ex.: queimação/choque/pontada/peso… (padronize). citeturn33view3 |
| História da dor (PQRST) | Fatores agravantes | multiselect + texto | Obrigatório |  |
| História da dor (PQRST) | Fatores de alívio | multiselect + texto | Obrigatório |  |
| História da dor (PQRST) | Cronologia/padrão | enum + texto | Obrigatório | constante/intermitente; baseline vs crises. citeturn33view3 |
| Medidas | NRS atual (0–10) | integer | Obrigatório | Use sempre a mesma escala. citeturn9search27turn22view0 |
| Medidas | NRS média 7 dias | integer | Condicional | Útil para baseline. |
| Medidas | NRS pior 7 dias | integer | Condicional |  |
| Medidas | PEG (score e itens) | integer/array | Opcional | Bom “vital sign” de dor + função; útil para follow‑up. citeturn11search0turn11search4 |
| Medidas | BPI (severidade/interferência) | object | Opcional | Se você quiser avaliação mais completa. citeturn5search1turn5search13 |
| Medidas | Triagem neuropática (DN4/painDETECT) | integer | Condicional | Se suspeita de componente neuropático. citeturn6search0turn6search1 |
| Impacto | Sono (autoavaliação 0–10) | integer | Condicional | Simplifique (sem inventar escala complexa). citeturn13view2turn23search1 |
| Impacto | Humor (triagem PHQ‑9) | integer | Condicional | Vincule a encaminhamento. citeturn6search6 |
| Impacto | Ansiedade (triagem GAD‑7) | integer | Condicional |  citeturn6search7 |
| Impacto | Função específica (ODI/RMDQ etc.) | integer | Condicional | Usar por síndrome (ex.: lombalgia). citeturn5search3turn5search31 |
| História médica | Comorbidades relevantes | list | Obrigatório | Preferir lista estruturada + CID. citeturn32view0 |
| História médica | Cirurgias/traumas | text | Condicional |  |
| Segurança | Alergias e reações | list | Obrigatório |  |
| Segurança | Uso de substâncias | structured text | Condicional | Relevante para opioides. citeturn35search0 |
| Medicações | Medicações atuais | list | Obrigatório | Nome, dose, frequência, via. |
| Medicações | Medicações prévias para dor + resposta | list | Obrigatório | Dose/duração/resposta/eventos adversos. citeturn5search0turn7search2 |
| Exames prévios | Imagem/labs relevantes | attachments + resumo | Condicional | Registre “mudou conduta?” para justificar solicitação (boas práticas). citeturn23search14turn13view1 |
| Exame físico | Sinais vitais | object | Condicional | Especialmente em dor aguda, procedimentos e opioides. |
| Exame físico | Inspeção (achados) | multiselect + texto | Obrigatório |  |
| Exame físico | Palpação (achados) | multiselect + texto | Obrigatório |  |
| Exame físico | ROM e função | multiselect + texto | Obrigatório |  |
| Exame físico | Neurológico (força/reflexo/sensibilidade) | structured | Condicional | Obrigatório se dor axial com radiação/neuropática. citeturn6search0turn23search4 |
| Exame físico | Testes específicos por região | structured | Condicional | Sub‑templates. |
| Triagem de risco | Red flags presentes? | boolean + checklist | Obrigatório | Campo obrigatório de segurança. citeturn23search2turn34view0 |
| Diagnóstico | Hipótese(s) diagnóstica(s) | list | Obrigatório | Conforme CFM. citeturn32view0 |
| Diagnóstico | Diagnóstico definitivo | list | Condicional | Quando estabelecido. citeturn32view0 |
| Plano | Objetivos terapêuticos (metas) | text + tags | Obrigatório | Metas funcionais + metas de dor. citeturn13view2turn34view0 |
| Plano | Intervenções não farmacológicas | list | Condicional | Educação, exercício, psicologia etc. (PCDT/WHO). citeturn13view2turn34view0 |
| Plano | Prescrição medicamentosa | list | Condicional | Se opioide: incluir indicação, dose, duração, plano de reavaliação. citeturn35search4turn7search2 |
| Plano | Consentimentos registrados | list | Condicional | Procedimentos, opioide, compartilhamento, etc. citeturn13view0turn27view0 |
| Evolução | Evolução e decisão clínica | text | Obrigatório | Necessário para boa condução e defesa. citeturn21view0turn32view0 |
| Auditoria | Data/hora (carimbo do sistema) | datetime | Obrigatório | Automático e imutável (log). citeturn21view0 |
| Auditoria | Profissional (nome + CRM) | object | Obrigatório |  citeturn21view0turn32view0 |
| Auditoria | Assinatura (eletrônica quando aplicável) | object | Condicional | Regras de validade e segurança (Lei 13.787/NGS2). citeturn27view0turn16view1 |

### Fluxo proposto do atendimento no prontuário online

```mermaid
flowchart TD
  A[Cadastro do paciente] --> B[Triagem e consentimentos básicos]
  B --> C[Questionários pré-consulta: NRS/PEG + mapa corporal + PHQ-9/GAD-7 opcional]
  C --> D[Consulta médica: história PQRST + revisão de exames/tratamentos]
  D --> E[Exame físico focalizado + red flags]
  E --> F{Risco alto / sinal de alarme?}
  F -- Sim --> G[Encaminhar / urgência / exames direcionados]
  F -- Não --> H[Classificar dor: nociceptiva / neuropática / mista / nociplástica (hipótese)]
  H --> I[Plano multimodal + metas funcionais]
  I --> J{Vai prescrever controlado?}
  J -- Sim --> K[Módulo de risco e termos + prescrição conforme regras (SNCR quando aplicável)]
  J -- Não --> L[Prescrição e orientações gerais]
  K --> M[Agendar follow-up e gatilhos de reavaliação]
  L --> M
  M --> N[Reavaliação longitudinal: NRS/PEG/BPI + eventos adversos + adesão]
```

### Checklist prático de implementação

**Bloco de produto (clínica/ux)**
- Definir “core dataset” mínimo (campos obrigatórios) com base em CFM 1.638 + CEM + PQRST + medidas (NRS/PEG/BPI). citeturn32view0turn21view0turn33view3turn11search0  
- Criar sub‑templates por síndromes comuns (lombalgia, cervicalgia, dor neuropática periférica, cefaleias, dor miofascial, OA) para reduzir fricção e melhorar completude. citeturn23search2turn23search4turn13view3  
- Implementar pré‑consulta digital (PROMs + mapa corporal) e resumo automático (“pain dashboard”). citeturn11search0turn5search1  

**Bloco legal/ético**
- Garantir campos e rotinas de: data/hora automática; identificação do profissional; registro cronológico; exportação de cópia para o paciente; marcação de sigilo. citeturn21view0turn21view1turn32view0  
- Política de retenção e descarte alinhada a Lei 13.787 + pareceres/Resoluções aplicáveis; fluxo formal de destinação final. citeturn27view0turn16view0turn16view1  
- Módulo de consentimento para procedimentos e terapias de risco (incluindo cientificação de riscos em dor crônica). citeturn13view0  

**Bloco segurança/LGPD**
- RBAC, logs de acesso, trilha de auditoria (alterações/versionamento), backup e criptografia. citeturn27view0turn17view0turn28view0  
- Minimização de dados (necessidade) e segregação por perfil (ex.: psicologia vs médico vs recepção). citeturn28view0  

**Bloco interoperabilidade**
- Mapear o esquema para FHIR desde cedo (mesmo que você não exponha API na v1). citeturn4search29turn10search12  
- Se houver ambição de integração nacional, alinhar com guias/modelos RNDS e padrões de troca de informação. citeturn4search27turn4search31  

**Bloco controlados**
- Decidir estratégia: emissão física vs eletrônica integrada; acompanhar SNCR/RDCs e requisitos de validação. citeturn8search2turn8search1turn0search3  

### Recomendações de validação clínica e legal (antes de colocar em produção)

- **Validação clínica por cenário**: rodar “casos‑teste” (lombalgia mecânica, neuropática, fibromialgia, dor oncológica, pós‑operatório) e checar se o template captura PQRST, red flags, função e decisão. (Use PCDT + WHO + NICE como checklist de completude.) citeturn13view1turn34view0turn23search1turn23search2  
- **Auditoria simulada**: revisar prontuários gerados como se fosse perícia/CRM: data/hora, assinatura/CRM, cronologia, justificativas, consentimentos, eventos adversos e seguimento. citeturn21view0turn27view0  
- **Revisão jurídica/LGPD**: mapear bases legais, contratos com operadores (cloud/fornecedores), política de privacidade, resposta a incidentes e direitos do titular (na medida aplicável). citeturn28view0  
- **Segurança por design**: teste de permissões (não deixar recepção ver conteúdo clínico completo sem necessidade), logs e restauração de backup (incidente acontece; a diferença é se você aguenta). citeturn27view0turn17view0  

```text
Links rápidos (para copiar/colar)
- CFM Resolução 1.638/2002 (prontuário): https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2002/1638_2002.pdf
- Código de Ética Médica (Res. CFM 2.217/2018 – versão PDF): https://portal.cfm.org.br/images/PDF/cem2019.pdf
- Lei 13.787/2018 (digitalização do prontuário – DOU): https://portalsinan.saude.gov.br/images/documentos/Legislacoes/LEI_13787_27_DEZEMBRO_2018.pdf
- LGPD (Lei 13.709/2018 – Câmara): https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-publicacaooriginal-156212-pl.html
- PCDT Dor Crônica (2024): https://www.gov.br/conitec/pt-br/midias/protocolos/dorcronica-1.pdf
- WHO guideline lombalgia crônica primária (página WHO): https://www.who.int/teams/maternal-newborn-child-adolescent-health-and-ageing/ageing-and-health/integrated-care-for-older-people-icope/development-of-who-guideline-on-management-of-chronic-primary-low-back-pain-in-adults
- CDC Opioid Guideline 2022 (MMWR): https://www.cdc.gov/mmwr/volumes/71/rr/rr7103a1.htm
- SNCR (Anvisa): https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/sncr
- RNDS (Guia): https://rnds-guia.saude.gov.br/
```