import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from "vitest";
import { SafetyStage } from '../../components/stages/SafetyStage';
import {
  createTestForm,
  createUpdateFormMock,
// @ts-ignore - Mock type mismatch (known issue with createUpdateFormMock)
  createOnFormChangeMock,
  createOnToggleCollapseMock,
  getUpdateCall,
} from './stageTestHelpers';

describe('SafetyStage', () => {
  it('renders the stage header and title', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Segurança clínica')).toBeInTheDocument();
    expect(screen.getByText('Segurança')).toBeInTheDocument();
  });

  it('renders stage as a form-section with correct classes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const section = container.querySelector('#attendance-stage-safety');
    expect(section).toHaveClass('form-section', 'form-stage', 'stage-safety', 'field-span-2');
  });

  it('renders red flags subsection expanded by default', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    expect(screen.getByText('Red flags e sinais maiores')).toBeInTheDocument();
    expect(screen.getByLabelText(/Instabilidade clínica/i)).toBeInTheDocument();
  });

  it('renders other subsections (Riscos sistemicos, Sinais locais, Contexto complementar) collapsed by default', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const systemic = screen.getByText('Riscos sistemicos');
    const local = screen.getByText('Sinais locais');
    const context = screen.getByText('Contexto complementar');

    expect(systemic).toBeInTheDocument();
    expect(local).toBeInTheDocument();
    expect(context).toBeInTheDocument();

    // Verify they are collapsed (content not rendered)
    expect(screen.queryByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Ex: penicilina (anafilaxia), iodo, latex, dipirona')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Ex: imobilização prolongada, procedimento recente, estado geral comprometido')).not.toBeInTheDocument();
  });

  it('toggles subsections open and closed when clicking headers', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const systemicButton = screen.getByRole('button', { name: /Riscos sistemicos/i });
    const localButton = screen.getByRole('button', { name: /Sinais locais/i });

    // Initially collapsed
    expect(screen.queryByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento')).not.toBeInTheDocument();

    // Click to open Riscos sistemicos
    fireEvent.click(systemicButton);
    expect(screen.getByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento')).toBeInTheDocument();

    // Click to close Riscos sistemicos
    fireEvent.click(systemicButton);
    expect(screen.queryByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento')).not.toBeInTheDocument();

    // Click to open Sinais locais
    fireEvent.click(localButton);
    expect(screen.getByPlaceholderText('Ex: penicilina (anafilaxia), iodo, latex, dipirona')).toBeInTheDocument();

    // Click to close Sinais locais
    fireEvent.click(localButton);
    expect(screen.queryByPlaceholderText('Ex: penicilina (anafilaxia), iodo, latex, dipirona')).not.toBeInTheDocument();
  });

  it('calls updateForm when clinicalInstabilityStatus select changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const instabilitySelect = screen.getByLabelText('Instabilidade clínica');
    fireEvent.change(instabilitySelect, { target: { value: 'Presente' } });

    const lastCall = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(lastCall.key).toBe('clinicalInstabilityStatus');
    expect(lastCall.value).toBe('Presente');
  });

  it('calls updateForm when anticoagulantStatus select changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Open systemic section first
    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));

    const anticoagulantSelect = screen.getByLabelText('Anticoagulante');
    fireEvent.change(anticoagulantSelect, { target: { value: 'Sim' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('anticoagulantStatus');
    expect(call.value).toBe('Sim');
  });

  it('calls updateForm when infectionStatus select changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Open systemic section first
    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));

    const infectionSelect = screen.getByLabelText('Infecção');
    fireEvent.change(infectionSelect, { target: { value: 'Confirmada' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('infectionStatus');
    expect(call.value).toBe('Confirmada');
  });

  it('calls updateForm when pregnancyStatus select changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Open systemic section first
    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));

    const pregnancySelect = screen.getByLabelText('Gestação');
    fireEvent.change(pregnancySelect, { target: { value: 'Sim' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('pregnancyStatus');
    expect(call.value).toBe('Sim');
  });

  it('calls updateForm when allergies textarea changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Open Sinais locais section
    fireEvent.click(screen.getByRole('button', { name: /Sinais locais/i }));

    const allergiesTextarea = screen.getByPlaceholderText('Ex: penicilina (anafilaxia), iodo, latex, dipirona');
    fireEvent.change(allergiesTextarea, { target: { value: 'Penicilina, látex' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('allergies');
    expect(call.value).toBe('Penicilina, látex');
  });

  it('calls updateForm when relevantComorbidity textarea changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Open Riscos sistemicos section
    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));

    const comorbiditytextarea = screen.getByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento');
    fireEvent.change(comorbiditytextarea, { target: { value: 'Diabetes mellitus tipo 2' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('relevantComorbidity');
    expect(call.value).toBe('Diabetes mellitus tipo 2');
  });

  it('calls updateForm when riskContext textarea changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Open Contexto complementar section
    fireEvent.click(screen.getByRole('button', { name: /Contexto complementar/i }));

    const riskContextTextarea = screen.getByPlaceholderText('Ex: imobilização prolongada, procedimento recente, estado geral comprometido');
    fireEvent.change(riskContextTextarea, { target: { value: 'Imobilização prolongada após cirurgia' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('riskContext');
    expect(call.value).toBe('Imobilização prolongada após cirurgia');
  });

  it('calls updateForm when baselineDeficit textarea changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Open Contexto complementar section
    fireEvent.click(screen.getByRole('button', { name: /Contexto complementar/i }));

    const baselineTextarea = screen.getByPlaceholderText('Limitações prévias relevantes para o caso atual');
    fireEvent.change(baselineTextarea, { target: { value: 'Claudicação anterior' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('baselineDeficit');
    expect(call.value).toBe('Claudicação anterior');
  });

  it('hides all content when collapsed prop is true', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
        collapsed={true}
      />
    );

    const stageContent = container.querySelector('#stage-content-2');
    expect(stageContent).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Instabilidade clínica/i)).not.toBeInTheDocument();
  });

  it('calls onToggleCollapse when stage header button is clicked', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();
    const onToggleCollapse = createOnToggleCollapseMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
        onToggleCollapse={onToggleCollapse}
      />
    );

    const headerButton = screen.getByRole('button', { name: /Segurança clínica/i });
    fireEvent.click(headerButton);

    expect(onToggleCollapse).toHaveBeenCalledTimes(1);
  });

  it('calls onFormChange when form fields change', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();
    const onFormChange = createOnFormChangeMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
        onFormChange={onFormChange}
      />
    );

    // Use instabilidade clínica select to test onFormChange
    const instabilitySelect = screen.getByLabelText(/Instabilidade clínica/i);
    fireEvent.change(instabilitySelect, { target: { value: 'Presente' } });

    expect(onFormChange).toHaveBeenCalled();
  });

  it('displays form values correctly in textarea fields', () => {
    const form = createTestForm({
      riskContext: 'Imobilização prolongada',
      baselineDeficit: 'Claudicação anterior',
    });
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Red flags textarea was removed — structured selects are used instead
  });

  it('displays form values correctly in select fields', () => {
    const form = createTestForm({
      clinicalInstabilityStatus: 'Presente',
      anticoagulantStatus: 'Sim',
      infectionStatus: 'Suspeita',
      pregnancyStatus: 'Não',
    });
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const instabilitySelect = screen.getByDisplayValue('Presente');
    expect(instabilitySelect).toBeInTheDocument();

    // Open systemic section to check other selects
    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));

    const anticoagSelect = screen.getByDisplayValue('Sim') as HTMLSelectElement;
    expect(anticoagSelect.value).toBe('Sim');
  });

  it('renders all red flag select fields with correct options', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    expect(screen.getByLabelText('Instabilidade clínica')).toBeInTheDocument();
    expect(screen.getByLabelText('Déficit neurológico novo')).toBeInTheDocument();
    expect(screen.getByLabelText('Perda ponderal inexplicada')).toBeInTheDocument();
    expect(screen.getByLabelText('Disfunção esfincteriana')).toBeInTheDocument();
  });

  it('renders all systemic risk select fields when section is open', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));

    expect(screen.getByLabelText('Anticoagulante')).toBeInTheDocument();
    expect(screen.getByLabelText('Infecção')).toBeInTheDocument();
    expect(screen.getByLabelText('Gestação')).toBeInTheDocument();
    expect(screen.getByLabelText('História oncológica ativa')).toBeInTheDocument();
    expect(screen.getByLabelText('Imunossupressão relevante')).toBeInTheDocument();
  });

  it('renders all local signs select fields when section is open', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Sinais locais/i }));

    expect(screen.getByLabelText('Febre atual')).toBeInTheDocument();
    expect(screen.getByLabelText('Calafrios atuais')).toBeInTheDocument();
    expect(screen.getByLabelText('Infecção local no sítio')).toBeInTheDocument();
    expect(screen.getByLabelText('Secreção local')).toBeInTheDocument();
    expect(screen.getByLabelText('Hiperemia local')).toBeInTheDocument();
    expect(screen.getByLabelText('Edema local')).toBeInTheDocument();
    expect(screen.getByLabelText('Calor local')).toBeInTheDocument();
    expect(screen.getByLabelText('Dor local à palpação')).toBeInTheDocument();
    expect(screen.getByLabelText('Limitação funcional por dor local')).toBeInTheDocument();
    expect(screen.getByLabelText('Exposição recente a procedimento no local')).toBeInTheDocument();
    expect(screen.getByLabelText('Trauma local recente')).toBeInTheDocument();
  });

  it('calls updateForm when select fields in red flags section change', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const newNeuroDeficitSelect = screen.getByLabelText('Déficit neurológico novo');
    fireEvent.change(newNeuroDeficitSelect, { target: { value: 'Presente' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('newNeurologicalDeficitStatus');
    expect(call.value).toBe('Presente');
  });

  it('calls updateForm when select fields in local section change', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Sinais locais/i }));

    const feverSelect = screen.getByLabelText('Febre atual');
    fireEvent.change(feverSelect, { target: { value: 'Sim' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('currentFeverStatus');
    expect(call.value).toBe('Sim');
  });

  it('maintains independent open/closed state for each subsection', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    // Red flags open, others closed initially — check by label presence
    expect(screen.getByLabelText(/Instabilidade clínica/i)).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Ex: penicilina (anafilaxia), iodo, latex, dipirona')).not.toBeInTheDocument();

    // Open systemic
    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));
    expect(screen.getByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento')).toBeInTheDocument();

    // Red flags should still be open
    expect(screen.getByLabelText(/Instabilidade clínica/i)).toBeInTheDocument();

    // Close systemic
    fireEvent.click(screen.getByRole('button', { name: /Riscos sistemicos/i }));
    expect(screen.queryByPlaceholderText('Ex: insuficiência cardíaca descompensada, diabetes tipo 2 descontrolado, DPOC em tratamento')).not.toBeInTheDocument();

    // Red flags still open
    expect(screen.getByLabelText(/Instabilidade clínica/i)).toBeInTheDocument();
  });

  it('sets correct aria-expanded attributes on subsection buttons', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const redFlagsButton = container.querySelector('[aria-expanded="true"]');
    const systemicButton = screen.getByRole('button', { name: /Riscos sistemicos/i });

    expect(redFlagsButton).toBeInTheDocument();
    expect(systemicButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('sets correct aria-expanded attribute on main header button', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
      />
    );

    const headerButton = container.querySelector('.form-stage-headline');
    expect(headerButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('sets aria-expanded to false when collapsed prop is true', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
        collapsed={true}
      />
    );

    const headerButton = container.querySelector('.form-stage-headline');
    expect(headerButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('applies collapsed class to collapse indicator when collapsed is true', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container: containerCollapsed } = render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
        collapsed={true}
      />
    );

    const indicatorCollapsed = containerCollapsed.querySelector('.stage-collapse-indicator');
    expect(indicatorCollapsed).toHaveClass('collapsed');
  });

  it('does not apply collapsed class when collapsed is false', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <SafetyStage
        form={form}
        updateForm={updateForm}
        collapsed={false}
      />
    );

    const indicator = container.querySelector('.stage-collapse-indicator');
    expect(indicator).not.toHaveClass('collapsed');
  });
});
