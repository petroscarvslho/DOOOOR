// ─────────────────────────────────────────────────────────────────────────────
// Templates de exame físico normal — Clínica da Dor
//
// Cada template segue a estrutura padronizada de prontuário:
//   Estado geral → Inspeção → Palpação → Amplitude de movimento →
//   Exame neurológico direcionado → Testes especiais → Conclusão
//
// Referências:
//   • Hoppenfeld S. Propedêutica Ortopédica: Coluna e Extremidades.
//   • IASP / SBD — Avaliação clínica do paciente com dor.
//   • Magee DJ. Avaliação Musculoesquelética (Orthopedic Physical Assessment).
//   • Waldman SD. Atlas of Interventional Pain Management.
// ─────────────────────────────────────────────────────────────────────────────

export interface ExameFisicoTemplate {
  id: string;
  regiao: string;
  label: string;
  normal: string;
  alterado: string;
}

export const exameFisicoTemplates: ExameFisicoTemplate[] = [
  // ── COLUNA LOMBAR ──────────────────────────────────────────────────────
  {
    id: 'lombar',
    regiao: 'Coluna lombar',
    label: 'Lombar',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção estática: coluna em alinhamento fisiológico, sem desvios escolióticos visíveis, sem assimetria de cristas ilíacas. Lordose lombar preservada. Ausência de lesões cutâneas, cicatrizes ou sinais flogísticos na região lombar. ' +
      'Inspeção dinâmica: marcha sem claudicação, sem antálgica, cadência e base normais. Teste de Trendelenburg negativo bilateralmente. ' +
      'Palpação: ausência de dor à palpação de processos espinhosos (L1–L5, S1), musculatura paravertebral sem espasmo ou pontos-gatilho palpáveis, articulações sacroilíacas indolores à pressão. ' +
      'Amplitude de movimento: flexão lombar com distância dedo-chão dentro da normalidade, extensão preservada sem dor, inclinações laterais simétricas, rotações sem limitação. Teste de Schober ≥ 5 cm (normal). ' +
      'Exame neurológico direcionado: força muscular grau 5/5 em flexores do quadril (L1-L2), quadríceps (L3-L4), tibial anterior (L4), extensor longo do hálux (L5) e gastrocnêmio (S1) bilateralmente. Sensibilidade tátil e dolorosa preservada nos dermátomos L1 a S1 bilateralmente. Reflexos patelares (L3-L4) e aquileus (S1-S2) presentes e simétricos, grau 2+. ' +
      'Testes especiais: Lasègue (elevação da perna reta) negativo bilateralmente. Lasègue cruzado negativo. Teste de Bragard negativo. Teste de slump negativo. FABER/Patrick negativo bilateralmente. Teste de Gaenslen negativo. ' +
      'Sinais de alarme: ausência de disfunção esfincteriana, anestesia em sela ausente, força preservada em membros inferiores. Pulsos periféricos palpáveis e simétricos.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame da coluna lombar compatíveis com a queixa atual. ' +
      'Inspeção: [descrever achados — desvio antálgico, retificação lordose, escoliose funcional]. ' +
      'Palpação: [descrever — dor à palpação de processos espinhosos, espasmo paravertebral, pontos-gatilho]. ' +
      'Amplitude de movimento: [descrever limitações — flexão, extensão, lateralização, Schober]. ' +
      'Exame neurológico: [descrever alterações — força, sensibilidade, reflexos por nível]. ' +
      'Testes especiais: [descrever — Lasègue, FABER, slump, resultados e ângulo se positivo]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── COLUNA CERVICAL ────────────────────────────────────────────────────
  {
    id: 'cervical',
    regiao: 'Coluna cervical',
    label: 'Cervical',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção estática: coluna cervical em alinhamento fisiológico, lordose cervical preservada, sem desvios laterais, ausência de assimetria de ombros. Sem lesões cutâneas ou sinais flogísticos na região cervical. ' +
      'Inspeção dinâmica: movimentação ativa espontânea, sem postura antálgica, sem torcicolo. ' +
      'Palpação: ausência de dor à palpação de processos espinhosos (C2–C7), musculatura paravertebral cervical sem espasmo, trapézio superior sem pontos-gatilho bilateralmente, esternocleidomastoideo sem tensão patológica. Articulações facetárias indolores à pressão. ' +
      'Amplitude de movimento: flexão cervical (queixo ao esterno) preservada, extensão sem dor, rotações simétricas (≈ 80° bilateralmente), inclinações laterais simétricas (≈ 45° bilateralmente). ' +
      'Exame neurológico direcionado: força muscular grau 5/5 em deltóide (C5), bíceps (C5-C6), extensores do punho (C6), tríceps (C7), flexores dos dedos (C8), interósseos (T1) bilateralmente. Sensibilidade tátil e dolorosa preservada nos dermátomos C4 a T1 bilateralmente. Reflexos bicipital (C5-C6), estilorradial (C5-C6) e tricipital (C7) presentes e simétricos, grau 2+. ' +
      'Testes especiais: Spurling negativo bilateralmente. Teste de distração cervical negativo. Teste de compressão axial negativo. Teste de Lhermitte negativo. Hoffman negativo bilateralmente. ' +
      'Sinais de alarme: sem sinais de mielopatia (hiperreflexia, Babinski, clônus ausentes). Pulsos periféricos de membros superiores palpáveis e simétricos.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame da coluna cervical compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — torcicolo, retificação, postura antálgica]. ' +
      'Palpação: [descrever — dor à palpação de facetas, espasmo muscular, trigger points]. ' +
      'Amplitude de movimento: [descrever limitações — flexão, extensão, rotação, inclinação, graus]. ' +
      'Exame neurológico: [descrever alterações — força, sensibilidade, reflexos por nível]. ' +
      'Testes especiais: [descrever — Spurling, distração, Lhermitte, Hoffman]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── COLUNA TORÁCICA ────────────────────────────────────────────────────
  {
    id: 'toracica',
    regiao: 'Coluna torácica',
    label: 'Torácica',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção estática: cifose torácica fisiológica preservada, sem hipercifose, sem escoliose estrutural visível, sem gibosidade ao teste de Adams. Ausência de lesões cutâneas, cicatrizes ou sinais flogísticos na região dorsal. ' +
      'Inspeção dinâmica: movimentação do tronco sem restrição, marcha sem antálgica. ' +
      'Palpação: ausência de dor à palpação de processos espinhosos (T1–T12), musculatura paravertebral torácica e interescapular sem espasmo ou pontos-gatilho palpáveis. Articulações costovertebrais e costotransversárias indolores à pressão. ' +
      'Amplitude de movimento: rotação torácica simétrica bilateral, flexão e extensão preservadas, inclinações laterais simétricas sem limitação. Expansibilidade torácica preservada. ' +
      'Exame neurológico direcionado: sensibilidade tátil e dolorosa preservada nos dermátomos T1 a T12 bilateralmente. Reflexos abdominais superficiais presentes e simétricos. Força muscular de tronco preservada. ' +
      'Testes especiais: compressão torácica anterior e posterior negativa. Slump test negativo. Ausência de dor intercostal reprodutível à digitopressão. ' +
      'Sinais de alarme: sem dor de repouso noturna, sem sinais de fratura vertebral, sem déficit neurológico.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame da coluna torácica compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — hipercifose, escoliose, gibosidade]. ' +
      'Palpação: [descrever — dor em processos espinhosos, espasmo, pontos-gatilho]. ' +
      'Amplitude de movimento: [descrever limitações]. ' +
      'Exame neurológico: [descrever — sensibilidade dermatômica, reflexos abdominais]. ' +
      'Testes especiais: [descrever achados]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── OMBRO ──────────────────────────────────────────────────────────────
  {
    id: 'ombro',
    regiao: 'Ombro',
    label: 'Ombro',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção: simetria de contorno dos ombros, ausência de atrofia de deltoide, supraespinal ou infraespinal. Sem edema, equimose, hiperemia ou deformidade visível. ' +
      'Palpação: articulação acromioclavicular indolor, sulco bicipital indolor, tuberosidades umerais sem sensibilidade anormal, musculatura periescapular sem pontos-gatilho. ' +
      'Amplitude de movimento ativa e passiva: flexão anterior (≈ 180°), abdução (≈ 180°), rotação externa (≈ 90°), rotação interna (mão alcança T7-T10), extensão (≈ 60°), adução cruzada — todos preservados, indolores e simétricos bilateralmente. ' +
      'Força muscular: rotação externa (infraespinal/redondo menor) 5/5, rotação interna (subescapular) 5/5, abdução (supraespinal/deltóide) 5/5, flexão de cotovelo (bíceps) 5/5 bilateralmente. ' +
      'Testes especiais: Neer negativo, Hawkins-Kennedy negativo, Jobe (empty can) negativo, teste de Patte negativo, teste do subescapular (lift-off/belly press) negativo, Speed test negativo, Yergason negativo, teste de O\'Brien negativo, teste de apreensão e relocação negativos, sulcus sign negativo. Cross-body adduction test negativo. ' +
      'Exame neurovascular: pulsos radial e ulnar palpáveis e simétricos. Sensibilidade preservada em território axilar (C5) e demais dermátomos do membro superior.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame do ombro compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — atrofia, assimetria, edema]. ' +
      'Palpação: [descrever — dor AC, sulco bicipital, pontos-gatilho]. ' +
      'Amplitude de movimento: [descrever limitações — flexão, abdução, rotações, arco doloroso]. ' +
      'Testes especiais: [descrever — Neer, Hawkins, Jobe, Speed, O\'Brien, apreensão]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── JOELHO ─────────────────────────────────────────────────────────────
  {
    id: 'joelho',
    regiao: 'Joelho',
    label: 'Joelho',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção: alinhamento normal dos membros inferiores, ausência de varo ou valgo acentuado, sem derrame articular visível, sem edema, hiperemia ou equimose periarticular. Musculatura do quadríceps sem atrofia visível bilateralmente. ' +
      'Palpação: ausência de calor local, sem derrame articular ao teste da tecla (patela), interlinha articular medial e lateral indolores, pata de ganso indolor, epicôndilos indolores. ' +
      'Amplitude de movimento: extensão completa (0°), flexão ≈ 140°, ambos indolores e simétricos bilateralmente. ' +
      'Teste de estabilidade ligamentar: Lachman negativo (sinal de endpoint firme), gaveta anterior negativa, gaveta posterior negativa, estresse em varo negativo, estresse em valgo negativo bilateralmente. ' +
      'Testes meniscais: McMurray negativo (rotação interna e externa), Apley negativo bilateralmente. ' +
      'Testes patelofemorais: sinal de Clarke negativo, teste de apreensão patelar negativo, mobilidade patelar normal, tilt patelar ausente. ' +
      'Exame neurovascular distal: pulso pedioso e tibial posterior palpáveis e simétricos. Sensibilidade preservada. Marcha normal, sem claudicação.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame do joelho compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — derrame, edema, varo/valgo, atrofia]. ' +
      'Palpação: [descrever — calor, derrame, dor em interlinha, pata de ganso]. ' +
      'Amplitude de movimento: [descrever — limitação de flexão/extensão]. ' +
      'Testes ligamentares: [descrever — Lachman, gavetas, estresse varo/valgo]. ' +
      'Testes meniscais: [descrever — McMurray, Apley]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── QUADRIL / SACROILÍACA ──────────────────────────────────────────────
  {
    id: 'quadril-si',
    regiao: 'Quadril / Sacroilíaca',
    label: 'Quadril / SI',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção: marcha com cadência e base normais, Trendelenburg negativo bilateralmente, ausência de discrepância aparente de membros inferiores. Sem edema, hiperemia ou cicatrizes na região do quadril. ' +
      'Palpação: trocânter maior indolor bilateralmente, tuberosidade isquiática indolor, articulação sacroilíaca indolor à pressão, ausência de dor à palpação do piriforme bilateralmente. Musculatura glútea sem pontos-gatilho. ' +
      'Amplitude de movimento: flexão do quadril (≈ 120°), extensão (≈ 30°), abdução (≈ 45°), adução (≈ 30°), rotação interna (≈ 35°), rotação externa (≈ 45°) — todos preservados, indolores e simétricos bilateralmente. ' +
      'Testes especiais para SI: FABER/Patrick negativo bilateralmente, distração de ilíacos negativa, compressão de ilíacos negativa, thrust sacral negativo, teste de Gaenslen negativo, teste de Fortin (finger point) não indicativo de SI. ' +
      'Testes para quadril: Thomas negativo (ausência de contratura em flexão), teste de Ober negativo (sem contratura de banda iliotibial), log roll/rotação passiva indolor, impingement test (FADDIR) negativo bilateralmente. ' +
      'Exame neurológico: força muscular de flexores, extensores, abdutores e adutores do quadril 5/5 bilateralmente. Sensibilidade preservada em dermátomos L1 a S2. Reflexos patelares e aquileus presentes e simétricos.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame do quadril/região sacroilíaca compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — marcha, Trendelenburg, discrepância de MMII]. ' +
      'Palpação: [descrever — dor em trocânter, SI, piriforme, isquiotibiais]. ' +
      'Amplitude de movimento: [descrever limitações — flexão, rotações, abdução]. ' +
      'Testes SI: [descrever — FABER, distração, compressão, thrust, Gaenslen]. ' +
      'Testes quadril: [descrever — Thomas, Ober, FADDIR, log roll]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── MEMBRO SUPERIOR (GLOBAL) ───────────────────────────────────────────
  {
    id: 'membro-superior',
    regiao: 'Membro superior',
    label: 'Membro superior',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção: membros superiores sem edema, sem deformidades articulares, sem atrofia muscular visível, sem lesões cutâneas ou sinais flogísticos. Simetria de contornos musculares. ' +
      'Palpação: epitróclea e epicôndilo lateral indolores bilateralmente, cotovelo sem crepitação, punho sem edema ou calor, articulações metacarpofalangianas e interfalangianas sem sinovite palpável, túnel do carpo sem dor à compressão. ' +
      'Amplitude de movimento: cotovelo (extensão 0°, flexão 145°, pronação e supinação completas), punho (flexão 80°, extensão 70°, desvios radial e ulnar preservados), mãos (pinça e preensão preservadas) — todos indolores e simétricos bilateralmente. ' +
      'Exame neurológico: força muscular grau 5/5 nos miótomos C5 a T1 bilateralmente (deltóide, bíceps, extensores do punho, tríceps, flexores dos dedos, interósseos). Sensibilidade tátil e dolorosa preservada nos territórios do mediano, ulnar e radial bilateralmente. Reflexos bicipital, estilorradial e tricipital presentes e simétricos, grau 2+. ' +
      'Testes especiais: Phalen negativo, Tinel no carpo negativo, teste de Finkelstein negativo, teste de Cozen (epicondilite lateral) negativo, teste do golfe (epicondilite medial) negativo. Teste de Allen normal bilateralmente. ' +
      'Exame vascular: pulsos radial e ulnar palpáveis e simétricos. Preenchimento capilar < 2 segundos.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame do membro superior compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — edema, deformidades, atrofia, sinais flogísticos]. ' +
      'Palpação: [descrever — dor em epicôndilos, punho, MCFs, carpo]. ' +
      'Amplitude de movimento: [descrever limitações]. ' +
      'Exame neurológico: [descrever — força por miótomo, sensibilidade, reflexos]. ' +
      'Testes especiais: [descrever — Phalen, Tinel, Finkelstein, Cozen]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── MEMBRO INFERIOR (GLOBAL) ───────────────────────────────────────────
  {
    id: 'membro-inferior',
    regiao: 'Membro inferior',
    label: 'Membro inferior',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção: membros inferiores sem edema, sem deformidades articulares visíveis, sem atrofia muscular significativa, alinhamento em varo/valgo fisiológico. Pele íntegra, sem sinais de insuficiência vascular. Marcha com cadência e base normais. ' +
      'Palpação: trocânter maior, interlinha do joelho, pata de ganso, maléolos e tendão de Aquiles indolores bilateralmente. Pulsos femorais, poplíteos, tibiais posteriores e pediosos palpáveis e simétricos. ' +
      'Amplitude de movimento: quadril (flexão, extensão, abdução, adução, rotações) preservada bilateralmente; joelho (extensão 0°, flexão ≈ 140°) preservado; tornozelo (dorsiflexão ≈ 20°, flexão plantar ≈ 50°) preservado — todos indolores e simétricos. ' +
      'Exame neurológico: força muscular grau 5/5 nos miótomos L2 a S1 bilateralmente (flexores do quadril, quadríceps, tibial anterior, extensor longo do hálux, gastrocnêmio, peroneais). Sensibilidade tátil e dolorosa preservada nos dermátomos L1 a S2. Reflexos patelares (L3-L4) e aquileus (S1-S2) presentes e simétricos, grau 2+. ' +
      'Testes especiais: Lasègue negativo bilateralmente, Thompson negativo (integridade do tendão de Aquiles), teste de estresse em inversão e eversão do tornozelo negativo. ' +
      'Exame vascular: pulsos periféricos palpáveis e simétricos, preenchimento capilar < 2 segundos, ausência de sinais de trombose venosa profunda (Homans negativo).',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame do membro inferior compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — edema, deformidades, atrofia, marcha antálgica]. ' +
      'Palpação: [descrever — dor articular, periarticular, tendínea]. ' +
      'Amplitude de movimento: [descrever limitações por articulação]. ' +
      'Exame neurológico: [descrever — força por miótomo, sensibilidade, reflexos]. ' +
      'Testes especiais: [descrever achados]. ' +
      'Exame vascular: [descrever — pulsos, sinais de TVP, edema]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── CABEÇA / CRANIOFACIAL ──────────────────────────────────────────────
  {
    id: 'cefaleia',
    regiao: 'Cabeça / Craniofacial',
    label: 'Cefaleia / Face',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Inspeção: sem fácies de dor, sem ptose palpebral, pupilas isocóricas e fotorreagentes, movimentos oculares extrínsecos preservados em todas as direções sem nistagmo. Sem hiperemia conjuntival, lacrimejamento ou rinorreia. ' +
      'Palpação: articulação temporomandibular indolor bilateralmente, abertura bucal sem limitação, sem crepitação ou estalido. Musculatura temporal e masseteriana sem pontos-gatilho. Região occipital (nervo occipital maior e menor) indolor à digitopressão bilateralmente. Musculatura suboccipital sem espasmo palpável. Seios da face indolores à percussão. ' +
      'Exame neurológico craniofacial: sensibilidade preservada nos três ramos do trigêmeo (V1 oftálmico, V2 maxilar, V3 mandibular) bilateralmente. Força de mastigação (V3 motor) e musculatura facial (VII) preservadas e simétricas. Reflexo córneo-palpebral presente bilateralmente. ' +
      'Exame cervical associado: sem rigidez de nuca, movimentação cervical preservada sem reprodução de cefaleia. Spurling negativo. ' +
      'Sinais de alarme: sem papiledema (quando fundoscopia realizada), sem sinais meníngeos, sem déficits neurológicos focais.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame craniofacial compatíveis com a queixa atual. ' +
      'Inspeção: [descrever — ptose, anisocoria, lacrimejamento, rinorreia, hiperemia]. ' +
      'Palpação: [descrever — ATM, pontos-gatilho temporais/masseterianos, occipitais]. ' +
      'Exame neurológico: [descrever — trigêmeo, facial, pares cranianos]. ' +
      'Exame cervical: [descrever — limitação, reprodução de cefaleia]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── NEUROPATIA / EXAME NEUROLÓGICO DETALHADO ───────────────────────────
  {
    id: 'neuropatia',
    regiao: 'Neuropatia periférica',
    label: 'Neuro / Neuropatia',
    normal:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. ' +
      'Exame neurológico sensitivo: sensibilidade tátil fina (monofilamento 10g) preservada em região plantar e dorsal dos pés bilateralmente. Sensibilidade dolorosa (pinprick) preservada distalmente nos quatro membros. Sensibilidade vibratória (diapasão 128 Hz) preservada em maléolos mediais e hálux bilateralmente. Sensibilidade proprioceptiva (posição articular) preservada em hálux e indicador bilateralmente. Sensibilidade térmica preservada em mãos e pés. ' +
      'Exame motor: força muscular grau 5/5 em musculatura distal de mãos (interósseos, lumbricais, abdutor curto do polegar, abdutor do dedo mínimo) e pés (extensor curto dos dedos, flexor curto dos dedos, tibial anterior, peroneais) bilateralmente. Sem atrofia de musculatura intrínseca das mãos ou pés. ' +
      'Reflexos profundos: bicipital (C5-C6), tricipital (C7), estilorradial (C5-C6), patelar (L3-L4) e aquileu (S1-S2) presentes e simétricos, grau 2+. Babinski negativo bilateralmente. Clônus ausente. ' +
      'Marcha e equilíbrio: marcha em tandem preservada, Romberg negativo, apoio unipodal mantido > 5 segundos bilateralmente. ' +
      'Nervos periféricos: Tinel negativo no carpo (mediano), Tinel negativo no cotovelo (ulnar), Tinel negativo na fíbula (fibular). Sem espessamento neural palpável. ' +
      'Exame autonômico: pele com textura e temperatura normais em extremidades, sem ressecamento excessivo, sem alteração de sudorese, preenchimento capilar < 2 segundos.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame neurológico compatíveis com neuropatia. ' +
      'Sensitivo: [descrever — padrão de perda (luva/meia, dermatômica, mononeuropática), modalidades afetadas]. ' +
      'Motor: [descrever — fraqueza distal/proximal, atrofia, fasciculações]. ' +
      'Reflexos: [descrever — hiporreflexia/arreflexia por nível]. ' +
      'Marcha: [descrever — steppage, atáxica, instabilidade]. ' +
      'Nervos periféricos: [descrever — Tinel, espessamento neural]. ' +
      'Demais achados: [complementar conforme exame clínico].',
  },
  // ── EXAME GERAL (PADRÃO) ──────────────────────────────────────────────
  {
    id: 'geral',
    regiao: 'Exame geral',
    label: 'Geral (dor)',
    normal:
      'Paciente em bom estado geral, lúcido, orientado no tempo e espaço, cooperativo, afebril, eupneico, corado, hidratado, acianótico, anictérico. ' +
      'Sinais vitais estáveis e compatíveis com a faixa etária. ' +
      'Exame físico direcionado para a queixa de dor: ausência de deformidades, edema, hiperemia ou sinais flogísticos na região da queixa. Palpação sem reprodução de dor incapacitante. Amplitude de movimento preservada e funcional. Marcha sem antálgica. ' +
      'Exame neurológico sumário: força muscular global preservada, sensibilidade preservada nos dermátomos relevantes, reflexos profundos presentes e simétricos. Sem sinais de alarme (déficit neurológico progressivo, disfunção esfincteriana, síndrome de cauda equina). ' +
      'Conclusão: exame físico direcionado dentro dos limites da normalidade, sem achados que contraindiquem o plano terapêutico proposto.',
    alterado:
      'Paciente em bom estado geral, lúcido, orientado, cooperativo, afebril. Apresenta alterações ao exame físico direcionado compatíveis com a queixa atual, exigindo correlação clínica detalhada. ' +
      '[Descrever achados por sistema — inspeção, palpação, amplitude de movimento, exame neurológico, testes especiais]. ' +
      'Conclusão: [resumo dos achados e correlação com hipótese diagnóstica].',
  },
];
