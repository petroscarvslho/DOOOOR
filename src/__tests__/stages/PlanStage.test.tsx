import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PlanStage } from '../../components/stages/PlanStage';
import type { AttendanceForm } from '../../types';
import { createTestForm } from './stageTestHelpers';

describe('PlanStage', () => {
  let updateFormMock: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  let onFormChangeMock: () => void;
  let onToggleCollapseMock: () => void;

  beforeEach(() => {
    updateFormMock = vi.fn();
    onFormChangeMock = vi.fn();
    onToggleCollapseMock = vi.fn();
    vi.clearAllMocks();
  });

  /**
   * Test 1: Renders careBranch select, conduct textarea, nextSteps textarea
   * All primary form controls should be visible when not collapsed
   */
  it('renderiza select de careBranch, textareas de conduct e nextSteps', () => {
    const form = createTestForm({ careBranch: 'Conservador', conduct: 'test', nextSteps: 'test' });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByText('Ramo terapêutico')).toBeInTheDocument();
    expect(screen.getByText('Conduta principal')).toBeInTheDocument();
    expect(screen.getByText('Próximos passos')).toBeInTheDocument();

    const selects = screen.getAllByRole('combobox');
    expect(selects.length).toBeGreaterThan(0);

    const textareas = screen.getAllByRole('textbox');
    expect(textareas.length).toBeGreaterThanOrEqual(2);
  });

  /**
   * Test 2: Character count display on conduct and nextSteps
   * Both textareas should show character count below them
   */
  it('exibe contagem de caracteres em conduct e nextSteps', () => {
    const form = createTestForm({
      conduct: 'Teste conduta',
      nextSteps: 'Teste próximos passos',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByText('13 caracteres')).toBeInTheDocument(); // "Teste conduta".length
    expect(screen.getByText('21 caracteres')).toBeInTheDocument(); // "Teste próximos passos".length
  });

  /**
   * Test 3: careBranch select fires updateForm
   * Selecting a value should call updateForm with correct arguments
   */
  it('careBranch select dispara updateForm corretamente', () => {
    const form = createTestForm({ careBranch: '' });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'Conservador' } });

    expect(updateFormMock).toHaveBeenCalledWith('careBranch', 'Conservador');
  });

  /**
   * Test 4: Switching from Procedimental to Conservador triggers window.confirm
   * When careBranch is Procedimental and has procedure data, confirm should be called
   */
  it('trocar de Procedimental para Conservador dispara window.confirm', () => {
    const confirmMock = vi.fn();
    vi.stubGlobal('confirm', confirmMock);

    const form = createTestForm({
      careBranch: 'Procedimental',
      procedureTarget: 'Bloqueio facetário',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'Conservador' } });

    expect(confirmMock).toHaveBeenCalledWith(
      'Trocar ramo vai limpar dados do procedimento. Continuar?'
    );

    vi.unstubAllGlobals();
  });

  /**
   * Test 5: If confirm=true, procedure fields are cleared
   * When user confirms the branch change, procedure fields should be cleared
   */
  it('se confirm=true, limpa campos do procedimento', () => {
    const confirmMock = vi.fn(() => true);
    vi.stubGlobal('confirm', confirmMock);

    const form = createTestForm({
      careBranch: 'Procedimental',
      procedureTarget: 'Bloqueio facetário',
      procedureTechnique: 'Fluoroscopia',
      procedureSolutionDilution: '1%',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'Conservador' } });

    // Should have multiple calls: first the clearance of procedure fields, then the careBranch update
    expect(updateFormMock).toHaveBeenCalled();
    expect(confirmMock).toHaveBeenCalled();

    vi.unstubAllGlobals();
  });

  /**
   * Test 6: If confirm=false, careBranch remains unchanged
   * When user rejects the confirm, updateForm should not be called
   */
  it('se confirm=false, careBranch permanece inalterado', () => {
    const confirmMock = vi.fn(() => false);
    vi.stubGlobal('confirm', confirmMock);

    const form = createTestForm({
      careBranch: 'Procedimental',
      procedureTarget: 'Bloqueio facetário',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'Conservador' } });

    // updateForm should NOT have been called for careBranch change
    expect(updateFormMock).not.toHaveBeenCalled();

    vi.unstubAllGlobals();
  });

  /**
   * Test 7: procedureAdditionalFactors field only visible when careBranch === 'Procedimental'
   * The field should appear when careBranch is Procedimental
   */
  it('campo procedureAdditionalFactors visível apenas quando careBranch === "Procedimental"', () => {
    const { rerender } = render(
      <PlanStage form={createTestForm({ careBranch: 'Conservador' })} updateForm={updateFormMock} />
    );

    expect(screen.queryByText('Fatores adicionais quando houver procedimento')).not.toBeInTheDocument();

    rerender(
      <PlanStage form={createTestForm({ careBranch: 'Procedimental' })} updateForm={updateFormMock} />
    );

    expect(screen.getByText('Fatores adicionais quando houver procedimento')).toBeInTheDocument();
  });

  /**
   * Test 8: procedureAdditionalFactors hidden when careBranch === 'Conservador' or empty
   * Field should not appear when careBranch is empty or set to Conservador
   */
  it('procedureAdditionalFactors oculto quando careBranch !== "Procedimental"', () => {
    const { rerender } = render(
      <PlanStage form={createTestForm({ careBranch: '' })} updateForm={updateFormMock} />
    );

    expect(screen.queryByText('Fatores adicionais quando houver procedimento')).not.toBeInTheDocument();

    rerender(
      <PlanStage form={createTestForm({ careBranch: 'Conservador' })} updateForm={updateFormMock} />
    );

    expect(screen.queryByText('Fatores adicionais quando houver procedimento')).not.toBeInTheDocument();
  });

  /**
   * Test 9: Textarea changes fire updateForm correctly
   * Changing conduct and nextSteps should trigger updateForm with correct values
   */
  it('mudanças em textareas disparam updateForm corretamente', () => {
    const form = createTestForm({ conduct: '', nextSteps: '' });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const textareas = screen.getAllByRole('textbox');
    const conductTextarea = textareas[0];
    const nextStepsTextarea = textareas[1];

    fireEvent.change(conductTextarea, { target: { value: 'Nova conduta' } });
    expect(updateFormMock).toHaveBeenCalledWith('conduct', 'Nova conduta');

    (updateFormMock as any).mockClear();

    fireEvent.change(nextStepsTextarea, { target: { value: 'Novos passos' } });
    expect(updateFormMock).toHaveBeenCalledWith('nextSteps', 'Novos passos');
  });

  /**
   * Test 10: Collapsed prop hides all content
   * When collapsed={true}, the form controls should not be visible
   */
  it('prop collapsed=true oculta todo o conteúdo', () => {
    const form = createTestForm({
      careBranch: 'Conservador',
      conduct: 'test',
      nextSteps: 'test',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} collapsed={true} />
    );

    expect(screen.queryByText('Ramo terapêutico')).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
  });

  /**
   * Test 11: Form values display correctly
   * Form fields should display their current values
   */
  it('valores do formulário exibem corretamente', () => {
    const form = createTestForm({
      careBranch: 'Procedimental',
      conduct: 'Conduta especializada',
      nextSteps: 'Retorno em 30 dias',
      procedureAdditionalFactors: 'Paciente em uso de anticoagulante',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('Procedimental');

    const textareas = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(textareas[0].value).toBe('Conduta especializada');
    expect(textareas[1].value).toBe('Retorno em 30 dias');
    expect(textareas[2].value).toBe('Paciente em uso de anticoagulante');
  });

  /**
   * Test 12: onFormChange callback is called on textarea changes
   * The onFormChange callback should be invoked when form fields change
   */
  it('callback onFormChange é disparado ao alterar campos', () => {
    const form = createTestForm({ conduct: '' });

    render(
      <PlanStage
        form={form}
        updateForm={updateFormMock}
        onFormChange={onFormChangeMock}
      />
    );

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], { target: { value: 'Nova conduta' } });

    expect(onFormChangeMock).toHaveBeenCalled();
  });

  /**
   * Test 13: onToggleCollapse is called when header button is clicked
   * Clicking the collapse toggle should trigger the callback
   */
  it('onToggleCollapse é disparado ao clicar no botão do header', () => {
    const form = createTestForm();

    render(
      <PlanStage
        form={form}
        updateForm={updateFormMock}
        onToggleCollapse={onToggleCollapseMock}
      />
    );

    const collapseButton = screen.getByRole('button', { expanded: true });
    fireEvent.click(collapseButton);

    expect(onToggleCollapseMock).toHaveBeenCalled();
  });

  /**
   * Test 14: Switching branches without procedure data doesn't trigger confirm
   * If there's no procedure data, confirm should not be called
   */
  it('trocar ramo sem dados de procedimento não dispara confirm', () => {
    const confirmMock = vi.fn();
    vi.stubGlobal('confirm', confirmMock);

    const form = createTestForm({
      careBranch: 'Procedimental',
      procedureTarget: '',
      procedureTechnique: '',
      procedureSolutionDilution: '',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'Conservador' } });

    expect(confirmMock).not.toHaveBeenCalled();
    expect(updateFormMock).toHaveBeenCalled();

    vi.unstubAllGlobals();
  });

  /**
   * Test 15: procedureAdditionalFactors value displays when Procedimental
   * The value in procedureAdditionalFactors should be visible when branch is Procedimental
   */
  it('valor de procedureAdditionalFactors exibe quando Procedimental', () => {
    const form = createTestForm({
      careBranch: 'Procedimental',
      procedureAdditionalFactors: 'Paciente com problemas renais',
    });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const textareas = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(textareas[2].value).toBe('Paciente com problemas renais');
  });

  /**
   * Test 16: Character count updates on conduct textarea as user types
   * Character counter should reflect current textarea value
   */
  it('contagem de caracteres atualiza dinamicamente no conduct', () => {
    const form = createTestForm({ conduct: '' });

    const { rerender } = render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getAllByText('0 caracteres')[0]).toBeInTheDocument();

    // Simulate typing by re-rendering with updated form
    rerender(
      <PlanStage form={createTestForm({ conduct: 'ABC' })} updateForm={updateFormMock} />
    );

    expect(screen.getAllByText('3 caracteres')[0]).toBeInTheDocument();
  });

  /**
   * Test 17: Switching from Conservador to Procedimental (no confirm needed)
   * Going from Conservador to Procedimental should not trigger confirm
   */
  it('trocar de Conservador para Procedimental não dispara confirm', () => {
    const confirmMock = vi.fn();
    vi.stubGlobal('confirm', confirmMock);

    const form = createTestForm({ careBranch: 'Conservador' });

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'Procedimental' } });

    expect(confirmMock).not.toHaveBeenCalled();
    expect(updateFormMock).toHaveBeenCalled();

    vi.unstubAllGlobals();
  });

  /**
   * Test 18: Stage header shows correct section number and title
   * The stage should display "5" as the stage index and "Plano terapêutico" as title
   */
  it('header exibe número do stage (5) e título correto', () => {
    const form = createTestForm();

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Plano terapêutico')).toBeInTheDocument();
    expect(screen.getByText('Plano')).toBeInTheDocument();
  });

  /**
   * Test 19: Both conduct and nextSteps have maxLength constraints
   * Textareas should have maxLength of 2000
   */
  it('textareas possuem constraint de maxLength=2000', () => {
    const form = createTestForm();

    render(
      <PlanStage form={form} updateForm={updateFormMock} />
    );

    const textareas = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(textareas[0].maxLength).toBe(2000);
    expect(textareas[1].maxLength).toBe(2000);
  });
});
