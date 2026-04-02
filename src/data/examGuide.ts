// Guias estruturados para realização de exames físicos
// Referências: Hoppenfeld, Magee, IASP, Kendall
// Texto em português, variáveis em inglês

export interface ExamTest {
  nome: string;
  como: string;        // Como realizar o teste
  positivo: string;    // O que constitui um resultado positivo
  significado: string; // Significado clínico
  dica?: string;       // Dica clínica
}

export interface ExamGuideStep {
  titulo: string;
  icone: string;         // emoji icon
  descricao: string;     // O que fazer nesta etapa
  oQueBuscar: string[];  // Coisas-chave a procurar
  dica?: string;         // Dica clínica
  testes?: ExamTest[];   // Testes especiais nesta etapa
}

export interface ExamGuideData {
  regiaoId: string;        // Corresponde aos ids em exameFisico.ts
  posicionamento: string;  // Como posicionar o paciente
  resumo: string;          // Resumo rápido de 1-2 linhas
  etapas: ExamGuideStep[];
}

export const examGuideData: ExamGuideData[] = [
  // ============================================================================
  // COLUNA LOMBAR
  // ============================================================================
  {
    regiaoId: 'lombar',
    posicionamento: 'Paciente em pé (inspeção dinâmica), sentado (palpação seletiva) e decúbito dorsal (ADM e testes especiais)',
    resumo: 'Avaliação sistemática da coluna lombar com ênfase em segmentos L1-S1, testes de raiz nervosa e estabilidade segmentar',
    etapas: [
      {
        titulo: 'Inspeção Estática',
        icone: '👁️',
        descricao: 'Observe o paciente em pé, por trás e de frente, procurando deformidades e assimetrias',
        oQueBuscar: [
          'Cifose ou lordose excessiva',
          'Escoliose (desvio lateral da coluna)',
          'Saliências ou degraus espinhosos',
          'Assimetria de músculos paravertebrais',
          'Altura diferente de EIAS (espinhas ilíacas ântero-superiores)',
          'Postura e alinhamento da pelve'
        ],
        dica: 'Use uma plumb line mental ou de verdade para avaliar alinhamento sagital e coronal'
      },
      {
        titulo: 'Inspeção Dinâmica - Marcha',
        icone: '🚶',
        descricao: 'Observe o padrão de marcha em direção ao examinador e afastando-se',
        oQueBuscar: [
          'Claudicação ou marcha antálgica',
          'Simetria de passada',
          'Movimento de pelve (sinal de Trendelenburg)',
          'Postura dos ombros',
          'Rotação de tronco'
        ],
        dica: 'Peça ao paciente para caminhar naturalmente, depois na ponta dos pés e nos calcanhares (avalia força)',
        testes: [
          {
            nome: 'Marcha na ponta dos pés',
            como: 'Paciente caminha alguns passos sobre a ponta dos pés',
            positivo: 'Incapacidade de fazê-lo ou assimetria (indica fraqueza S1)',
            significado: 'Avalia raiz nervosa S1 (gastrocnêmio)',
            dica: 'Solicite 10 passos para obter informação confiável'
          },
          {
            nome: 'Marcha nos calcanhares',
            como: 'Paciente caminha alguns passos apoiado apenas nos calcanhares',
            positivo: 'Incapacidade ou assimetria (indica fraqueza L4/L5)',
            significado: 'Avalia raiz nervosa L5 (tibial anterior) e L4',
            dica: 'Observe dorsiflexão bilateral'
          }
        ]
      },
      {
        titulo: 'Palpação',
        icone: '🖐️',
        descricao: 'Palpe sistematicamente estruturas ósseas e de partes moles, começando cranial e descendo',
        oQueBuscar: [
          'Dor à palpação de processos espinhosos (especificamente qual nível)',
          'Dor à palpação de facetas articulares (2-3 cm lateralmente aos espinhosos)',
          'Dor à palpação de músculos paravertebrais (rigidez, trigger points)',
          'Dor à palpação de EIAS, crista ilíaca, sacro',
          'Temperatura local ou edema',
          'Contratura muscular, espasmo'
        ],
        dica: 'Palpe primeiro no lado sem dor para comparação. Processos espinhosos lombares: L5 é o mais proeminente'
      },
      {
        titulo: 'Amplitude de Movimento (ADM)',
        icone: '↕️',
        descricao: 'Teste ADM ativa (paciente faz) e passiva (você movimenta). Observe onde dói e amplitude.',
        oQueBuscar: [
          'Restrição de flexão (toque nos pés)',
          'Restrição de extensão (mãos nas costas, inclina para trás)',
          'Restrição de inclinação lateral (mãos nas cabeça, inclina para cada lado)',
          'Padrão capsular (restrição simétrica) vs não-capsular',
          'Dor mecânica (piora com movimento) vs dor neural (não muda com movimento)'
        ],
        dica: 'Teste de Schober: marque dois pontos (um na S1, outro 10 cm acima). Na flexão máxima, a distância deve aumentar para 15 cm (indica flexão lombar)',
        testes: [
          {
            nome: 'Teste de Schober modificado',
            como: 'Marque EIAS bilateralmente. Desenhe linha entre elas. Marque ponto 10 cm acima (sobre S1 aprox). Paciente se flexiona. Meça distância final.',
            positivo: 'Aumento <5 cm indica restrição de flexão lombar',
            significado: 'Avalia amplitude de flexão lombar e diferencia de extensão de quadril',
            dica: 'Normal é aumento de 5-7 cm. Importante para diagnóstico diferencial'
          }
        ]
      },
      {
        titulo: 'Exame Neurológico',
        icone: '⚡',
        descricao: 'Teste força, sensibilidade e reflexos para avaliar segmentos L1-S1',
        oQueBuscar: [
          'Força diminuída em qualquer membro inferior',
          'Padrão de distribuição: radicular ou periférica',
          'Perda de sensibilidade em dermátomo específico',
          'Reflexos diminuídos ou abolidos (patelar, aquileu)',
          'Sinal de Babinski positivo (indica lesão de primeiro motoneurônio)'
        ],
        dica: 'Sempre teste bilateralmente para comparação. Marque exatamente qual segmento afetado',
        testes: [
          {
            nome: 'Força - Flexão de quadril (L1-L2)',
            como: 'Paciente sentado. Você coloca mão no quadril/coxa. Paciente levanta coxa contra resistência.',
            positivo: 'Fraqueza no lado afetado (escala 0-5)',
            significado: 'Lesão de L1 ou L2 (psoas maior)'
          },
          {
            nome: 'Força - Extensão de joelho (L3-L4)',
            como: 'Paciente sentado ou deitado. Você coloca mão acima do joelho. Paciente estende joelho contra resistência.',
            positivo: 'Fraqueza em extensão de joelho',
            significado: 'Lesão de L3 ou L4 (quadríceps). Correlaciona com teste reflexo patelar',
            dica: 'Teste bilateralmente'
          },
          {
            nome: 'Força - Dorsiflexão do tornozelo (L4-L5)',
            como: 'Paciente sentado ou deitado. Você coloca mão no dorso do pé. Paciente levanta pé contra resistência.',
            positivo: 'Incapacidade de dorsiflexionar ou fraqueza',
            significado: 'Lesão de L5 (tibial anterior). Clássico em hérnia L4-L5',
            dica: 'Observe se marcha nos calcanhares é possível'
          },
          {
            nome: 'Força - Flexão plantar do tornozelo (S1)',
            como: 'Paciente em decúbito dorsal ou sentado. Você coloca mão na sola do pé. Paciente aperta contra resistência (marcha na ponta dos pés).',
            positivo: 'Incapacidade de flexão plantar',
            significado: 'Lesão de S1 (gastrocnêmio e sóleo)',
            dica: 'Correlaciona com reflexo aquileu diminuído'
          },
          {
            nome: 'Reflexo patelar (L3-L4)',
            como: 'Paciente sentado ou deitado com joelhos levemente flexionados. Bata com martelo de reflexo na fossa patelar (tendão patelar).',
            positivo: 'Reflexo diminuído ou abolido unilateralmente',
            significado: 'Lesão de L3 ou L4',
            dica: 'Mantenha seu olho no nível dos olhos do paciente para comparação de resposta'
          },
          {
            nome: 'Reflexo aquileu (S1)',
            como: 'Paciente sentado ou em decúbito pronado. Bata com martelo no tendão de Aquiles (acima do calcanhar).',
            positivo: 'Reflexo diminuído ou abolido unilateralmente',
            significado: 'Lesão de S1. Um dos achados mais específicos para radiculopatia S1',
            dica: 'Se não conseguir evocar, peça ao paciente para fazer dorsiflexão (reforço) e tente novamente'
          },
          {
            nome: 'Sensibilidade - dermátomos lombares',
            como: 'Use algodão ou caneta, teste bilateralmente. L1: virilha. L2-L3: coxa anterior. L4: joelho e face medial da perna. L5: dorso do pé e lateral da perna. S1: planta e lateral do pé.',
            positivo: 'Perda de sensibilidade em distribuição dermatomal específica',
            significado: 'Lesão de raiz nervosa específica',
            dica: 'Sempre compare lado a lado. Teste antes de contar ao paciente qual dermátomo você está testando'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Raiz Nervosa',
        icone: '🔬',
        descricao: 'Testes para provocar dor radicular e correlacionar com raiz específica',
        oQueBuscar: [
          'Dor irradiada (não dor local)',
          'Concordância com sintomas atuais (paciente reconhece como sua dor)',
          'Distribuição clara em um dermátomo/nervo'
        ],
        dica: 'Sempre teste o lado não afetado primeiro para conhecer a amplitude normal do paciente',
        testes: [
          {
            nome: 'Teste de Lasègue (SLR - Straight Leg Raise)',
            como: 'Paciente em decúbito dorsal, perna relaxada. Levante a perna estendida lentamente pelo calcanhar. Note o ângulo (0-90 graus) onde aparece dor e se é dor local ou irradiada.',
            positivo: 'Dor irradiada na perna (não dor local) entre 30-70 graus',
            significado: 'Altamente específico para compressão de raiz nervosa (L5 ou S1). Sensibilidade ~90%, especificidade ~95% em hérnia discal',
            dica: 'Ângulo <30° = problema muscular ou articular. >70° com dor = menos específico. Dor irradiada é essencial - dor local lombar não conta como positivo'
          },
          {
            nome: 'Lasègue cruzado (FABER com extensão)',
            como: 'Paciente em decúbito dorsal. Levante a perna contralateral (lado oposto da dor). Observe se provoca dor na perna original.',
            positivo: 'Dor irradiada no lado original quando a perna oposta é levantada',
            significado: 'Sugere hérnia discal grande, mediana ou paramediana. Mais específico que Lasègue simples (especificidade ~95%)',
            dica: 'Se positivo, mais suspeito de necessidade de cirurgia. Sempre compare com lado normal'
          },
          {
            nome: 'Teste de Bragard',
            como: 'Similar ao Lasègue, mas quando a perna está levantada, dorsiflexione o tornozelo para alongar o nervo ainda mais.',
            positivo: 'Aumento da dor irradiada com dorsiflexão',
            significado: 'Reforça o diagnóstico de tensão neural/radiculopatia',
            dica: 'Útil quando Lasègue é equívoco. O movimento de dorsiflexão "puxa" o nervo'
          },
          {
            nome: 'Teste de Slump',
            como: 'Paciente sentado. Flexione tronco (paciente se "afunda" na cadeira). Estenda a perna afetada. Observe se provoca dor ou restrição. Pode adicionar flexão cervical.',
            positivo: 'Dor irradiada na perna ou restrição significativa',
            significado: 'Tensa toda a coluna (dura-máter, nervos). Mais sensível que Lasègue para lesão de nervo periférico',
            dica: 'Pode provocar dor mesmo com Lasègue negativo'
          },
          {
            nome: 'Teste de Dauer (Inverso de Lasègue)',
            como: 'Paciente em decúbito ventral. Flexione o joelho do lado afetado, levantando o pé em direção ao glúteo.',
            positivo: 'Dor irradiada na coxa anterior ou em L3-L4',
            significado: 'Estira os nervos L3-L4 (femoral). Específico para lesão de raiz alta (L3-L4)',
            dica: 'Use quando suspeitar de envolvimento de raiz alta'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Articulação Facetária',
        icone: '🔗',
        descricao: 'Testes para avaliar articulação facetária e dor mecânica',
        oQueBuscar: [
          'Dor com extensão + inclinação lateral (compressão facetária)',
          'Alívio com flexão',
          'Reprodução de dor mecânica segmentar'
        ],
        dica: 'Facetária é mais frequente em idosos. Melhora com flexão, piora com extensão',
        testes: [
          {
            nome: 'Teste de compressão facetária',
            como: 'Paciente em pé. Você coloca mão sobre a coluna afetada. Paciente se estende (arqueamento para trás) e inclina lateralmente para o lado da mão.',
            positivo: 'Reproduz a dor do paciente com movimento combinado',
            significado: 'Sugere envolvimento de faceta articular',
            dica: 'Faceta afetada é do lado para o qual o paciente se inclina'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Sacroilíaca (SI)',
        icone: '🦴',
        descricao: 'Testes específicos para articulação sacroilíaca',
        oQueBuscar: [
          'Dor à compressão ou distração de SI',
          'Dor ou clique com movimentos de rotação de pelve',
          'Assimetria de movimento'
        ],
        dica: 'SI é subdiagnosticada em dor lombar. Teste sempre em casos de dor lombar baixa lateral',
        testes: [
          {
            nome: 'Teste FABER (Flexão-Abdução-Rotação Externa)',
            como: 'Paciente em decúbito dorsal. Flexione quadril do lado afetado e coloque tornozelo sobre o joelho oposto (posição "4"). Você coloca uma mão no joelho afetado e outra na EIAS oposta. Abaixe lentamente o joelho em direção à maca.',
            positivo: 'Dor na articulação SI (testa a articulação) ou dor na virilha/quadril (testa flexores)',
            significado: 'Positivo para SI e/ou patologia de quadril',
            dica: 'Dor lateral (SI) vs medial (quadril). Útil para diagnóstico diferencial'
          },
          {
            nome: 'Teste FADIR (Flexão-Adução-Rotação Interna)',
            como: 'Paciente em decúbito dorsal. Flexione quadril e levemente adua-o (cruze a perna). Realize rotação interna suave do quadril.',
            positivo: 'Dor na virilha ou região anterior do quadril',
            significado: 'Testa patologia intra-articular de quadril (impacto femoroacetabular)',
            dica: 'Diferencia quadril de SI'
          },
          {
            nome: 'Teste de compressão SI',
            como: 'Paciente em decúbito lateral sobre o lado doloroso. Você comprime a pelve horizontalmente (ombros em direção a quadris).',
            positivo: 'Provoca dor em SI',
            significado: 'Teste específico para SI (não afeta faceta lombar)',
            dica: 'Muito específico. Paciente deve estar completamente relaxado'
          },
          {
            nome: 'Teste de distração SI',
            como: 'Paciente em decúbito dorsal. Coloque mãos nos joelhos. Puxe os joelhos um do outro (distração de pelve).',
            positivo: 'Alívio da dor (teste positivo de alívio)',
            significado: 'Apoia diagnóstico de SI quando distração alivia a dor',
            dica: 'Contraste com compressão'
          },
          {
            nome: 'Teste de Gaenslen',
            como: 'Paciente deitado próximo à borda da maca. Pendure a perna do lado não doloroso para trás (hiperextensão de quadril). Flexione levemente o joelho do lado doloroso em direção ao tórax.',
            positivo: 'Dor em SI do lado estendido',
            significado: 'Teste tradicional para SI (reproduz estresse de rotação)',
            dica: 'Requer melhor estabilização. Teste alternativo se paciente intolerante a posições'
          },
          {
            nome: 'Trendelenburg (Marcha)',
            como: 'Paciente em pé. Observe de trás enquanto ele fica em pé apenas em uma perna de cada vez.',
            positivo: 'Pelve cai para o lado levantado (indica fraqueza de glúteo médio do lado de apoio)',
            significado: 'Não específico para SI, mas glúteo médio fraco contribui para disfunção SI',
            dica: 'Comum em mulheres com dor SI'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Estabilidade Neural',
        icone: '🧠',
        descricao: 'Testes para avaliar mobilidade e tensão neural',
        oQueBuscar: [
          'Restrição simétrica vs assimétrica',
          'Mudança de sintomas com modificações de posição'
        ],
        dica: 'Importante para diagnóstico diferencial entre radiculopatia e neuropatia periférica',
        testes: [
          {
            nome: 'Teste de elevação do nervo femoral',
            como: 'Paciente em decúbito ventral. Flexione o joelho do paciente, levantando o pé em direção ao glúteo (similar ao teste de Dauer).',
            positivo: 'Dor anterior na coxa (nervo femoral se movimentando)',
            significado: 'Testa tensão do nervo femoral (L2-L3-L4)',
            dica: 'Diferencia de dor de SI ou de faceta'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // COLUNA CERVICAL
  // ============================================================================
  {
    regiaoId: 'cervical',
    posicionamento: 'Paciente sentado com os pés apoiados no chão e ombros relaxados',
    resumo: 'Avaliação da coluna cervical com ênfase em radiculopatia (C5-T1), compressão medular e disfunção articular',
    etapas: [
      {
        titulo: 'Inspeção',
        icone: '👁️',
        descricao: 'Observe cabeça, pescoço e ombros do paciente, por trás, de frente e lateralmente',
        oQueBuscar: [
          'Torcicolo (flexão lateral involuntária)',
          'Postura de cabeça anterior (forward head posture)',
          'Assimetria de ombros (altura diferente)',
          'Atrofia de músculos cervicais ou trapézio',
          'Cicatrizes ou deformidades',
          'Tremor ou movimentos involuntários'
        ],
        dica: 'Postura de cabeça anterior é muito comum em dor cervical crônica'
      },
      {
        titulo: 'Palpação',
        icone: '🖐️',
        descricao: 'Palpe sistematicamente estruturas ósseas e musculares. Paciente relaxado, ombros para baixo.',
        oQueBuscar: [
          'Dor à palpação de processos espinhosos (qual nível: C4 é a mais proeminente)',
          'Dor à palpação de facetas (lateral aos espinhosos)',
          'Dor à palpação de músculos paravertebrais e trapézio',
          'Dor à palpação de esternocleidomastoide (ECM)',
          'Nódulos, contratura muscular, espasmo',
          'Temperatura local'
        ],
        dica: 'C7 é o processo espinhoso mais proeminente (vértebra proeminens). Conte para cima para localizar outros níveis.'
      },
      {
        titulo: 'Amplitude de Movimento (ADM)',
        icone: '↕️',
        descricao: 'Teste movimentos cervicais em 6 planos: flexão, extensão, inclinação lateral e rotação',
        oQueBuscar: [
          'Amplitude reduzida em qualquer movimento',
          'Dor durante movimento ativo',
          'Padrão capsular vs não-capsular',
          'Movimento em bloco (músculos rígidos) vs movimento restringido'
        ],
        dica: 'Teste ativo primeiro, depois passivo se seguro. Em irritabilidade alta, teste com muito cuidado.',
        testes: [
          {
            nome: 'Flexão cervical',
            como: 'Paciente leva mento em direção ao peito. Observe amplitude e onde dói.',
            positivo: 'Incapacidade de tocar peito com mento (normal: 40-45 graus)',
            significado: 'Restrição geral de movimento ou espondilite'
          },
          {
            nome: 'Extensão cervical',
            como: 'Paciente estende cabeça para trás. Observe amplitude.',
            positivo: 'Incapacidade de estender ou dor com extensão',
            significado: 'Frequentemente piora sintomas de radiculopatia'
          },
          {
            nome: 'Inclinação lateral',
            como: 'Paciente inclina cabeça lateral (leva orelha em direção ao ombro). Teste ambos os lados.',
            positivo: 'Restrição bilateral ou unilateral (normal: 40-45 graus)',
            significado: 'Pode comprimir raiz nervosa do lado da inclinação'
          },
          {
            nome: 'Rotação',
            como: 'Paciente gira cabeça para olhar por sobre o ombro. Teste ambos os lados.',
            positivo: 'Restrição de rotação (normal: 70-80 graus)',
            significado: 'Muito frequente em cervicalgia mecânica'
          }
        ]
      },
      {
        titulo: 'Exame Neurológico - Radiculopatia',
        icone: '⚡',
        descricao: 'Teste força, sensibilidade e reflexos para avaliar C5-T1',
        oQueBuscar: [
          'Força diminuída em padrão radicular específico',
          'Perda de sensibilidade em dermátomo',
          'Reflexos diminuídos (bíceps=C5, braquiorradial=C6, tríceps=C7, na verdade C7-C8)'
        ],
        dica: 'Radiculopatia cervical é menos comum que lombar, mas mais incapacitante',
        testes: [
          {
            nome: 'Força - Abdução de ombro (C5)',
            como: 'Paciente levanta o braço lateralmente até 90 graus. Você coloca resistência.',
            positivo: 'Fraqueza em abdução (deltoides)',
            significado: 'Lesão de C5 (nervo axilar). Pode ter atrofia de deltoides visível.',
            dica: 'Teste bilateralmente'
          },
          {
            nome: 'Força - Flexão de cotovelo (C5-C6)',
            como: 'Paciente flexiona o cotovelo contra resistência (bíceps).',
            positivo: 'Fraqueza em flexão de cotovelo',
            significado: 'Lesão de C5 ou C6',
            dica: 'C5 = deltoides; C6 = bíceps'
          },
          {
            nome: 'Força - Extensão de cotovelo (C7-C8)',
            como: 'Paciente estende o cotovelo contra resistência (tríceps).',
            positivo: 'Fraqueza em extensão',
            significado: 'Lesão de C7 (mais comum em radiculopatia cervical)',
            dica: 'Quando positivo, muito específico para C7'
          },
          {
            nome: 'Força - Extensão de punho (C6)',
            como: 'Paciente estende o punho contra resistência.',
            positivo: 'Fraqueza em extensão de punho',
            significado: 'Lesão de C6 (radial)',
            dica: 'Teste especificamente extensores de punho'
          },
          {
            nome: 'Força - Pinça (Polegar e indicador) - C8-T1',
            como: 'Paciente faz pinça com polegar e indicador. Você tenta separar.',
            positivo: 'Incapacidade de manter pinça ou fraqueza',
            significado: 'Lesão de C8 ou T1 (mão intrínseca)',
            dica: 'Mais comum em síndrome de outlet torácico'
          },
          {
            nome: 'Reflexo bíceps (C5-C6)',
            como: 'Paciente sentado ou deitado com braço ligeiramente flexionado. Bata com martelo na fossa antecubital sobre o tendão bíceps.',
            positivo: 'Reflexo diminuído ou abolido unilateralmente',
            significado: 'Lesão de C5 ou C6'
          },
          {
            nome: 'Reflexo braquiorradial (C5-C6)',
            como: 'Paciente com braço em semi-flexão. Bata com martelo no processo estiloide do rádio (punho lateral).',
            positivo: 'Reflexo diminuído ou abolished',
            significado: 'Lesão de C5 ou C6',
            dica: 'Reflex pode ser "invertido" em mielopatia cervical (reflexo bíceps abolido, braquiorradial brisk)'
          },
          {
            nome: 'Reflexo tríceps (C7)',
            como: 'Paciente com braço pendurado ou em semi-flexão. Bata com martelo sobre o tendão do tríceps (acima do olecrano).',
            positivo: 'Reflexo diminuído ou abolished',
            significado: 'Lesão de C7'
          },
          {
            nome: 'Sensibilidade - dermátomos cervicais',
            como: 'Use algodão. C5: ombro lateral. C6: polegar/indicador. C7: dedo médio. C8: dedo anular/mínimo. T1: axila medial.',
            positivo: 'Perda de sensibilidade em distribuição dermatomal',
            significado: 'Lesão de raiz específica',
            dica: 'Compare sempre lado a lado'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Compressão/Tensão Neural',
        icone: '🔬',
        descricao: 'Testes para provocar sintomas de compressão ou tensão de raiz cervical',
        oQueBuscar: [
          'Reprodução de sintomas radiculares (dor irradiada no braço)',
          'Alívio com manobras de descompressão',
          'Mudança de sintomas com posicionamento'
        ],
        dica: 'Sempre compare lado a lado e teste o lado normal primeiro',
        testes: [
          {
            nome: 'Teste de Spurling (Compressão foraminal)',
            como: 'Paciente sentado. Estenda cervical + incline cabeça para o lado afetado + você aplica pressão suave sobre o topo da cabeça.',
            positivo: 'Reproduz dor irradiada no braço (concordante)',
            significado: 'Altamente específico para radiculopatia cervical (compressão de forame intervertebral). Sensibilidade ~95%',
            dica: 'O movimento final deve ser sua pressão na cabeça, não força de extensão do paciente. Pare se paciente tiver vertigem.'
          },
          {
            nome: 'Teste de Distração cervical',
            como: 'Paciente sentado. Você coloca mãos sob mandíbula e suavemente "puxa" a cabeça para cima, descomprimindo a coluna cervical.',
            positivo: 'Alívio de dor irradiada no braço',
            significado: 'Apoia diagnóstico de compressão neural',
            dica: 'Use como teste de alívio. Se distração alivia, sugere compressão.'
          },
          {
            nome: 'Teste de compressão cervical (sem movimento)',
            como: 'Paciente sentado, cabeça neutra. Você coloca mãos sobre a cabeça e aplica pressão axial leve (como se empurrasse o pescoço para baixo).',
            positivo: 'Reproduz dor ou irrradiação no braço',
            significado: 'Compressão de raiz (menos específico que Spurling)',
            dica: 'Menos útil que Spurling'
          },
          {
            nome: 'Teste de Lhermitte',
            como: 'Paciente sentado. Flexione cervical (mento ao peito). Observe se sente sensação de "choque elétrico" descendo a coluna.',
            positivo: 'Sensação elétrica descendo pelas costas',
            significado: 'Sugere mielopatia cervical (compressão medular), não radiculopatia. Menos específico (pode ser em EM, mielopatia, hiperemese).',
            dica: 'Importante sinal de alarme. Investigar mielopatia.'
          },
          {
            nome: 'Teste de Hoffman (reflexo mediano)',
            como: 'Paciente sentado ou deitado. Segure a mão do paciente na sua. Bata no dedo médio (ungueal) com seu dedo indicador, como uma "flick".',
            positivo: 'Reflexo exagerado: os dedos polegar e indicador flexionam involuntariamente',
            significado: 'Indica hiperreflexia, suspeita de lesão de primeiro motoneurônio ou mielopatia',
            dica: 'Pode ser normal em algumas pessoas. Compare bilateralmente. Diferencie de clonus.'
          },
          {
            nome: 'Teste de clonus (tornozelo e patellar)',
            como: 'Tornozelo: paciente sentado ou deitado. Dorsiflexione o tornozelo e sustente. Observe tremor rítmico. Patelar: estenda joelho e bata rapidamente na patela.',
            positivo: 'Tremor rítmico sustentado (>3 batidas)',
            significado: 'Hiperreflexia, lesão de motoneurônio superior',
            dica: 'Clonus sustentado é mais suspeito que 1-2 batidas'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Mielopatia Cervical',
        icone: '⚠️',
        descricao: 'Testes para descartar mielopatia (compressão de medula), uma emergência potencial',
        oQueBuscar: [
          'Lhermitte positivo',
          'Hoffman positivo ou exagerado',
          'Clonus',
          'Hiperreflexia',
          'Sinal de Babinski positivo',
          'Mudança de marcha (espasticidade)',
          'Incontinência urinária ou fecal (sinal de cauda equina ou cord compression severa)'
        ],
        dica: 'Mielopatia cervical é rara mas grave. Se suspeitar, encaminhe para MRI e neurocirurgião',
        testes: [
          {
            nome: 'Sinal de Babinski',
            como: 'Paciente em decúbito dorsal. Passe uma caneta ou sua unha pela sola do pé (lateral, depois diagonal até o hálux).',
            positivo: 'Extensão do hálux + abertura em leque dos dedos',
            significado: 'Lesão de motoneurônio superior (incluindo mielopatia cervical)',
            dica: 'Se positivo em membro superior, investigar urgentemente'
          },
          {
            nome: 'Teste de marcha e coordenação',
            como: 'Observe padrão de marcha. Teste caminhada em linha reta, teste de Romberg (pés juntos, olhos fechados), teste dedo-nariz-dedo.',
            positivo: 'Marcha espástica, Romberg positivo (desequilíbrio), dismetria',
            significado: 'Sugerem mielopatia ou neuropatia',
            dica: 'Importante em qualquer paciente com sintomas severos'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // OMBRO
  // ============================================================================
  {
    regiaoId: 'ombro',
    posicionamento: 'Paciente sentado (para inspeção e testes iniciais) ou em pé com o tórax exposto',
    resumo: 'Avaliação do ombro com ênfase em síndrome do impacto, tendinopatia rotadora, instabilidade',
    etapas: [
      {
        titulo: 'Inspeção',
        icone: '👁️',
        descricao: 'Observe ombros por trás, de frente, e lateralmente. Tórax exposto para visualizar músculos',
        oQueBuscar: [
          'Altura diferente de ombros (um mais alto)',
          'Atrofia de músculos (supraespinhal, infraespinhal, deltoides)',
          'Prominência de clavícula ou acrômio',
          'Cicatrizes ou deformidades',
          'Postura (ombro anterior, asa escápular)'
        ],
        dica: 'Atrofia de supraespinhal sugere síndrome do impacto crônico ou lesão de manguito rotador'
      },
      {
        titulo: 'Palpação',
        icone: '🖐️',
        descricao: 'Palpe sistematicamente estruturas articulares e musculares. Paciente relaxado.',
        oQueBuscar: [
          'Dor à palpação da articulação glenoumeral (anterior)',
          'Dor à palpação do tendão supraespinhal (sob acrômio)',
          'Dor à palpação de crista infraglenoidea (tendão bíceps)',
          'Dor à palpação de musculatura rotadora posterior',
          'Edema ou calor local',
          'Crepitação'
        ],
        dica: 'Palpe supraespinhal em posição neutra de ombro, depois em rotação interna (posição acessível)'
      },
      {
        titulo: 'Amplitude de Movimento',
        icone: '↕️',
        descricao: 'Teste abdução, flexão anteflexão, rotação interna/externa (ativa e passiva)',
        oQueBuscar: [
          'Restrição de movimento em qualquer plano',
          'Dor durante movimento (mecânica)',
          'Padrão capsular (restrição de rotação externa > abdução > rotação interna)',
          'Movimento paradoxal de escápula'
        ],
        dica: 'Padrão capsular sugere adesividade (frozen shoulder). Dor no início do movimento sugere impacto.',
        testes: [
          {
            nome: 'Abdução de ombro',
            como: 'Paciente levanta braço lateralmente até o nível do ombro (90 graus). Observe se consegue atingir ou se há dor em arco específico.',
            positivo: 'Restrição ou dor marcante em arco (60-120 graus = "arco doloroso")',
            significado: 'Arco doloroso típico de impacto subacromial'
          },
          {
            nome: 'Rotação externa (ER) - ombro abduzido 90 graus',
            como: 'Paciente em posição de "touchdown" (ombro 90 abduzido, cotovelo 90 flexionado). Você segura o antebraço. Paciente gira antebraço para trás.',
            positivo: 'Restrição de ER ou dor',
            significado: 'Restrição de ER é típica de frozen shoulder ou tendinite'
          },
          {
            nome: 'Rotação interna (IR)',
            como: 'Mesma posição. Paciente gira antebraço para frente (rotação interna).',
            positivo: 'Restrição de IR',
            significado: 'IR tipicamente menos restrita que ER em capsulite adesiva'
          }
        ]
      },
      {
        titulo: 'Teste de Força - Manguito Rotador',
        icone: '💪',
        descricao: 'Teste força dos músculos do manguito rotador (supraspinhal, infraspinhal, subescapular)',
        oQueBuscar: [
          'Fraqueza de músculo específico',
          'Dor durante contração',
          'Déficit que correlaciona com achados de palpação'
        ],
        dica: 'Fraqueza com dor sugere tendinite. Fraqueza sem dor sugere lesão (rotura)',
        testes: [
          {
            nome: 'Teste de Jobe (Supraspinhal) - "Empty Can"',
            como: 'Paciente coloca braços em frente do corpo com cotovelo estendido, polegar apontando para baixo (pronação = "lata vazia"). Você aplica resistência para baixo (teste de abdução contra resistência).',
            positivo: 'Fraqueza ou dor em supraspinhal',
            significado: 'Específico para patologia de tendão supraspinhal',
            dica: 'Posição de pronação (polegar para baixo) torna o teste mais específico que "full can" (posição neutra)'
          },
          {
            nome: 'Teste de rotação externa (Infraspinhal)',
            como: 'Paciente cotovelo flexionado 90 graus ao lado do corpo. Você estabiliza cotovelo. Paciente rotaciona externamente contra resistência.',
            positivo: 'Fraqueza de rotação externa',
            significado: 'Patologia de infraspinhal (tendão maior externo)',
            dica: 'Teste sempre bilateralmente'
          },
          {
            nome: 'Teste de rotação interna (Subescapular)',
            como: 'Posição similar. Paciente rotaciona internamente contra resistência.',
            positivo: 'Fraqueza de rotação interna',
            significado: 'Patologia de subescapular',
            dica: 'Menos comum de estar envolvido em síndrome de impacto puro'
          },
          {
            nome: 'Teste de Lift-off (Subescapular)',
            como: 'Paciente coloca mão atrás das costas (dorso da mão tocando glúteo). Você tenta empurrar mão para baixo. Paciente resiste (levanta a mão para cima/afasta do corpo).',
            positivo: 'Incapacidade de resistir ou fraqueza',
            significado: 'Patologia de subescapular (tendão menor interno)',
            dica: 'Se paciente não consegue posicionar mão atrás das costas, é um sinal de deficiência importante'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Impacto Subacromial',
        icone: '🔬',
        descricao: 'Testes para diagnóstico de síndrome do impacto (compressão de tendão sob acrômio)',
        oQueBuscar: [
          'Dor em arco doloroso específico (60-120 graus)',
          'Alívio com injeção subacromial de anestésico local',
          'Dor ao testee abdução e rotação interna combinadas'
        ],
        dica: 'Síndrome de impacto é a causa mais comum de dor de ombro em consultório',
        testes: [
          {
            nome: 'Teste de Neer (Impacto)',
            como: 'Paciente sentado. Você estabiliza a escápula por trás. Levanta o braço do paciente em flexão anteflexão passiva (elevação anterior) até acima da cabeça.',
            positivo: 'Dor durante o movimento (impacto)',
            significado: 'Positivo para síndrome de impacto',
            dica: 'A estabilização de escápula é essencial para eliminar compensação'
          },
          {
            nome: 'Teste de Hawkins (Impacto)',
            como: 'Paciente sentado. Levante braço em flexão a 90 graus. Flexione cotovelo. Você rotaciona internamente o ombro (trazendo a mão em direção ao corpo).',
            positivo: 'Dor com rotação interna combinada',
            significado: 'Impacto subacromial (tendão supraespinhal é "impactado")',
            dica: 'Teste complementar ao Neer. Pode ser mais sensível'
          },
          {
            nome: 'Teste de "Painful Arc" (Arco Doloroso)',
            como: 'Paciente levanta braço lateralmente em abdução. Observe onde exatamente dói.',
            positivo: 'Dor entre 60-120 graus de abdução',
            significado: 'Clássico de impacto ou tendinite do supraespinhal',
            dica: 'Dor no início (<60°) sugere outras patologias (artrite, instabilidade)'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Tendinite de Bíceps',
        icone: '🔬',
        descricao: 'Testes para envolvimento de tendão longo do bíceps',
        oQueBuscar: [
          'Dor anterior do ombro',
          'Dor durante flexão de cotovelo ou supinação',
          'Sensibilidade em sulco bicicipital'
        ],
        dica: 'Tendinite de bíceps frequentemente coexiste com síndrome de impacto',
        testes: [
          {
            nome: 'Teste de Speed (Tendinite de Bíceps)',
            como: 'Paciente sentado com cotovelo estendido e antebraço supinado (palma para cima). Você aplica resistência para baixo enquanto paciente tenta flexionar o cotovelo.',
            positivo: 'Dor anterior do ombro',
            significado: 'Tendinite de bíceps (cabeça longa)',
            dica: 'Mais sensível quando braço está elevado (em flexão de ombro)'
          },
          {
            nome: 'Teste de Yergason (Bíceps)',
            como: 'Paciente cotovelo flexionado 90 graus ao lado do corpo, antebraço pronado (palma para baixo). Você aplica resistência enquanto paciente tenta supinar (rodar palma para cima).',
            positivo: 'Dor anterior do ombro ou "click" em sulco bicicipital',
            significado: 'Tendinite ou instabilidade de tendão de bíceps',
            dica: 'A instabilidade do bíceps é menos comum que tendinite simples'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Instabilidade',
        icone: '🔬',
        descricao: 'Testes para avaliar estabilidade da articulação glenoumeral',
        oQueBuscar: [
          'Sensação de luxação ou subluxação',
          'Apreensão durante abdução e rotação externa',
          'Teste positivo de translação'
        ],
        dica: 'Instabilidade é mais comum em atletas e em histórico de luxação prévia',
        testes: [
          {
            nome: 'Teste de Apreensão (Crank)',
            como: 'Paciente em decúbito dorsal (ou sentado). Abduzir ombro 90 graus, cotovelo 90 flexionado. Rotacionar externamente o braço.',
            positivo: 'Sensação de apreensão (medo de que o ombro vai luxar)',
            significado: 'Instabilidade anterior de ombro',
            dica: 'Apreensão (medo) é mais importante que dor. Muito específico.'
          },
          {
            nome: 'Teste de Relocation (Jobe)',
            como: 'Mesma posição anterior. Após teste de apreensão positivo, você aplica uma pressão posterior suave na cabeça do úmero (de trás para frente).',
            positivo: 'Alívio da apreensão com pressão posterior',
            significado: 'Reforça diagnóstico de instabilidade anterior (confirmação do Apreensão)',
            dica: 'Se apreensão melhora com pressão posterior, é praticamente diagnóstico'
          },
          {
            nome: 'Teste de O\'Brien (SLAP)',
            como: 'Paciente sentado. Braço flexionado 90 graus e aduzido 10 graus (thumb down). Você aplica força para baixo enquanto paciente resiste.',
            positivo: 'Dor anterior de ombro ou clique ("pop")',
            significado: 'Lesão SLAP (Superior Labrum Anterior Posterior) - menos comum',
            dica: 'Teste complementar. Menos específico que os anteriores'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // JOELHO
  // ============================================================================
  {
    regiaoId: 'joelho',
    posicionamento: 'Paciente em decúbito dorsal, com joelho ligeiramente flexionado (25-30 graus) sobre um travesseiro',
    resumo: 'Avaliação do joelho com ênfase em patologia ligamentar, meniscal e patelofemoral',
    etapas: [
      {
        titulo: 'Inspeção',
        icone: '👁️',
        descricao: 'Observe joelhos bilateral, procurando deformidades, edema e assimetrias',
        oQueBuscar: [
          'Edema (intra-articular ou periarticular)',
          'Vermelhidão (artrite, bursíte)',
          'Cicatrizes (história de cirurgia)',
          'Atrofia de quadríceps (um lado menor)',
          'Deformidade em varo/valgo',
          'Posição de patela (normal vs alta/baixa)',
          'Deformidade em "genu recurvatum" (hiperextensão)'
        ],
        dica: 'Edema intra-articular é melhor visualizado sob as cristas do patela lateral'
      },
      {
        titulo: 'Palpação',
        icone: '🖐️',
        descricao: 'Palpe sistematicamente estruturas articulares, ligamentares e meniscais',
        oQueBuscar: [
          'Dor à palpação de articulação tibiofemoral medial vs lateral',
          'Dor à palpação de articulação patelofemoral',
          'Dor à palpação de linha de articulação (meniscos)',
          'Dor à palpação de ligamentos colaterais',
          'Calor ou edema intra-articular',
          'Crepitação patelofemoral'
        ],
        dica: 'Use uma mão para estabilizar, outra para palpar. Palpe em flexão e extensão para acessar diferentes estruturas'
      },
      {
        titulo: 'Amplitude de Movimento',
        icone: '↕️',
        descricao: 'Teste extensão (0 graus) e flexão (até 135 graus normalmente)',
        oQueBuscar: [
          'Extensão completa (0 graus) vs déficit (não consegue estender)',
          'Flexão completa vs restrição',
          'Dor ao final da amplitude (mecânica vs inflamatória)',
          'Bloqueio (movimento travado, vai e volta)'
        ],
        dica: 'Déficit de extensão após trauma sugere lesão meniscal ou pequeno corpo solto'
      },
      {
        titulo: 'Teste de Estabilidade Ligamentar',
        icone: '🔗',
        descricao: 'Teste os ligamentos ligamentos (ACL, PCL, LCM, LCL) em busca de frouxidão',
        oQueBuscar: [
          'Deslocamento anterior (ACL)',
          'Deslocamento posterior (PCL)',
          'Frouxidão em varo/valgo (colaterais)'
        ],
        dica: 'Sempre compare bilateralmente. Paciente deve estar completamente relaxado.',
        testes: [
          {
            nome: 'Teste de Lachman (ACL)',
            como: 'Paciente em decúbito dorsal, joelho flexionado 20-30 graus. Você estabiliza fêmur com uma mão, puxa tíbia para frente com a outra.',
            positivo: 'Deslocamento anterior excessivo da tíbia ou perda de "end feel" firme',
            significado: 'Lesão de ACL. Teste MAIS sensível que gaveta anterior (especialmente em flexão 20-30 graus)',
            dica: 'Este é o teste MAIS importante para ACL. Paciente deve estar totalmente relaxado.'
          },
          {
            nome: 'Teste de Gaveta Anterior',
            como: 'Paciente em decúbito dorsal, joelho flexionado 90 graus, quadril 45 flexionado. Você senta no pé do paciente (para estabilizar) e puxa a tíbia para frente com ambas as mãos.',
            positivo: 'Movimento anterior excessivo de tíbia',
            significado: 'Lesão de ACL (menos sensível que Lachman)',
            dica: 'Menos sensível que Lachman porque o ângulo (90 graus) não é ótimo. Útil como teste complementar.'
          },
          {
            nome: 'Teste de Gaveta Posterior (PCL)',
            como: 'Mesma posição que Gaveta Anterior. Você EMPURRA a tíbia para trás (em vez de puxar para frente).',
            positivo: 'Deslocamento posterior excessivo de tíbia',
            significado: 'Lesão de PCL',
            dica: 'Menos comum que ACL. Observe baseline de posição da tíbia (pode ter deslocamento posterior em repouso).'
          },
          {
            nome: 'Teste Varo (LCL)',
            como: 'Paciente em decúbito dorsal, joelho estendido (0 graus) ou ligeiramente flexionado. Você coloca uma mão no lado lateral do joelho (lateral de fêmur) e outra no medial (medial de tíbia). Aplica força em varo (abre o joelho lateralmente).',
            positivo: 'Abertura excessiva em varo',
            significado: 'Lesão de LCL (ligamento colateral lateral)',
            dica: 'Teste em extensão completa (0) para testar LCL. Em flexão de 20-30 graus, testa cápsula posterolateral também.'
          },
          {
            nome: 'Teste Valgo (LCM)',
            como: 'Paciente em decúbito dorsal, joelho estendido (0 graus). Você coloca uma mão no lado medial e outra no lateral. Aplica força em valgo (aproxima os joelhos).',
            positivo: 'Abertura excessiva em valgo',
            significado: 'Lesão de LCM (ligamento colateral medial) ou cápsula medial',
            dica: 'LCM é frequentemente envolvido em lesão combinada (ACL + LCM + meniscal)'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Lesão Meniscal',
        icone: '🔬',
        descricao: 'Testes para avaliar lesão de menisco (medial ou lateral)',
        oQueBuscar: [
          'Dor à palpação de linha de articulação',
          'Bloqueio ou limitação de extensão',
          'Clique ou "pop" durante movimento',
          'Reprodução de sintomas em testes específicos'
        ],
        dica: 'Lesão meniscal é muito comum em joelho. RM é padrão-ouro para diagnóstico.',
        testes: [
          {
            nome: 'Teste de McMurray',
            como: 'Paciente em decúbito dorsal. Flexione completamente o joelho do paciente (trazer calcanhar em direção ao glúteo). Externamente rotacione a tíbia (vire pé para fora). Estenda o joelho lentamente observando dor ou clique.',
            positivo: 'Dor ou clique durante extensão (específico para menisco lateral)',
            significado: 'Lesão de menisco lateral',
            dica: 'Para menisco medial: rotação interna (vire pé para dentro) ao estender'
          },
          {
            nome: 'Teste de Apley (Compressão)',
            como: 'Paciente em decúbito pronado, joelho flexionado 90 graus. Você comprime o joelho (aplica peso sobre o pé) enquanto rotaciona a tíbia internamente e externamente.',
            positivo: 'Dor durante rotação com compressão',
            significado: 'Lesão de menisco',
            dica: 'Teste alternativo a McMurray. Menos específico.'
          },
          {
            nome: 'Teste de Ege (Meniscal Discoid)',
            como: 'Teste de rotação em extensão (sem compressão, diferente de Apley). Pode provocar clique característico.',
            positivo: 'Clique ("pop") durante rotação em extensão',
            significado: 'Menisco discoide (variação anatômica rara com predisposição a lesão)',
            dica: 'Menos importante que os testes anteriores'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Disfunção Patelofemoral',
        icone: '🔬',
        descricao: 'Testes para avaliar alinhamento patelar e síndrome da dor patelofemoral',
        oQueBuscar: [
          'Dor anterior de joelho',
          'Dor com quadríceps contraído',
          'Deslocamento lateral de patela',
          'Limitação de movimento patelar'
        ],
        dica: 'Síndrome de dor patelofemoral é muito comum em mulheres jovens e atletas',
        testes: [
          {
            nome: 'Teste de Clarke (Compressão Patelar)',
            como: 'Paciente em decúbito dorsal, joelho estendido. Coloque o polegar sob o polo proximal da patela. Paciente contrai quadríceps (tensa a coxa). Você comprime patela suavemente contra fêmur.',
            positivo: 'Dor sob compressão patelar',
            significado: 'Síndrome de dor patelofemoral ou condromalacia patelar',
            dica: 'Dor é comum em carga de articulação patelofemoral'
          },
          {
            nome: 'Teste de Apreensão Patelar',
            como: 'Paciente em decúbito dorsal, joelho relaxado em flexão de 20-30 graus. Você coloca os dedos em ambos os lados da patela (medial e lateral). Tenta deslocar patela lateralmente.',
            positivo: 'Apreensão (medo) ou instabilidade patelar',
            significado: 'Instabilidade patelar ou história de luxação patelar',
            dica: 'Bilateral para comparação'
          },
          {
            nome: 'Teste de Piparting',
            como: 'Massageie suavemente a patela em todas as direções (proximal, distal, medial, lateral) enquanto joelho está estendido.',
            positivo: 'Crepitação (sensação de "areia") ou dor',
            significado: 'Cartilagem danificada patelofemoral',
            dica: 'Crepitação pode ser presente sem dor (não necessariamente patológico)'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // QUADRIL E SI
  // ============================================================================
  {
    regiaoId: 'quadril-si',
    posicionamento: 'Paciente em pé (inspeção inicial), depois em decúbito dorsal (testes)',
    resumo: 'Avaliação do quadril e SI com ênfase em osteoartrite, bursíte, tensão muscular e disfunção SI',
    etapas: [
      {
        titulo: 'Inspeção - Marcha e Postura',
        icone: '👁️',
        descricao: 'Observe paciente em pé e durante marcha',
        oQueBuscar: [
          'Claudicação ou marcha antálgica',
          'Sinal de Trendelenburg positivo (pelve cai para o lado levantado)',
          'Postura em extensão unilateral de quadril (inclinação anterior)',
          'Assimetria de altura de EIAS'
        ],
        dica: 'Trendelenburg positivo sugere fraqueza de glúteo médio do lado de apoio'
      },
      {
        titulo: 'Palpação',
        icone: '🖐️',
        descricao: 'Palpe bursas e estruturas musculares. Paciente em decúbito supino ou lateral.',
        oQueBuscar: [
          'Dor à palpação de eminência isquiática (bursa isquiática)',
          'Dor à palpação de grande trocânter (bursa trocantérica)',
          'Dor à palpação de musculatura do quadril (flexores, abdutores, adutores, rotadores)',
          'Dor à palpação de EIAS, crista ilíaca, EIPS'
        ],
        dica: 'Grande trocânter é palpável lateralmente na altura do joelho quando paciente está em pé com quadril aduzido'
      },
      {
        titulo: 'Amplitude de Movimento - Quadril',
        icone: '↕️',
        descricao: 'Teste flexão, extensão, abdução, adução, rotação interna/externa',
        oQueBuscar: [
          'Restrição em qualquer movimento',
          'Padrão capsular (flexão e rotação interna restritas, abdução menos)',
          'Dor mecânica vs inflamatória',
          'Comparação bilateral'
        ],
        dica: 'Padrão capsular sugere artrite. Restrição de rotação interna é muito específica para artrite de quadril.',
        testes: [
          {
            nome: 'Flexão de quadril',
            como: 'Paciente em decúbito dorsal. Levante a coxa paciente em direção ao tórax.',
            positivo: 'Amplitude reduzida ou dor',
            significado: 'Patologia de quadril ou flexores restritivos'
          },
          {
            nome: 'Rotação interna de quadril',
            como: 'Paciente em decúbito dorsal, quadril e joelho flexionados 90 graus. Rotacione a tíbia externamente (trazendo o joelho em direção à maca - rotação interna de quadril).',
            positivo: 'Amplitude reduzida (<40 graus = anormal)',
            significado: 'Muito específico para artrite de quadril',
            dica: 'Teste bilateral para comparação. Limitação de RI é um dos achados mais específicos de coxartrose.'
          },
          {
            nome: 'Rotação externa de quadril',
            como: 'Mesma posição. Rotacione a tíbia internamente (levando o joelho para longe da maca - rotação externa de quadril).',
            positivo: 'Amplitude reduzida',
            significado: 'Patologia de quadril'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Quadril',
        icone: '🔬',
        descricao: 'Testes para provocar sintomas de quadril',
        oQueBuscar: [
          'Dor na virilha vs dor lateral (diferencia quadril de SI)',
          'Reprodução de dor com testes específicos',
          'Dor anterior vs posterior'
        ],
        dica: 'Diagnóstico diferencial entre dor de quadril, SI, e lombralgia é essencial',
        testes: [
          {
            nome: 'Teste de Thomas (Flexores de quadril encurtados)',
            como: 'Paciente em decúbito dorsal na borda da maca. Levante a perna não afetada em direção ao tórax (flexão de quadril). Observe se o outro quadril se estende ou se o pé sai da maca.',
            positivo: 'O quadril afetado se estende ou o pé sai da maca (não consegue manter contato)',
            significado: 'Flexores de quadril (psoas, reto femoral) contraídos ou encurtados',
            dica: 'Muito comum em sedentários ou em dor crônica de quadril'
          },
          {
            nome: 'Teste FADDIR (Flexão-Adução-Rotação Interna)',
            como: 'Paciente em decúbito dorsal. Flexione o quadril (~80-90 graus), adua-o através da linha média e rotacione internamente.',
            positivo: 'Dor na virilha anterior do quadril',
            significado: 'Impacto femoroacetabular (FAI) ou patologia intra-articular',
            dica: 'Dor anterior (virilha) é típico de quadril. Lateral sugere SI ou trocânter.'
          },
          {
            nome: 'Teste de Ober (Tensor da fáscia lata / Band Iliotibial)',
            como: 'Paciente em decúbito lateral sobre o lado não afetado. Levante a perna superior em abdução (levante lateral) com joelho estendido. Permita que ela desça.',
            positivo: 'A perna não desce completamente (fica elevada = tensor/IT apertado)',
            significado: 'Encurtamento de tensor da fáscia lata (TFL) ou IT band',
            dica: 'Pode contribuir para dor lateral de quadril e joelho'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - SI',
        icone: '🔬',
        descricao: 'Já detalhados na seção de Coluna Lombar. Use FABER, Gaenslen, compressão/distração.',
        oQueBuscar: [
          'Dor lateral (SI) vs anterior (quadril)',
          'Reprodução de dor com compressão/distração'
        ],
        dica: 'Use testes de SI para descartar envolvimento de SI em dor de quadril'
      }
    ]
  },

  // ============================================================================
  // CEFALEIA
  // ============================================================================
  {
    regiaoId: 'cefaleia',
    posicionamento: 'Paciente sentado (para inspeção e palpação), depois em decúbito (se necessário)',
    resumo: 'Avaliação de cefaleia com ênfase em cefaleias tensionais, migrâneas cervicogênicas e red flags',
    etapas: [
      {
        titulo: 'Inspeção',
        icone: '👁️',
        descricao: 'Observe cabeça, pescoço e expressão facial do paciente',
        oQueBuscar: [
          'Assimetria facial',
          'Edema facial',
          'Ptose (queda de pálpebra) ou midríase (pupila dilatada) - sugestivo de cluster ou Horner',
          'Postura cervical (forward head)',
          'Cicatrizes'
        ],
        dica: 'Ptose + miose + anhidrose = síndrome de Horner (raro mas importante)'
      },
      {
        titulo: 'Palpação - Estruturas Cervicais',
        icone: '🖐️',
        descricao: 'Palpe estruturas que podem referir dor para cabeça',
        oQueBuscar: [
          'Dor à palpação de processos espinhosos cervicais (especialmente C2)',
          'Dor à palpação de articulações facetárias cervicais',
          'Dor à palpação de trapézio superior',
          'Dor à palpação de esternocleidomastoide (ECM)',
          'Dor à palpação de músculos suboccipitais',
          'Dor à palpação de atlas (C1, sob o ângulo da mandíbula)'
        ],
        dica: 'Cefaleia cervicogênica frequentemente tem história de trauma cervical ou stresse prolongado em pescoço'
      },
      {
        titulo: 'Palpação - Estruturas Craniofaciais',
        icone: '🖐️',
        descricao: 'Palpe estruturas cefálicas que podem ser site de dor',
        oQueBuscar: [
          'Dor à palpação de articulação temporomandibular (ATM) - frente do tragus',
          'Dor à palpação de músculos masseteres',
          'Dor à palpação de artérias temporais (elevadas?)',
          'Dor à palpação de músculos frontais e temporais',
          'Dor à palpação de região occipital',
          'Dor à palpação de músculos suboccipitais (origem de muitas cefaleias)',
          'Dor à palpação de músculos cervicais altos'
        ],
        dica: 'Cefaleia tensional tem sítio de dor difuso (músculos frontais, temporais, occipitais). Migrânea é usualmente focal.'
      },
      {
        titulo: 'Avaliação do Trigêmeo',
        icone: '⚡',
        descricao: 'Teste sensibilidade e reflexos do nervo trigêmeo (CN V)',
        oQueBuscar: [
          'Perda de sensibilidade em distribuição de V1 (oftálmica), V2 (maxilar), V3 (mandibular)',
          'Reflexo corneal (V1 → piscar)',
          'Reflexo mandibular (V3 → fechamento de mandíbula)'
        ],
        dica: 'Anormalidades de trigêmeo sugerem patologia de SNC (tumor, MS, stroke). Refira para neurologia se anormal.',
        testes: [
          {
            nome: 'Sensibilidade do trigêmeo',
            como: 'Use algodão leve. Teste três divisões do trigêmeo: V1 (testa), V2 (bochecha), V3 (mandíbula).',
            positivo: 'Perda de sensibilidade unilateral',
            significado: 'Possível lesão de tronco cerebral ou gânglio trigeminal. RED FLAG - refira.',
            dica: 'Sensibilidade simétrica é normal'
          },
          {
            nome: 'Reflexo corneal',
            como: 'Toque suavemente a córnea com algodão (não a esclera). Observe piscar bilateral.',
            positivo: 'Ausência de piscar no lado testado',
            significado: 'Lesão de V1 (nervo trigêmeo) ou VII (nervo facial). RED FLAG.'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Cefaleia Cervicogênica',
        icone: '🔬',
        descricao: 'Testes para diagnóstico de cefaleia originária na coluna cervical',
        oQueBuscar: [
          'História de trauma cervical ou stresse de pescoço',
          'Dor que começa na nuca e irradia para frente',
          'Dor unilateral',
          'Restrição de movimento cervical'
        ],
        dica: 'Cefaleia cervicogênica é infradiagnosticada. Sempre considerar em cefaleia crônica com cervicalgia.',
        testes: [
          {
            nome: 'Teste de Distração Cervical (Reverso)',
            como: 'Semelhante ao testado em coluna cervical. Você puxa a cabeça para cima (descomprime).',
            positivo: 'Alívio de dor de cabeça com distração',
            significado: 'Apoia diagnóstico de cefaleia cervicogênica',
            dica: 'Se distração alivia cefaleia, é diagnóstico'
          },
          {
            nome: 'Teste de Compressão Cervical',
            como: 'Você aplica pressão leve sobre a cabeça (como em teste de coluna cervical, mas observando cefaleia).',
            positivo: 'Reprodução ou piora de dor de cabeça',
            significado: 'Cefaleia cervicogênica',
            dica: 'Menos específico que alívio com distração'
          },
          {
            nome: 'Teste de movimento cervical associado com reprodução de cefaleia',
            como: 'Execute movimentos cervicais (extensão, rotação, inclinação) e observe se reproduzem cefaleia.',
            positivo: 'Movimento específico reproduz dor de cabeça',
            significado: 'Cefaleia cervicogênica',
            dica: 'Paciente frequentemente consegue identificar o movimento que desencadeia'
          }
        ]
      },
      {
        titulo: 'Sinais de Alarme (RED FLAGS)',
        icone: '🚩',
        descricao: 'Procure sinais de condições sérias que requerem investigação urgente',
        oQueBuscar: [
          'Cefaleia súbita de início ("thunderclap") - risco de hemorragia subaracnoide',
          'Cefaleia progressivamente piorando - risco de tumor',
          'Cefaleia nova em paciente > 50 anos - risco de arterite temporal',
          'Febre + cefaleia + rigidez de nuca - meningite',
          'Visão dupla, ptose, midríase - neuropatias cranianas',
          'Fraqueza unilateral ou parestesia - stroke',
          'Confusão ou alteração cognitiva',
          'Perda de consciência',
          'Convulsão',
          'Vômitos persistentes sem náusea'
        ],
        dica: 'Se qualquer RED FLAG presente, encaminhe para pronto-socorro ou neurologia urgentemente'
      }
    ]
  },

  // ============================================================================
  // COLUNA TORÁCICA
  // ============================================================================
  {
    regiaoId: 'toracica',
    posicionamento: 'Paciente em pé (inspeção), depois sentado ou em decúbito para palpação',
    resumo: 'Avaliação da coluna torácica com ênfase em dor musculoesquelética e exclusão de patologia visceral',
    etapas: [
      {
        titulo: 'Inspeção e Avaliação de RED FLAGS',
        icone: '👁️',
        descricao: 'A dor torácica pode ser cardíaca ou pulmonar - sempre descartar primeiro',
        oQueBuscar: [
          'Sinais vitais (FC, PA, SpO2, frequência respiratória)',
          'Cianose',
          'Dificuldade respiratória',
          'Ausência de movimento de um hemitórax (possível pneumotórax)',
          'Assimetria de mamas ou axila',
          'Cicatrizes (história de cirurgia cardíaca ou pulmonar)'
        ],
        dica: 'Se há qualquer suspeita de causa cardíaca ou pulmonar, refira para cardiologista ou pneumologista ANTES de exame musculoesquelético completo',
        testes: [
          {
            nome: 'Histórico de dor - diferenciação cardíaca vs musculoesquelética',
            como: 'Explore: Dor com movimento ou respiração? (musculoesquelética). Dor irradiada para braço esquerdo? (cardíaca). Dor com palpação? (musculoesquelética). Sob estresse ou esforço? (cardíaca).',
            positivo: 'Se cardíaca: dor opressiva, irradiada, com esforço/estresse. Se musculoesquelética: com movimento/respiração, palpável.',
            significado: 'Diferenciação crítica',
            dica: 'Quando em dúvida, refira para cardiologista'
          }
        ]
      },
      {
        titulo: 'Palpação - Estruturas Ósseas e Musculares',
        icone: '🖐️',
        descricao: 'Palpe sistematicamente coluna torácica e musculatura',
        oQueBuscar: [
          'Dor à palpação de processos espinhosos (qual nível)',
          'Dor à palpação de costelas',
          'Dor à palpação de articulações costovertebrais',
          'Dor à palpação de músculos paravertebrais e romboides',
          'Dor à palpação de grande peitoral',
          'Edema ou calor local'
        ],
        dica: 'Dor à palpação de costelas sugere costochondrite ou fratura'
      },
      {
        titulo: 'Movimento e Respiração',
        icone: '🌬️',
        descricao: 'Observe movimento de tórax durante respiração e movimento',
        oQueBuscar: [
          'Movimento simétrico de hemitóraces (excursão simétrica)',
          'Dor com inspiração profunda (sugestivo de pleura ou fratura)',
          'Restrição de movimento da coluna torácica',
          'Padrão respiratório (tóraco-abdominal vs apenas abdominal)'
        ],
        dica: 'Pacientes com dor torácica frequentemente desenvolvem padrão respiratório superficial (evita dor com inspiração profunda)'
      },
      {
        titulo: 'Testes Especiais - Coluna Torácica',
        icone: '🔬',
        descricao: 'Testes para patologia musculoesquelética torácica',
        oQueBuscar: [
          'Reprodução de dor com compressão costal',
          'Reprodução de dor com movimento de coluna torácica',
          'Alívio com estabilização'
        ],
        dica: 'Síndrome costocondral é muito comum',
        testes: [
          {
            nome: 'Teste de Tietze (Costochondrite)',
            como: 'Palpe as articulações costocondral (onde a costela encontra a cartilagem costal) e costocondral (onde cartilagem encontra esterno). Pesquise dor.',
            positivo: 'Dor reproduzida à palpação da articulação costocondral',
            significado: 'Costochondrite (inflamação da cartilagem costal)',
            dica: 'Muito comum. Prognóstico bom, resolve em semanas a meses.'
          },
          {
            nome: 'Teste de Rotação Torácica',
            como: 'Paciente sentado, braços cruzados no tórax. Rotacione tronco lateralmente.',
            positivo: 'Dor com rotação',
            significado: 'Patologia de coluna torácica ou costela',
            dica: 'Teste ativo para avaliar tolerância'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MEMBRO SUPERIOR (Cotovelo, Punho)
  // ============================================================================
  {
    regiaoId: 'membro-superior',
    posicionamento: 'Paciente sentado (para inspeção e testes), depois em decúbito se necessário',
    resumo: 'Avaliação de cotovelo e punho com ênfase em epicondilites, síndrome do túnel do carpo e tendinites',
    etapas: [
      {
        titulo: 'Inspeção - Cotovelo',
        icone: '👁️',
        descricao: 'Observe cotovelos bilateralmente em extensão e flexão',
        oQueBuscar: [
          'Edema (olecrano ou anterolateral)',
          'Deformidade em valgo/varo',
          'Atrofia de bíceps ou tríceps',
          'Cicatrizes (história de cirurgia ou trauma)',
          'Extensão completa (0 graus) vs deficitmento de extensão'
        ],
        dica: 'Extensão completa é importante para função normal'
      },
      {
        titulo: 'Palpação - Cotovelo',
        icone: '🖐️',
        descricao: 'Palpe estruturas ósseas, ligamentares e tendíneas',
        oQueBuscar: [
          'Dor à palpação de epicôndilo lateral (extensores de punho)',
          'Dor à palpação de epicôndilo medial (flexores de punho)',
          'Dor à palpação de olecrano',
          'Dor à palpação de cabeça de rádio',
          'Edema ou calor local',
          'Crepitação'
        ],
        dica: 'Epicondilites são diagnóstico clínico - baseado em palpação e testes de movimento'
      },
      {
        titulo: 'Amplitude de Movimento - Cotovelo e Punho',
        icone: '↕️',
        descricao: 'Teste flexão, extensão, pronação, supinação',
        oQueBuscar: [
          'Restrição de movimento',
          'Onde exatamente aparece dor (início, meio ou fim da amplitude)'
        ],
        dica: 'Pronação/supinação são muito importantes para função de mão'
      },
      {
        titulo: 'Testes Especiais - Epicondilites',
        icone: '🔬',
        descricao: 'Testes para epicondilite lateral (tennis elbow) e medial (golfer\'s elbow)',
        oQueBuscar: [
          'Dor à palpação de epicôndilo específico',
          'Reprodução de dor com contração contra resistência',
          'Reprodução de dor com alongamento'
        ],
        dica: 'Epicondilite lateral é 10x mais comum que medial. Resolução é lenta (semanas a meses).',
        testes: [
          {
            nome: 'Teste de resistência ao extensores de punho (Epicondilite Lateral)',
            como: 'Paciente cotovelo estendido, punho estendido (dorso da mão para cima). Você aplica resistência para baixo enquanto paciente tenta manter extensão de punho.',
            positivo: 'Dor no epicôndilo lateral',
            significado: 'Epicondilite lateral (tennis elbow) - sobrecarga de extensores',
            dica: 'Contração contra resistência é teste padrão-ouro'
          },
          {
            nome: 'Teste de alongamento dos extensores (Epicondilite Lateral)',
            como: 'Cotovelo do paciente estendido, punho flexionado para cima (palma para você), pronado. Você alonga ainda mais o punho.',
            positivo: 'Dor no epicôndilo lateral com alongamento',
            significado: 'Reforça diagnóstico de epicondilite lateral',
            dica: 'Pacientes frequentemente relatam piora com escrita ou segurar coisas'
          },
          {
            nome: 'Teste de resistência aos flexores de punho (Epicondilite Medial)',
            como: 'Paciente cotovelo estendido, punho flexionado. Você aplica resistência enquanto paciente tenta flexionar punho.',
            positivo: 'Dor no epicôndilo medial',
            significado: 'Epicondilite medial (golfer\'s elbow)',
            dica: 'Menos comum que lateral'
          }
        ]
      },
      {
        titulo: 'Testes Especiais - Síndrome do Túnel do Carpo',
        icone: '🔬',
        descricao: 'Testes para neuropatia do nervo mediano',
        oQueBuscar: [
          'Parestesias em polegar, índice, dedo médio',
          'Atrofia de músculos tenares (base do polegar)',
          'Fraqueza de oposição de polegar'
        ],
        dica: 'STC é muito comum, especialmente em mulheres e digitadores. Noturno (acordar com parestesias) é clássico.',
        testes: [
          {
            nome: 'Teste de Phalen (Flexão de Punho)',
            como: 'Paciente coloca punhos em máxima flexão (como se rezasse para baixo). Mantenha por 60 segundos.',
            positivo: 'Reprodução de parestesias em distribuição do mediano (polegar, índice, dedo médio)',
            significado: 'Sintomático de STC. Sensibilidade ~75%',
            dica: 'Menos invasivo que Tinel'
          },
          {
            nome: 'Sinal de Tinel',
            como: 'Bata levemente com seu dedo ou martelo sobre o nervo mediano no punho (entre tendões de palmaris longus e flexor carpi radialis).',
            positivo: 'Sensação de "choque elétrico" ou parestesias irradiadas para polegar/dedos',
            significado: 'Neuropatia compressiva de mediano. Sensibilidade ~60%',
            dica: 'Menos sensível que Phalen, mas muito conhecido'
          },
          {
            nome: 'Teste de Compressão de Punho',
            como: 'Você comprime suavemente o punho sobre a região do túnel do carpo (área central do punho, sobre nervo mediano).',
            positivo: 'Reprodução de parestesias',
            significado: 'STC'
          },
          {
            nome: 'Teste de força de oposição do polegar (Abdutor Curto do Polegar)',
            como: 'Paciente opõe polegar contra seu indicador. Você tenta puxar o polegar afastando-o do indicador.',
            positivo: 'Fraqueza ou incapacidade',
            significado: 'Denervação de abdutor curto (inervado por mediano). Sinal avançado de STC',
            dica: 'Se presente, STC é severa. Encaminhe para cirurgião.'
          }
        ]
      },
      {
        titulo: 'Inspeção e Testes - Punho',
        icone: '👁️',
        descricao: 'Observe estruturas do punho',
        oQueBuscar: [
          'Edema (dorso ou volar)',
          'Deformidade em "dorso de garfo" (Colles fracturado)',
          'Cicatrizes',
          'Atrofia muscular tenar ou hipotênar'
        ],
        testes: [
          {
            nome: 'Amplitude de movimento de punho',
            como: 'Teste extensão, flexão, desvio radial e ulnar',
            positivo: 'Restrição em qualquer movimento',
            significado: 'Patologia de punho ou artrite'
          },
          {
            nome: 'Teste de Finkelstein (Tenossinovite de De Quervain)',
            como: 'Paciente faz punho fechado com polegar dentro dos dedos. Você desvia o punho para o lado ulnar (afasta para o lado do dedo mínimo).',
            positivo: 'Dor no polegar/punho radial',
            significado: 'Tendinite dos tendões de abdutor longo (APL) e extensor curto (EPB) do polegar',
            dica: 'Comum em mães novas e pessoas com sobrecarga radial'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MEMBRO INFERIOR (Tornozelo)
  // ============================================================================
  {
    regiaoId: 'membro-inferior',
    posicionamento: 'Paciente sentado (para inspeção inicial), depois em decúbito dorsal',
    resumo: 'Avaliação do tornozelo com ênfase em entorse, sindesmose e instabilidade articular',
    etapas: [
      {
        titulo: 'Inspeção',
        icone: '👁️',
        descricao: 'Observe tornozelos bilateralmente procurando edema e deformidade',
        oQueBuscar: [
          'Edema (lateral = ligamento lateral; medial = ligamento medial; anteromedial = sindesmose)',
          'Equimose (roxo)',
          'Deformidade (inversão em entorse, varo/valgo)',
          'Assimetria de altura de maleolos',
          'Cicatrizes de cirurgia prévia',
          'Atrofia de panturrilha'
        ],
        dica: 'Edema lateral é muito mais comum que medial (entorse lateral é a lesão de tornozelo mais comum)'
      },
      {
        titulo: 'Palpação',
        icone: '🖐️',
        descricao: 'Palpe estruturas ósseas, ligamentares e tendíneas do tornozelo',
        oQueBuscar: [
          'Dor à palpação de maléolo lateral',
          'Dor à palpação de maléolo medial',
          'Dor à palpação de talo anterior (syndesmose)',
          'Dor à palpação de ligamento talofibular anterior (LTFA)',
          'Dor à palpação de ligamento calcaneofibular (LCF)',
          'Dor à palpação de ligamento deltoides (medial)',
          'Dor à palpação de tendão de Aquiles (inserção)',
          'Edema ou calor local'
        ],
        dica: 'Localize exatamente qual ligamento dói - ajuda no diagnóstico específico e prognóstico'
      },
      {
        titulo: 'Amplitude de Movimento',
        icone: '↕️',
        descricao: 'Teste dorsiflexão, flexão plantar, inversão, eversão',
        oQueBuscar: [
          'Amplitude reduzida em qualquer movimento',
          'Dor durante movimento ativo ou passivo',
          'Comparação bilateral'
        ],
        dica: 'Dorsiflexão é frequentemente limitada após entorse'
      },
      {
        titulo: 'Testes Especiais - Entorse Lateral',
        icone: '🔬',
        descricao: 'Testes para avaliação de entorse lateral (lesão de ligamentos laterais)',
        oQueBuscar: [
          'Instabilidade lateral',
          'Teste de gaveta anterior positivo',
          'Teste de inversão positivo'
        ],
        dica: 'Entorse lateral representa ~85% das entorses de tornozelo. Prognóstico é geralmente bom.',
        testes: [
          {
            nome: 'Teste de Gaveta Anterior (Anterior Drawer)',
            como: 'Paciente em decúbito dorsal, joelho levemente flexionado. Estabilize a tíbia com uma mão, puxe o talo/calcâneo para frente com a outra (com tornozelo levemente flexionado).',
            positivo: 'Deslocamento anterior excessivo do talo',
            significado: 'Lesão de ligamento talofibular anterior (LTFA) - ligamento mais frequentemente lesado em entorse',
            dica: 'Teste de gaveta anterior é essencial. Se muito positivo, pode indicar necessidade de cirurgia.'
          },
          {
            nome: 'Teste de Inversão (Tilt Test)',
            como: 'Paciente em decúbito dorsal. Estabilize a tíbia. Inverta o tornozelo (vire para dentro).',
            positivo: 'Inversão excessiva ou dor à palpação de ligamentos laterais',
            significado: 'Lesão de ligamentos laterais (LTFA + LCF)',
            dica: 'Teste de inversão pode ser positivo mesmo com gaveta anterior negativa'
          },
          {
            nome: 'Teste de Sindesmose',
            como: 'Estabilize tíbia proximal. Rotacione o pé externamente (eversão + rotação externa).',
            positivo: 'Dor ou "clique" no espaço sindesmático (anterior ao espaço talocrural)',
            significado: 'Lesão de sindesmose (ligamentos entre tíbia-fíbula). Mais grave que entorse lateral pura',
            dica: 'Sindesmose tem prognóstico pior. Refira para ortopedia se positivo.'
          }
        ]
      },
      {
        titulo: 'Teste Especial - Aquileu',
        icone: '🔬',
        descricao: 'Teste para avaliação de tendinopat de Aquiles',
        oQueBuscar: [
          'Dor à palpação de tendão',
          'Fraqueza de flexão plantar',
          'Sensação de "estalido" ou rotura'
        ],
        dica: 'Rotura de Aquiles é emergência - referir para cirurgião',
        testes: [
          {
            nome: 'Teste de Thompson (Rotura de Aquiles)',
            como: 'Paciente em decúbito pronado, joelho flexionado 90 graus. Aperte a panturrilha do paciente (comprima o músculo gastrocnêmio-sóleo).',
            positivo: 'Ausência de movimento de flexão plantar do pé (ausência de "squeeze teste")',
            significado: 'Rotura completa de tendão de Aquiles - EMERGÊNCIA',
            dica: 'Se positivo, encaminhe para ortopedia urgentemente. Não deixe paciente caminhar. Pode precisar de cirurgia.'
          },
          {
            nome: 'Teste de Homan (Não específico para Aquiles)',
            como: 'Dorsiflexão passiva do pé',
            positivo: 'Dor em panturrilha',
            significado: 'Dor de panturrilha (pode ser Aquiles, trombose, ou outro)',
            dica: 'Não específico. Use apenas como parte da avaliação geral.'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // NEUROPATIA PERIFÉRICA
  // ============================================================================
  {
    regiaoId: 'neuropatia',
    posicionamento: 'Paciente em decúbito dorsal (para testes de sensibilidade e reflexos)',
    resumo: 'Avaliação de neuropatia periférica com ênfase em padrão, distribuição e gravidade de disfunção neural',
    etapas: [
      {
        titulo: 'Histórico de Neuropatia',
        icone: '📋',
        descricao: 'Explore características essenciais para classificar tipo de neuropatia',
        oQueBuscar: [
          'Óbito: gradual vs agudo',
          'Distribuição: distal (glove-stocking) vs proximal vs focal',
          'Tipo de sintoma: dor vs dormência vs fraqueza vs combinação',
          'Padrão temporal: progressivo vs estável vs flutuante',
          'Fatores de risco: diabetes, álcool, quimioterapia, hereditário'
        ],
        dica: 'Distribuição distal em "glove-stocking" é típico de neuropatia periférica. Proximal sugere mielopatia ou radiculopatia.'
      },
      {
        titulo: 'Inspeção de Pele e Unhas',
        icone: '👁️',
        descricao: 'Observe pele, unhas e estruturas dos membros inferiores',
        oQueBuscar: [
          'Cor da pele (cianose?)',
          'Edema ou atrofia',
          'Úlceras (especialmente em pés diabéticos)',
          'Ressecamento ou pilosidade reduzida (neuropatia autonômica)',
          'Unhas espessadas ou quebradas',
          'Cicatrizes de úlceras prévias'
        ],
        dica: 'Úlceras em pés indicam neuropatia sensitiva severa - risco de infecção'
      },
      {
        titulo: 'Teste de Sensibilidade - Fibra Grossa (Mecanorreceptiva)',
        icone: '⚡',
        descricao: 'Teste sensibilidade tátil e vibratória (fibras A-beta de grande diâmetro)',
        oQueBuscar: [
          'Perda de sensibilidade em distribuição distal-proximal',
          'Padrão "glove-stocking" em neuropatia distal',
          'Perda de sensibilidade vibratória (percepção de diapasão 128 Hz)'
        ],
        dica: 'Perda de vibração é frequentemente primeiro sinal de neuropatia periférica',
        testes: [
          {
            nome: 'Teste de vibração',
            como: 'Use diapasão de 128 Hz. Coloque vibração no dedo do pé ou maléolo do paciente. Pergunte quando deixa de sentir vibração.',
            positivo: 'Perda de vibração no pé ou redução comparada ao joelho/crista ilíaca proximal',
            significado: 'Afeta fibras de grande diâmetro (A-beta) - sensória. Indicativo de neuropatia',
            dica: 'Sempre compare distal vs proximal e bilateral'
          },
          {
            nome: 'Teste de sensibilidade tátil',
            como: 'Use algodão leve ou filamento de Semmes-Weinstein. Teste bilateralmente em pé, tornozelo, joelho, crista ilíaca.',
            positivo: 'Perda de sensibilidade em distribuição distal',
            significado: 'Neuropatia periférica tipo "glove-stocking"',
            dica: 'O padrão distal-proximal é diagnóstico'
          }
        ]
      },
      {
        titulo: 'Teste de Sensibilidade - Fibra Fina (Nociceptiva)',
        icone: '⚡',
        descricao: 'Teste sensibilidade à dor e temperatura (fibras A-delta e C)',
        oQueBuscar: [
          'Perda de sensibilidade à dor aguda',
          'Distribuição distal',
          'Pode estar preservada quando vibração está perdida (neuropatia tipo fibra fina)'
        ],
        dica: 'Alguns tipos de neuropatia afetam fibra fina ANTES de fibra grossa',
        testes: [
          {
            nome: 'Teste de dor aguda',
            como: 'Use agulha (ou alfinete) estéril. Teste em vários pontos nos pés, perguntando "agudo ou rombudo?".',
            positivo: 'Percepção de "rombudo" em vez de "agudo", ou insensibilidade',
            significado: 'Perda de sensibilidade nociceptiva (dor)',
            dica: 'Muito importante em diabetes - perda de dor aumenta risco de úlcera'
          }
        ]
      },
      {
        titulo: 'Teste de Reflexos',
        icone: '⚡',
        descricao: 'Avalie reflexos tendinosos para avaliar fibras aferentes e eferentes',
        oQueBuscar: [
          'Reflexos abolidos ou diminuídos',
          'Padrão: reflexos aquileus perdem primeiro em neuropatia periférica',
          'Comparação bilateral'
        ],
        dica: 'Perda de reflexo aquileu é frequentemente o primeiro sinal objetivo de neuropatia diabética',
        testes: [
          {
            nome: 'Reflexo patelar (L3-L4)',
            como: 'Paciente em decúbito dorsal com joelho ligeiramente flexionado. Bata com martelo no tendão patelar.',
            positivo: 'Reflexo diminuído ou abolido unilateralmente',
            significado: 'Envolvimento de L3-L4'
          },
          {
            nome: 'Reflexo aquileu (S1-S2)',
            como: 'Paciente em decúbito dorsal. Bata com martelo no tendão de Aquiles acima do calcanhar.',
            positivo: 'Reflexo diminuído ou abolido bilateralmente',
            significado: 'Muito específico para neuropatia periférica. Um dos primeiros achados em diabetes.',
            dica: 'Se abolido bilateralmente em contexto de diabetes + perda sensória, é diagnóstico de neuropatia'
          }
        ]
      },
      {
        titulo: 'Teste de Força e Função Motora',
        icone: '💪',
        descricao: 'Avalie fraqueza motora se presente',
        oQueBuscar: [
          'Fraqueza distal vs proximal',
          'Padrão de envolvimento (pés > mãos em neuropatia)',
          'Atrofia muscular',
          'Fasciulações'
        ],
        dica: 'Neuropatias desmielinizantes causam fraqueza proeminente. Axonais causam dor/dormência proeminente.'
      },
      {
        titulo: 'Teste de Equilíbrio e Propriocepção',
        icone: '🧠',
        descricao: 'Se sensibilidade vibratória perdida, avaliar impacto em equilíbrio',
        oQueBuscar: [
          'Desequilíbrio em Romberg (desequilíbrio com olhos fechados)',
          'Dificuldade em caminhar em línea reta',
          'Risco de queda aumentado'
        ],
        dica: 'Pacientes com perda de propriocepção frequentemente têm risco de queda aumentado. Refira para terapia',
        testes: [
          {
            nome: 'Teste de Romberg',
            como: 'Paciente em pé, pés juntos, olhos fechados. Observe desequilíbrio.',
            positivo: 'Desequilíbrio ou queda com olhos fechados',
            significado: 'Perda de propriocepção (coluna dorsal) ou deficit vestibular',
            dica: 'Muito útil em neuropatia - indica comprometimento proprioceptivo'
          },
          {
            nome: 'Teste Dedo-Nariz-Dedo',
            como: 'Paciente toca nariz com seu indicador, depois toca seu indicador.',
            positivo: 'Dificuldade ou incoerência',
            significado: 'Deficit cerebelar ou proprioceptivo'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // EXAME GERAL / SINAIS DE ALERTA
  // ============================================================================
  {
    regiaoId: 'geral',
    posicionamento: 'Varia conforme teste específico',
    resumo: 'Avaliação geral de sinais de alarme que indicam necessidade de investigação adicional ou encaminhamento urgente',
    etapas: [
      {
        titulo: 'Sinais de Alarme Sistêmicos',
        icone: '🚩',
        descricao: 'Procure sinais que sugerem patologia não-mecânica ou séria',
        oQueBuscar: [
          'Febre',
          'Perda de peso não intencional',
          'Fadiga extrema',
          'Suores noturnos',
          'Mal-estar geral',
          'Incontinência vesical ou fecal',
          'Disfunção erétil'
        ],
        dica: 'Se presente, considerar investigação geral (análises clínicas, imagem) antes de atribuir a causa mecânica'
      },
      {
        titulo: 'Sinais de Alarme Neurológicos',
        icone: '⚠️',
        descricao: 'Procure sinais de mielopatia, cauda equina ou lesão medular',
        oQueBuscar: [
          'Sinal de Babinski positivo',
          'Hiperreflexia com clonus',
          'Lhermitte positivo (sugestivo de compressão medular)',
          'Anestesia em sela (T12-S5) - RED FLAG de cauda equina',
          'Disfunção de bexiga (retenção ou incontinência)',
          'Disfunção retal',
          'Marcha espástica',
          'Fraqueza bilateral'
        ],
        dica: 'Cauda equina é emergência neurocirúrgica. Se suspeita, refira para ER ou neurocirurgião urgentemente.'
      },
      {
        titulo: 'Sinais de Alarme por Região',
        icone: '🚩',
        descricao: 'Red flags específicos por localização',
        oQueBuscar: [
          'Coluna: febre + dor (discite?), trauma + déficit neurológico (fratura + compressão)',
          'Ombro: instabilidade severa, perda sensitiva em distribuição de nervo',
          'Joelho: derrame intra-articular grande (risco de DVT), instabilidade severa',
          'Tornozelo: edema severo pós-trauma (risco de síndrome compartimental)',
          'Cefaleia: nova cefaleia, cefaleia progressivo, cefaleia + neurológico'
        ],
        dica: 'Quando em dúvida sobre urgência, refira'
      },
      {
        titulo: 'Avaliação de Incapacidade Funcional',
        icone: '📊',
        descricao: 'Quantifique impacto da dor na função',
        oQueBuscar: [
          'Capacidade de caminhar, sentar, deitar',
          'Interferência com trabalho',
          'Interferência com sono',
          'Interferência com atividades sociais',
          'Impacto psicológico (catastrofismo, fear-avoidance, depressão)'
        ],
        dica: 'Incapacidade severa desproporcional aos achados físicos pode sugerir fatores psicossociais. Considere avaliação multidimensional.'
      }
    ]
  }
];
