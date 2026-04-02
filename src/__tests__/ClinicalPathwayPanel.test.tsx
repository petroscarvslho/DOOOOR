import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ClinicalPathwayPanel } from '../components/ClinicalPathwayPanel';
import type { ClinicalSuggestion } from '../hooks/useClinicalSuggestions';
import { defaultForm } from '../types';

// ═══════════════════════════════════════════════════════════════════════════
// MOCKS — Dynamic imports for clinical data
// ═══════════════════════════════════════════════════════════════════════════

vi.mock('../data/protocolos', () => ({
  protocolosData: [
    {
      id: 'proto-lombar-001',
      titulo: 'Protocolo de Dor Lombar',
      objetivo: 'Tratamento sistemático de dor lombar crônica',
      quandoUsar: 'Pacientes com dor lombar > 12 semanas',
      quandoEvitar: 'Trauma agudo de coluna',
      passoAPasso: ['Passo 1: Avaliação clínica', 'Passo 2: Exame físico', 'Passo 3: Conduta'],
      alertas: ['Sempre descartar red flags inicialmente'],
      relacionados: [],
    },
    {
      id: 'proto-cervical-001',
      titulo: 'Protocolo de Cervicalgia',
      objetivo: 'Manejo de dor cervical',
      quandoUsar: 'Cervicalgia crônica',
      quandoEvitar: 'Síndrome de compressão medular aguda',
      passoAPasso: ['Avaliar', 'Tratar'],
      alertas: [],
      relacionados: [],
    },
  ],
}));

vi.mock('../data/doses', () => ({
  dosesData: [
    {
      id: 'dose-amitriptilina-001',
      nome: 'Amitriptilina',
      classe: 'Antidepressivo tricíclico',
      apresentacao: '25 mg comprimido',
      usos: 'Dor neuropática, cefaleia',
      doseResumo: '10-25 mg VO noite',
      diluicaoPadrao: 'N/A',
      cautela: 'Risco de sedação, hipotensão postural',
      observacao: 'Iniciar dose baixa, aumentar lentamente',
      nnt: 6,
    },
    {
      id: 'dose-bupivacaina-001',
      nome: 'Bupivacaína 0.25%',
      classe: 'Anestésico local',
      apresentacao: 'Ampola 5 ml',
      usos: 'Bloqueios periféricos',
      doseResumo: '5-10 ml/bloqueio',
      diluicaoPadrao: 'Solução pura',
      cautela: 'Toxicidade sistêmica possível',
      observacao: 'Aspirar antes de injetar',
    },
  ],
}));

vi.mock('../data/bloqueios', () => ({
  bloqueiosData: [
    {
      id: 'bloq-faceta-001',
      titulo: 'Bloqueio de faceta lombar',
      regiao: 'lombar',
      indicacao: 'Dor de origem facetária',
      contraindicacao: 'Infecção no local',
      posicao: 'Prono',
      alvo: 'Ramos articulares mediais',
      material: 'Agulha 22G, fluoroscopia',
      solucao: 'Bupivacaína 0.25% + corticoide',
      volume: '0.5-1 ml',
      observacoes: 'Técnica guiada por imagem',
      alertas: ['Risco de punção dural'],
      protocolosRelacionados: ['proto-lombar-001'],
      descricaoTecnica: 'Abordagem posterolateral sob fluoroscopia, direcionado aos ramos articulares mediais, injetar 0.5-1 ml de anestésico local',
    },
    {
      id: 'bloq-cervical-001',
      titulo: 'Bloqueio cervical',
      regiao: 'cervical',
      indicacao: 'Dor cervical facetária',
      contraindicacao: 'Mielopatia',
      posicao: 'Prono',
      alvo: 'Articulação facetária cervical',
      material: 'Agulha 25G',
      solucao: 'Bupivacaína 0.25%',
      volume: '1 ml',
      observacoes: 'Cuidado com proximidade da artéria vertebral',
      alertas: [],
      protocolosRelacionados: [],
      descricaoTecnica: 'Abordagem lateral segura, evitar artéria vertebral',
    },
  ],
}));

