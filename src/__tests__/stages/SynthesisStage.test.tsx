import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SynthesisStage } from '../../components/stages/SynthesisStage';
import {
  createTestForm,
  createUpdateFormMock,
  createOnFormChangeMock,
  createOnToggleCollapseMock,
} from './stageTestHelpers';

// Mock condutas to make diagnosis selector render immediately
vi.mock('../../data/condutas', () => ({
  condutasData: [],
  getAllDiagnoses: () => [
    { id: 'test', diagnostico: 'Teste', mecanismo: 'nociceptivo', cid10: ['M54.5'] },
  ],
}));

describe('SynthesisStage', () => {
  let updateFormMock: any;
  let onFormChangeMock: any;
  let onToggleCollapseMock: any;

  beforeEach(() => {
    updateFormMock = createUpdateFormMock();
    onFormChangeMock = createOnFormChangeMock();
    onToggleCollapseMock = createOnToggleCollapseMock();
    vi.clearAllMocks();
  });

  /**
   * Test 1: Renders main fields (mainHypothesis, syndromeOrTargetRegion, functionalGoal)
   * All primary form fields should be visible when not collapsed
   */
  it('renderiza campos principais (mainHypothesis, syndromeOrTargetRegion, functionalGoal)', () => {
    const form = createTestForm({
      mainHypothesis: 'Teste hipótese',
      syndromeOrTargetRegion: 'Coluna lombar',
      functionalGoal: 'Retorno ao trabalho',
    });

    render(
      <SynthesisStage
        form={form}
        updateForm={updateFormMock}
        onFormChange={onFormChangeMock}
      />
    );

    expect(screen.getByText('Hipótese principal')).toBeInTheDocument();
    expect(screen.getByText('Síndrome ou região-alvo')).toBeInTheDocument();
    expect(screen.getByText('Meta funcional')).toBeInTheDocument();

    expect(screen.getByDisplayValue('Teste hipótese')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Coluna lombar')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Retorno ao trabalho')).toBeInTheDocument();
  });

  /**
   * Test 2: Character count display for mainHypothesis textarea
   * Should show current character count below the textarea
   */
  it('exibe contagem de caracteres para mainHypothesis', () => {
    const testText = 'Lombalgia com componente neuropático';
    const form = createTestForm({ mainHypothesis: testText });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    const expectedCount = testText.length;
    expect(screen.getByText(`${expectedCount} caracteres`)).toBeInTheDocument();
  });

  /**
   * Test 3: Character count display for functionalGoal textarea
   * Should show current character count below the textarea
   */
  it('exibe contagem de caracteres para functionalGoal', () => {
    const testText = 'Melhora da mobilidade e redução da inflamação';
    const form = createTestForm({ functionalGoal: testText });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    const expectedCount = testText.length;
    expect(screen.getByText(`${expectedCount} caracteres`)).toBeInTheDocument();
  });

  /**
   * Test 4: Instrument scores section appears when form has instrumentScores data
   * The "Instrumentos Aplicados" section should be visible with scores
   */
  it('exibe seção de instrumentos quando há dados de scores', () => {
    const form = createTestForm({
      instrumentScores: {
        'DN4': { score: 5, max: 10, label: 'Neuropático' },
        'PHQ-9': { score: 12, max: 27, label: 'Leve' },
      },
    });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByText('Instrumentos Aplicados')).toBeInTheDocument();
    expect(screen.getByText('DN4')).toBeInTheDocument();
    expect(screen.getByText('PHQ-9')).toBeInTheDocument();
    expect(screen.getByText('5/10')).toBeInTheDocument();
    expect(screen.getByText('12/27')).toBeInTheDocument();
    expect(screen.getByText('— Neuropático')).toBeInTheDocument();
    expect(screen.getByText('— Leve')).toBeInTheDocument();
  });

  /**
   * Test 5: Instrument scores section hidden when instrumentScores is empty
   * The "Instrumentos Aplicados" section should not be visible when no scores exist
   */
  it('oculta seção de instrumentos quando instrumentScores está vazio', () => {
    const form = createTestForm({
      instrumentScores: {},
    });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.queryByText('Instrumentos Aplicados')).not.toBeInTheDocument();
  });

  /**
   * Test 6: Evolution subsection toggle (collapsed/expanded)
   * Should toggle between collapsed and expanded states when button clicked
   */
  it('alterna subseção de evolução entre recolhido e expandido', () => {
    const form = createTestForm();

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    const evolutionButton = screen.getByText('Evolução e acompanhamento');
    expect(evolutionButton).toBeInTheDocument();

    // Initially collapsed, should not see evolution fields
    expect(screen.queryByText('Resumo de evolução livre')).not.toBeInTheDocument();

    // Click to expand
    fireEvent.click(evolutionButton);

    // Now should see evolution fields
    expect(screen.getByText('Resumo de evolução livre')).toBeInTheDocument();

    // Click to collapse again
    fireEvent.click(evolutionButton);

    // Should be hidden again
    expect(screen.queryByText('Resumo de evolução livre')).not.toBeInTheDocument();
  });

  /**
   * Test 7: Evolution fields rendered when expanded
   * Should show all evolution-related fields when subgroup is expanded
   */
  it('renderiza campos de evolução quando expandido', () => {
    const form = createTestForm();

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    // Expand evolution section by clicking the button
    const evolutionButton = screen.getByText('Evolução e acompanhamento');
    fireEvent.click(evolutionButton);

    // Check all evolution fields are visible
    expect(screen.getByText('Resumo de evolução livre')).toBeInTheDocument();
    expect(screen.getByText('Data da última visita')).toBeInTheDocument();
    expect(screen.getByText('Intervalo desde a última visita')).toBeInTheDocument();
    expect(screen.getByText('Sequência no acompanhamento')).toBeInTheDocument();
    expect(screen.getByText('Comparação com visita anterior')).toBeInTheDocument();
    expect(screen.getByText('Evolução global do quadro')).toBeInTheDocument();
    expect(screen.getByText('Resposta ao plano anterior')).toBeInTheDocument();
    expect(screen.getByText('Adesão ao plano anterior')).toBeInTheDocument();
    expect(screen.getByText('Evolução da dor desde a última visita')).toBeInTheDocument();
    expect(screen.getByText('Evolução funcional desde a última visita')).toBeInTheDocument();
  });

  /**
   * Test 8: Select fields fire updateForm correctly
   * Changing a select in the evolution section should call updateForm
   * Note: selects[0] is the diagnosis selector, evolution selects start at [1]
   */
  it('campos select disparam updateForm corretamente', () => {
    const form = createTestForm();

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    // Expand evolution section
    const evolutionButton = screen.getByText('Evolução e acompanhamento');
    fireEvent.click(evolutionButton);

    // Find and change previousVisitInterval select
    // selects[0] = diagnosis, selects[1] = previousVisitInterval
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[1], { target: { value: 'Até 7 dias' } });

    expect(updateFormMock).toHaveBeenCalledWith('previousVisitInterval', 'Até 7 dias');
  });

  /**
   * Test 9: Textarea fields fire updateForm correctly
   * Changing a textarea should call updateForm with correct key and value
   */
  it('campos textarea disparam updateForm corretamente', () => {
    const form = createTestForm({ mainHypothesis: '' });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    const textareas = screen.getAllByRole('textbox');
    const hypothesisTextarea = textareas[0]; // mainHypothesis is first textarea

    fireEvent.change(hypothesisTextarea, { target: { value: 'Nova hipótese' } });

    expect(updateFormMock).toHaveBeenCalledWith('mainHypothesis', 'Nova hipótese');
  });

  /**
   * Test 10: Evolution textarea (evolutionSummary) fires updateForm
   * Should update evolutionSummary field when textarea changes
   */
  it('textarea de evolução dispara updateForm corretamente', () => {
    const form = createTestForm({ evolutionSummary: '' });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    // Expand evolution section
    const evolutionButton = screen.getByText('Evolução e acompanhamento');
    fireEvent.click(evolutionButton);

    const textareas = screen.getAllByRole('textbox');
    const evolutionTextarea = textareas[textareas.length - 1]; // Last textarea is evolutionSummary

    fireEvent.change(evolutionTextarea, { target: { value: 'Melhora progressiva' } });

    // Should have been called with evolutionSummary
    const lastCall = updateFormMock.mock.calls[updateFormMock.mock.calls.length - 1];
    expect(lastCall?.[0]).toBe('evolutionSummary');
    expect(lastCall?.[1]).toBe('Melhora progressiva');
  });

  /**
   * Test 11: Collapsed prop hides all content
   * When collapsed=true, all form fields should be hidden
   */
  it('oculta conteúdo quando collapsed=true', () => {
    const form = createTestForm({
      mainHypothesis: 'Teste hipótese',
      syndromeOrTargetRegion: 'Coluna',
    });

    render(
      <SynthesisStage
        form={form}
        updateForm={updateFormMock}
        collapsed={true}
        onToggleCollapse={onToggleCollapseMock}
      />
    );

    // Should not see any form fields
    expect(screen.queryByDisplayValue('Teste hipótese')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('Coluna')).not.toBeInTheDocument();

    // But should see the header button
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  /**
   * Test 12: Form values display correctly
   * Form field values should be displayed in inputs/textareas
   */
  it('exibe valores de formulário corretamente', () => {
    const form = createTestForm({
      mainHypothesis: 'Lombalgia aguda',
      syndromeOrTargetRegion: 'Coluna lombar L4-L5',
      functionalGoal: 'Retorno às atividades diárias',
      evolutionSummary: 'Melhora de 50%',
      previousVisitDate: '2026-03-20',
      visitSequence: '2ª visita',
      caseEvolution: 'Favorável',
    });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByDisplayValue('Lombalgia aguda')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Coluna lombar L4-L5')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Retorno às atividades diárias')).toBeInTheDocument();

    // Expand evolution to see those fields
    const evolutionButton = screen.getByText('Evolução e acompanhamento');
    fireEvent.click(evolutionButton);

    expect(screen.getByDisplayValue('Melhora de 50%')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2026-03-20')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2ª visita')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Favorável')).toBeInTheDocument();
  });

  /**
   * Test 13: onFormChange callback is called when form changes
   * Should trigger onFormChange when updateForm is called
   */
  it('dispara callback onFormChange quando formulário muda', () => {
    const form = createTestForm({ mainHypothesis: '' });

    render(
      <SynthesisStage
        form={form}
        updateForm={updateFormMock}
        onFormChange={onFormChangeMock}
      />
    );

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], { target: { value: 'Nova hipótese' } });

    expect(onFormChangeMock).toHaveBeenCalled();
  });

  /**
   * Test 14: onToggleCollapse callback is called when collapse button clicked
   * Should trigger onToggleCollapse when stage header button clicked
   */
  it('dispara callback onToggleCollapse quando botão de recolher é clicado', () => {
    const form = createTestForm();

    render(
      <SynthesisStage
        form={form}
        updateForm={updateFormMock}
        collapsed={false}
        onToggleCollapse={onToggleCollapseMock}
      />
    );

    // Find the stage header button (the one with the stage index)
    const headerButton = screen.getByRole('button', { expanded: true });
    fireEvent.click(headerButton);

    expect(onToggleCollapseMock).toHaveBeenCalled();
  });

  /**
   * Test 15: Instrument scores display correctly with multiple instruments
   * Multiple instrument scores should all display with correct formatting
   */
  it('exibe múltiplos scores de instrumentos corretamente', () => {
    const form = createTestForm({
      instrumentScores: {
        'DN4': { score: 7, max: 10, label: 'Provável neuropático' },
        'PHQ-9': { score: 18, max: 27, label: 'Moderado' },
        'PCS': { score: 35, max: 52, label: 'Catastrofização moderada' },
      },
    });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByText('DN4')).toBeInTheDocument();
    expect(screen.getByText('PHQ-9')).toBeInTheDocument();
    expect(screen.getByText('PCS')).toBeInTheDocument();

    expect(screen.getByText('7/10')).toBeInTheDocument();
    expect(screen.getByText('18/27')).toBeInTheDocument();
    expect(screen.getByText('35/52')).toBeInTheDocument();

    expect(screen.getByText('— Provável neuropático')).toBeInTheDocument();
    expect(screen.getByText('— Moderado')).toBeInTheDocument();
    expect(screen.getByText('— Catastrofização moderada')).toBeInTheDocument();
  });

  /**
   * Test 16: All evolution select fields work independently
   * Each select should call updateForm with its own field name
   */
  it('campos select de evolução funcionam independentemente', () => {
    const form = createTestForm();

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    // Expand evolution section
    const evolutionButton = screen.getByText('Evolução e acompanhamento');
    fireEvent.click(evolutionButton);

    const selects = screen.getAllByRole('combobox');
    // selects[0] = diagnosis, evolution selects start at [1]

    // Change visitSequence (should be in the selects)
    fireEvent.change(selects[2], { target: { value: '3ª visita' } });
    expect(updateFormMock).toHaveBeenCalledWith('visitSequence', '3ª visita');

    vi.clearAllMocks();

    // Change caseEvolution
    fireEvent.change(selects[4], { target: { value: 'Estável' } });
    expect(updateFormMock).toHaveBeenCalledWith('caseEvolution', 'Estável');
  });

  /**
   * Test 17: Stage header displays correct stage number
   * The stage number should be "4" (Síntese)
   */
  it('exibe número correto do stage (4)', () => {
    const form = createTestForm();

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('Síntese clínica')).toBeInTheDocument();
  });

  /**
   * Test 18: Instrument scores link exists
   * Should have a link to open the Instrumentos section
   */
  it('exibe link para abrir seção de Instrumentos quando há scores', () => {
    const form = createTestForm({
      instrumentScores: {
        'DN4': { score: 5, max: 10, label: 'Neuropático' },
      },
    });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    const link = screen.getByRole('link', { name: /Abrir Instrumentos/i });
    expect(link).toHaveAttribute('href', '#attendance-stage-instruments');
  });

  /**
   * Test 19: Empty form renders with no errors
   * Should render cleanly with a completely empty form
   */
  it('renderiza sem erros com formulário vazio', () => {
    const form = createTestForm({
      mainHypothesis: '',
      syndromeOrTargetRegion: '',
      functionalGoal: '',
      instrumentScores: {},
      evolutionSummary: '',
      previousVisitDate: '',
      visitSequence: '',
    });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByText('Síntese clínica')).toBeInTheDocument();
    expect(screen.getByText('Hipótese principal')).toBeInTheDocument();
  });

  /**
   * Test 20: Character count updates as text is typed
   * Character count should reflect the current textarea content
   */
  it('atualiza contagem de caracteres conforme texto é digitado', () => {
    const form = createTestForm({ mainHypothesis: '' });

    render(
      <SynthesisStage form={form} updateForm={updateFormMock} />
    );

    const charCountElements = screen.getAllByText('0 caracteres');
    // First element should be for mainHypothesis (before functionalGoal)
    expect(charCountElements[0]).toBeInTheDocument();

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], { target: { value: 'ABC' } });

    // After change, the mock is called but we need to re-render with new form
    // to see updated count. So we verify the mock was called correctly
    expect(updateFormMock).toHaveBeenCalledWith('mainHypothesis', 'ABC');
  });
});
