import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ClosingStage } from '../../components/stages/ClosingStage';
import {
  createTestForm,
  createUpdateFormMock,
  createOnFormChangeMock,
  createOnToggleCollapseMock,
  getUpdateCall,
} from './stageTestHelpers';

describe('ClosingStage', () => {
  it('renders core fields: visitMinimumRecordStatus, finalStatus, dischargeGuidance', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    expect(screen.getByLabelText('Registro mínimo da visita')).toBeInTheDocument();
    expect(screen.getByLabelText('Status final')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação')).toBeInTheDocument();
  });

  it('renders stage header with correct index and title', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('Encerramento')).toBeInTheDocument();
    expect(screen.getByText('Alta / encerramento')).toBeInTheDocument();
  });

  it('renders stage as a form-section with correct classes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const section = container.querySelector('#attendance-stage-closing');
    expect(section).toHaveClass('form-section', 'form-stage', 'stage-closing', 'field-span-2');
  });

  it('displays character count on dischargeGuidance textarea', () => {
    const form = createTestForm({
      dischargeGuidance: 'Repouso relativo por 7 dias',
    });
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const charCountDiv = container.querySelector('.textarea-char-count');
    expect(charCountDiv?.textContent).toBe('27 caracteres');
  });

  it('updates character count when dischargeGuidance changes', () => {
    const form1 = createTestForm({
      dischargeGuidance: '',
    });
    const updateForm = createUpdateFormMock();

    const { container, rerender } = render(
      <ClosingStage
        form={form1}
        updateForm={updateForm}
      />
    );

    let charCountDiv = container.querySelector('.textarea-char-count');
    expect(charCountDiv?.textContent).toBe('0 caracteres');

    const form2 = createTestForm({
      dischargeGuidance: 'Test text',
    });

    rerender(
      <ClosingStage
        form={form2}
        updateForm={updateForm}
      />
    );

    charCountDiv = container.querySelector('.textarea-char-count');
    expect(charCountDiv?.textContent).toBe('9 caracteres');
  });

  it('renders procedureDischargeChecklistStatus only when procedureBranchActive is true', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    expect(screen.getByLabelText('Checklist de alta procedimental')).toBeInTheDocument();
  });

  it('hides procedureDischargeChecklistStatus when procedureBranchActive is false', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={false}
      />
    );

    expect(screen.queryByLabelText('Checklist de alta procedimental')).not.toBeInTheDocument();
  });

  it('hides procedureDischargeChecklistStatus when procedureBranchActive is undefined', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    expect(screen.queryByLabelText('Checklist de alta procedimental')).not.toBeInTheDocument();
  });

  it('shows warning alert when procedureBranchActive is true and procedure checklists are incomplete', () => {
    const form = createTestForm({
      procedureChecklistStatus: 'Pendente',
      procedureMinimumDocumentationStatus: 'Pendente',
      procedureDischargeChecklistStatus: 'Pendente',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    expect(screen.getByText('Checklist pré-procedimento incompleto')).toBeInTheDocument();
    expect(screen.getByText('Documentação mínima incompleta')).toBeInTheDocument();
    expect(screen.getByText('Checklist de alta pós-procedimento incompleto')).toBeInTheDocument();
  });

  it('shows only relevant incomplete checklist warnings', () => {
    const form = createTestForm({
      procedureChecklistStatus: 'Conferido',
      procedureMinimumDocumentationStatus: 'Pendente',
      procedureDischargeChecklistStatus: 'Conferido',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    expect(screen.queryByText('Checklist pré-procedimento incompleto')).not.toBeInTheDocument();
    expect(screen.getByText('Documentação mínima incompleta')).toBeInTheDocument();
    expect(screen.queryByText('Checklist de alta pós-procedimento incompleto')).not.toBeInTheDocument();
  });

  it('does not show warning alert when all procedure checklists are Conferido', () => {
    const form = createTestForm({
      procedureChecklistStatus: 'Conferido',
      procedureMinimumDocumentationStatus: 'Conferido',
      procedureDischargeChecklistStatus: 'Conferido',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    expect(screen.queryByText('Checklist pré-procedimento incompleto')).not.toBeInTheDocument();
    expect(screen.queryByText('Documentação mínima incompleta')).not.toBeInTheDocument();
    expect(screen.queryByText('Checklist de alta pós-procedimento incompleto')).not.toBeInTheDocument();
  });

  it('does not show warning alert when procedureBranchActive is false', () => {
    const form = createTestForm({
      procedureChecklistStatus: 'Pendente',
      procedureMinimumDocumentationStatus: 'Pendente',
      procedureDischargeChecklistStatus: 'Pendente',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={false}
      />
    );

    expect(screen.queryByText('Checklist pré-procedimento incompleto')).not.toBeInTheDocument();
    expect(screen.queryByText('Documentação mínima incompleta')).not.toBeInTheDocument();
    expect(screen.queryByText('Checklist de alta pós-procedimento incompleto')).not.toBeInTheDocument();
  });

  it('does not show warning alert when procedureBranchActive is undefined', () => {
    const form = createTestForm({
      procedureChecklistStatus: 'Pendente',
      procedureMinimumDocumentationStatus: 'Pendente',
      procedureDischargeChecklistStatus: 'Pendente',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    expect(screen.queryByText('Checklist pré-procedimento incompleto')).not.toBeInTheDocument();
    expect(screen.queryByText('Documentação mínima incompleta')).not.toBeInTheDocument();
    expect(screen.queryByText('Checklist de alta pós-procedimento incompleto')).not.toBeInTheDocument();
  });

  it('calls updateForm when visitMinimumRecordStatus select changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const select = screen.getByLabelText('Registro mínimo da visita');
    fireEvent.change(select, { target: { value: 'Conferido' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('visitMinimumRecordStatus');
    expect(call.value).toBe('Conferido');
  });

  it('calls updateForm when finalStatus select changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const select = screen.getByLabelText('Status final');
    fireEvent.change(select, { target: { value: 'Alta com orientações' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('finalStatus');
    expect(call.value).toBe('Alta com orientações');
  });

  it('calls updateForm when procedureDischargeChecklistStatus select changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    const select = screen.getByLabelText('Checklist de alta procedimental');
    fireEvent.change(select, { target: { value: 'Conferido' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('procedureDischargeChecklistStatus');
    expect(call.value).toBe('Conferido');
  });

  it('calls updateForm when dischargeGuidance textarea changes', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const textarea = screen.getByPlaceholderText('Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação');
    fireEvent.change(textarea, { target: { value: 'Repouso relativo por 7 dias' } });

    const call = getUpdateCall(updateForm, updateForm.mock.calls.length - 1);
    expect(call.key).toBe('dischargeGuidance');
    expect(call.value).toBe('Repouso relativo por 7 dias');
  });

  it('hides all content when collapsed prop is true', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        collapsed={true}
      />
    );

    const stageContent = container.querySelector('#stage-content-6');
    expect(stageContent).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação')).not.toBeInTheDocument();
  });

  it('shows all content when collapsed prop is false', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        collapsed={false}
      />
    );

    expect(screen.getByLabelText('Registro mínimo da visita')).toBeInTheDocument();
    expect(screen.getByLabelText('Status final')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação')).toBeInTheDocument();
  });

  it('displays correct form values in select fields', () => {
    const form = createTestForm({
      visitMinimumRecordStatus: 'Conferido',
      finalStatus: 'Em acompanhamento',
      procedureDischargeChecklistStatus: 'Pendente',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    const visitSelect = screen.getByLabelText('Registro mínimo da visita') as HTMLSelectElement;
    expect(visitSelect.value).toBe('Conferido');

    const statusSelect = screen.getByLabelText('Status final') as HTMLSelectElement;
    expect(statusSelect.value).toBe('Em acompanhamento');

    const dischargeSelect = screen.getByLabelText('Checklist de alta procedimental') as HTMLSelectElement;
    expect(dischargeSelect.value).toBe('Pendente');
  });

  it('displays correct form value in dischargeGuidance textarea', () => {
    const form = createTestForm({
      dischargeGuidance: 'Retorno em 7 dias. Sinais de alerta: febre > 38°C, aumento de dor local.',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const textarea = screen.getByPlaceholderText('Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação') as HTMLTextAreaElement;
    expect(textarea.value).toBe('Retorno em 7 dias. Sinais de alerta: febre > 38°C, aumento de dor local.');
  });

  it('calls onToggleCollapse when stage header button is clicked', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();
    const onToggleCollapse = createOnToggleCollapseMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        onToggleCollapse={onToggleCollapse}
      />
    );

    const headerButton = screen.getByRole('button', { name: /Alta \/ encerramento/i });
    fireEvent.click(headerButton);

    expect(onToggleCollapse).toHaveBeenCalledTimes(1);
  });

  it('calls onFormChange when form fields change', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();
    const onFormChange = createOnFormChangeMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        onFormChange={onFormChange}
      />
    );

    const textarea = screen.getByPlaceholderText('Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação');
    fireEvent.change(textarea, { target: { value: 'Test' } });

    expect(onFormChange).toHaveBeenCalled();
  });

  it('calls onFormChange when select fields change', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();
    const onFormChange = createOnFormChangeMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        onFormChange={onFormChange}
      />
    );

    const select = screen.getByLabelText('Status final');
    fireEvent.change(select, { target: { value: 'Alta com orientações' } });

    expect(onFormChange).toHaveBeenCalled();
  });

  it('sets correct aria-expanded attribute on main header button', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <ClosingStage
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
      <ClosingStage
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

    const { container } = render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        collapsed={true}
      />
    );

    const indicator = container.querySelector('.stage-collapse-indicator');
    expect(indicator).toHaveClass('collapsed');
  });

  it('does not apply collapsed class when collapsed is false', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        collapsed={false}
      />
    );

    const indicator = container.querySelector('.stage-collapse-indicator');
    expect(indicator).not.toHaveClass('collapsed');
  });

  it('renders all finalStatus options', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const select = screen.getByLabelText('Status final') as HTMLSelectElement;
    const options = Array.from(select.options).map(o => o.value);

    expect(options).toContain('Alta com orientações');
    expect(options).toContain('Em acompanhamento');
    expect(options).toContain('Retorno programado');
    expect(options).toContain('Encaminhado');
  });

  it('renders warning alert with correct aria-live and role attributes', () => {
    const form = createTestForm({
      procedureChecklistStatus: 'Pendente',
      procedureMinimumDocumentationStatus: 'Pendente',
      procedureDischargeChecklistStatus: 'Pendente',
    });
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    const warningAlert = container.querySelector('[role="alert"]');
    expect(warningAlert).toHaveAttribute('aria-live', 'assertive');
  });

  it('renders warning icons in alert messages', () => {
    const form = createTestForm({
      procedureChecklistStatus: 'Pendente',
    });
    const updateForm = createUpdateFormMock();

    const { container } = render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
        procedureBranchActive={true}
      />
    );

    const warningIcons = container.querySelectorAll('.warning-icon');
    expect(warningIcons.length).toBeGreaterThan(0);
  });

  it('handles maxLength constraint on dischargeGuidance textarea', () => {
    const form = createTestForm();
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const textarea = screen.getByPlaceholderText('Ex: repouso relativo por 48h, evitar levantar peso, sinais de alerta: febre, dormência progressiva; retorno em 7 dias para reavaliação') as HTMLTextAreaElement;
    expect(textarea.maxLength).toBe(2000);
  });

  it('renders select with correct initial empty option', () => {
    const form = createTestForm({
      visitMinimumRecordStatus: '',
    });
    const updateForm = createUpdateFormMock();

    render(
      <ClosingStage
        form={form}
        updateForm={updateForm}
      />
    );

    const select = screen.getByLabelText('Registro mínimo da visita') as HTMLSelectElement;
    expect(select.value).toBe('');
    expect(select.options[0].text).toBe('Selecione');
  });

  it('properly isolates warning state between procedure and non-procedure branches', () => {
    const formProcedure = createTestForm({
      procedureChecklistStatus: 'Pendente',
    });
    const formNonProcedure = createTestForm();
    const updateForm1 = createUpdateFormMock();
    const updateForm2 = createUpdateFormMock();

    const { rerender } = render(
      <ClosingStage
        form={formProcedure}
        updateForm={updateForm1}
        procedureBranchActive={true}
      />
    );

    expect(screen.getByText('Checklist pré-procedimento incompleto')).toBeInTheDocument();

    rerender(
      <ClosingStage
        form={formNonProcedure}
        updateForm={updateForm2}
        procedureBranchActive={false}
      />
    );

    expect(screen.queryByText('Checklist pré-procedimento incompleto')).not.toBeInTheDocument();
  });
});