vi.mock('../data/instrumentos', () => ({
  instrumentosData: [
    {
      id: 'dn4',
      nome: 'DN4',
      nomeCompleto: 'Douleur Neuropathique 4 Questionnaire',
      objetivo: 'Rastreamento de dor neuropática',
      quandoAplicar: 'Suspeita de componente neuropático',
      tempoEstimado: '2-3 minutos',
      interpretacao: [
        { faixa: '≥4 pontos', significado: 'Provável dor neuropática' },
        { faixa: '<4 pontos', significado: 'Improvável dor neuropática' },
      ],
      questoes: [
        {
          id: 'q1',
          text: 'Queimação?',
          options: [
            { label: 'Sim', value: 1 },
            { label: 'Não', value: 0 },
          ],
        },
        {
          id: 'q2',
          text: 'Formigamento?',
          options: [
            { label: 'Sim', value: 1 },
            { label: 'Não', value: 0 },
          ],
        },
      ],
      pontuacaoMaxima: 10,
      referencias: [],
      observacoes: [],
    },
    {
      id: 'phq9',
      nome: 'PHQ-9',
      nomeCompleto: 'Patient Health Questionnaire-9',
      objetivo: 'Avaliação de depressão',
      quandoAplicar: 'Suspeita de sintomas depressivos',
      tempoEstimado: '3-5 minutos',
      interpretacao: [
        { faixa: '0-4', significado: 'Mínimo' },
        { faixa: '5-9', significado: 'Leve' },
        { faixa: '10-14', significado: 'Moderado' },
        { faixa: '15-19', significado: 'Moderadamente severo' },
        { faixa: '≥20', significado: 'Severo' },
      ],
      questoes: [
        {
          id: 'phq1',
          text: 'Pouco interesse nas atividades?',
          options: [
            { label: 'Não', value: 0 },
            { label: 'Vários dias', value: 1 },
          ],
        },
      ],
      pontuacaoMaxima: 27,
      referencias: [],
      observacoes: [],
    },
  ],
}));

vi.mock('../data/referencia', () => ({
  referenciaData: [
    {
      id: 'redflag-tumor',
      titulo: 'Red Flag: Neoplasia',
      categoria: 'redFlag',
      itens: [
        'História de câncer',
        'Perda de peso não intencional',
        'Febre noturna/suor',
        'Dor progressiva',
      ],
      alertaDestaque: 'Suspeita de neoplasia — encaminhar para oncologia urgente',
    },
    {
      id: 'redflag-infeccao',
      titulo: 'Red Flag: Infecção',
      categoria: 'redFlag',
      itens: ['Febre', 'Calafrios', 'Aumento de ESR/PCR'],
      alertaDestaque: 'Possível infecção vertebral',
    },
  ],
}));

vi.mock('../data/condutas', () => ({
  findConduta: vi.fn((diagnosisId: string) => {
    if (diagnosisId === 'dor-lombar-cronica') {
      return {
        diagnostico: 'Dor Lombar Crônica',
        mecanismo: 'nociceptivo',
        redFlags: [
          {
            descricao: 'Sinais de cauda equina',
            acao: 'Encaminhar emergência',
            urgencia: 'emergencia',
          },
        ],
        exameFisico: [
          {
            manobra: 'Teste de Lasègue',
            interpretacao: 'Positivo indica envolvimento radicular',
          },
        ],
        instrumentos: ['dn4'],
        examesComplementares: [
          {
            exame: 'RMN de coluna lombar',
            indicacao: 'Avaliação de estrutura disco-vertebral',
            prioridade: 'condicional',
          },
        ],
        farmacologia: {
          primeiraLinha: [
            {
              nome: 'Paracetamol',
              posologia: '500-1000 mg VO 6/6h',
              nota: 'Máx 4g/dia',
              doseId: 'dose-amitriptilina-001',
            },
          ],
          segundaLinha: [
            {
              nome: 'Amitriptilina',
              posologia: '10-25 mg noite',
              nota: '',
              doseId: 'dose-amitriptilina-001',
            },
          ],
          terceiraLinha: [],
        },
        procedimentos: [
          {
            nome: 'Bloqueio de faceta',
            indicacao: 'Dor facetária comprovada',
            timing: '3-6 meses',
            bloqueioId: 'bloq-faceta-001',
          },
        ],
        encaminhamentos: [
          {
            especialidade: 'Fisioterapia',
            indicacao: 'Reabilitação motora',
            urgencia: 'eletivo',
          },
        ],
        naoFarmacologico: [
          'Exercícios de estabilização',
          'Educação sobre higiene postural',
        ],
        evitar: [
          'Imobilização prolongada',
          'Repouso prolongado',
        ],
        followUp: {
          intervaloSugerido: '2-4 semanas',
          criterioSucesso: 'Redução de 50% da dor',
          criterioFalha: 'Piora progressiva',
          criterioEncaminhamento: 'Sem resposta após 12 semanas',
        },
      };
    }
    return undefined;
  }),
}));

vi.mock('../components/InlineInstrument', () => ({
  InlineInstrument: ({ instrument, onScoreChange, onClose }: any) => (
    <div data-testid={`inline-instrument-${instrument.id}`}>
      <p>{instrument.nome}</p>
      <button onClick={() => onScoreChange?.(instrument.id, 5, 10, 'Score')}>
        Score 5
      </button>
      <button onClick={onClose}>Fechar</button>
    </div>
  ),
}));

// ═══════════════════════════════════════════════════════════════════════════
// TEST SUITE
// ═══════════════════════════════════════════════════════════════════════════

describe('ClinicalPathwayPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('não renderiza nada quando suggestions vazio e sem diagnosis', () => {
    const { container } = render(
      <ClinicalPathwayPanel suggestions={[]} />
    );
    expect(container.querySelector('.clinical-pathway')).not.toBeInTheDocument();
  });

  it('renderiza header com título quando há sugestões', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Detecção de palavra-chave: lombar',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Guia clínico')).toBeInTheDocument();
    });
  });

  it('mostra contagem de sugestões no header', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
      {
        type: 'dose',
        id: 'dose-amitriptilina-001',
        title: 'Amitriptilina',
        reason: 'Match',
        priority: 1,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument();
    });
  });

  it('colapsa painel ao clicar toggle', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Protocolo de Dor Lombar')).toBeInTheDocument();
    });

    // Find toggle button by looking for pathway-toggle class
    const toggleButton = document.querySelector('.pathway-toggle') as HTMLButtonElement;
    if (toggleButton) fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(
        screen.queryByText('Protocolo de Dor Lombar')
      ).not.toBeInTheDocument();
    });
  });

  it('painel colapsado não exibe conteúdo', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
    ];

    render(
      <ClinicalPathwayPanel suggestions={suggestions} />
    );

    await waitFor(() => {
      expect(screen.getByText('Protocolo de Dor Lombar')).toBeInTheDocument();
    });

    const toggleButton = document.querySelector('.pathway-toggle') as HTMLButtonElement;
    if (toggleButton) fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(
        screen.queryByText('Protocolo de Dor Lombar')
      ).not.toBeInTheDocument();
    });
  });

  it('agrupa sugestões por tipo em fases', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'redFlag',
        id: 'redflag-tumor',
        title: 'Red Flag: Neoplasia',
        reason: 'Detecção de sintomas',
        priority: 0,
      },
      {
        type: 'instrumento',
        id: 'dn4',
        title: 'DN4',
        reason: 'Detecção neuropática',
        priority: 1,
      },
      {
        type: 'dose',
        id: 'dose-amitriptilina-001',
        title: 'Amitriptilina',
        reason: 'Para dor neuropática',
        priority: 2,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Red flags')).toBeInTheDocument();
      expect(screen.getByText('Investigação')).toBeInTheDocument();
      expect(screen.getByText('Conduta farmacológica')).toBeInTheDocument();
    });
  });

  it('renderiza headers de fase com ícones e contagem', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'bloqueio',
        id: 'bloq-faceta-001',
        title: 'Bloqueio de faceta',
        reason: 'Indicado para dor',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    // Phase header should show title and count
    await waitFor(() => {
      const phase = screen.getByText('Conduta procedimental');
      expect(phase).toBeInTheDocument();
    });

    // Check that the suggestion appears
    await waitFor(() => {
      expect(screen.getByText('Bloqueio de faceta')).toBeInTheDocument();
    });
  });

  it('filtra sugestões dispensadas do display', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
      {
        type: 'protocolo',
        id: 'proto-cervical-001',
        title: 'Protocolo de Cervicalgia',
        reason: 'Match',
        priority: 1,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Protocolo de Dor Lombar')).toBeInTheDocument();
      expect(screen.getByText('Protocolo de Cervicalgia')).toBeInTheDocument();
    });

    const dismissButtons = screen.getAllByLabelText(/Dispensar/);
    fireEvent.click(dismissButtons[0]);

    await waitFor(() => {
      expect(
        screen.queryByText('Protocolo de Dor Lombar')
      ).not.toBeInTheDocument();
      expect(screen.getByText('Protocolo de Cervicalgia')).toBeInTheDocument();
    });
  });

  it('renderiza título e motivo da sugestão', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Detecção de palavra-chave: lombar',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Protocolo de Dor Lombar')).toBeInTheDocument();
      expect(
        screen.getByText('Detecção de palavra-chave: lombar')
      ).toBeInTheDocument();
    });
  });

  it('expande detalhes ao clicar na sugestão', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(
        screen.getByText('Protocolo de Dor Lombar')
      ).toBeInTheDocument();
    });

    expect(screen.queryByText('Passo a passo')).not.toBeInTheDocument();

    // Find the item header button (not the dismiss button)
    const itemButton = screen.getByText('Protocolo de Dor Lombar').closest('.pathway-item-header') as HTMLButtonElement;
    fireEvent.click(itemButton);

    await waitFor(() => {
      expect(screen.getByText('Passo a passo')).toBeInTheDocument();
    });
  });

  it('dispensar remove sugestão da lista', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'dose',
        id: 'dose-amitriptilina-001',
        title: 'Amitriptilina',
        reason: 'Para dor neuropática',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Amitriptilina')).toBeInTheDocument();
    });

    const dismissButton = screen.getByLabelText(/Dispensar/);
    fireEvent.click(dismissButton);

    await waitFor(() => {
      expect(screen.queryByText('Amitriptilina')).not.toBeInTheDocument();
    });
  });

  it('renderiza detalhes de protocolo expandido', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(
        screen.getByText('Protocolo de Dor Lombar')
      ).toBeInTheDocument();
    });

    const itemButton = screen.getByText('Protocolo de Dor Lombar').closest('.pathway-item-header') as HTMLButtonElement;
    fireEvent.click(itemButton);

    await waitFor(() => {
      expect(
        screen.getByText('Tratamento sistemático de dor lombar crônica')
      ).toBeInTheDocument();
      expect(screen.getByText('Passo 1: Avaliação clínica')).toBeInTheDocument();
    });
  });

  it('renderiza detalhes de dose com cautela', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'dose',
        id: 'dose-amitriptilina-001',
        title: 'Amitriptilina',
        reason: 'Match',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Amitriptilina')).toBeInTheDocument();
    });

    const itemButton = screen.getByText('Amitriptilina').closest('.pathway-item-header') as HTMLButtonElement;
    fireEvent.click(itemButton);

    await waitFor(() => {
      expect(screen.getByText('10-25 mg VO noite')).toBeInTheDocument();
      expect(
        screen.getByText(/Risco de sedação, hipotensão postural/)
      ).toBeInTheDocument();
    });
  });

  it('renderiza detalhes de bloqueio com técnica', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'bloqueio',
        id: 'bloq-faceta-001',
        title: 'Bloqueio de faceta lombar',
        reason: 'Indicado',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Bloqueio de faceta lombar')).toBeInTheDocument();
    });

    const itemButton = screen.getByText('Bloqueio de faceta lombar').closest('.pathway-item-header') as HTMLButtonElement;
    fireEvent.click(itemButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Abordagem posterolateral sob fluoroscopia/)
      ).toBeInTheDocument();
      expect(screen.getByText('Ramos articulares mediais')).toBeInTheDocument();
    });
  });

  it('renderiza red flag com itens de alerta', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'redFlag',
        id: 'redflag-tumor',
        title: 'Red Flag: Neoplasia',
        reason: 'Síntomas sistêmicos presentes',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Red Flag: Neoplasia')).toBeInTheDocument();
    });

    // Open the red flags phase first
    await waitFor(() => {
      expect(screen.getByText('Red flags')).toBeInTheDocument();
    });

    const itemButton = screen.getByText('Red Flag: Neoplasia').closest('.pathway-item-header') as HTMLButtonElement;
    if (itemButton) fireEvent.click(itemButton);

    await waitFor(() => {
      // Check for the alert highlight text in alertaDestaque
      const alertText = screen.getByText(/Suspeita de neoplasia — encaminhar para oncologia urgente/);
      expect(alertText).toBeInTheDocument();
      expect(screen.getByText('História de câncer')).toBeInTheDocument();
    });
  });

  it('renderiza instrumento com botão para aplicar inline', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'instrumento',
        id: 'dn4',
        title: 'DN4',
        reason: 'Detecção neuropática',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('DN4')).toBeInTheDocument();
    });

    const itemButton = screen.getByText('DN4').closest('.pathway-item-header') as HTMLButtonElement;
    fireEvent.click(itemButton);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Aplicar DN4 aqui/ })).toBeInTheDocument();
    });
  });

  it('suporta callback onNavigate quando disponível', async () => {
    const onNavigate = vi.fn();
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText('Protocolo de Dor Lombar')).toBeInTheDocument();
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('suporta form prop para aplicar sugestões', async () => {
    const onApplyToForm = vi.fn();
    const form = { ...defaultForm };

    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'protocolo',
        id: 'proto-lombar-001',
        title: 'Protocolo de Dor Lombar',
        reason: 'Match',
        priority: 0,
      },
    ];

    render(
      <ClinicalPathwayPanel
        suggestions={suggestions}
        form={form}
        onApplyToForm={onApplyToForm}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Protocolo de Dor Lombar')).toBeInTheDocument();
    });

    expect(screen.getByText('Protocolo de Dor Lombar')).toBeInTheDocument();
  });

  it('integração: sugestão múltipla com diferentes tipos', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'redFlag',
        id: 'redflag-tumor',
        title: 'Red Flag: Neoplasia',
        reason: 'Sintomas',
        priority: 0,
      },
      {
        type: 'dose',
        id: 'dose-amitriptilina-001',
        title: 'Amitriptilina',
        reason: 'Neuropático',
        priority: 1,
      },
      {
        type: 'bloqueio',
        id: 'bloq-faceta-001',
        title: 'Bloqueio de faceta',
        reason: 'Procedimento',
        priority: 2,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Red flags')).toBeInTheDocument();
      expect(screen.getByText('Conduta farmacológica')).toBeInTheDocument();
      expect(screen.getByText('Conduta procedimental')).toBeInTheDocument();
    });

    expect(screen.getByText('Red Flag: Neoplasia')).toBeInTheDocument();
    expect(screen.getByText('Amitriptilina')).toBeInTheDocument();
    expect(screen.getByText('Bloqueio de faceta')).toBeInTheDocument();
  });

  it('renderiza sugestões de referência com itens', async () => {
    const suggestions: ClinicalSuggestion[] = [
      {
        type: 'referencia',
        id: 'redflag-infeccao',
        title: 'Red Flag: Infecção',
        reason: 'Sinais infecciosos presentes',
        priority: 0,
      },
    ];

    render(<ClinicalPathwayPanel suggestions={suggestions} />);

    await waitFor(() => {
      expect(screen.getByText('Red Flag: Infecção')).toBeInTheDocument();
    });

    const itemButton = screen.getByText('Red Flag: Infecção').closest('.pathway-item-header') as HTMLButtonElement;
    fireEvent.click(itemButton);

    await waitFor(() => {
      expect(screen.getByText('Febre')).toBeInTheDocument();
      expect(screen.getByText('Possível infecção vertebral')).toBeInTheDocument();
    });
  });
});
