import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ContextStage } from '../../components/stages/ContextStage';
import {
  createTestForm,
  createUpdateFormMock,
  createOnFormChangeMock,
  createOnToggleCollapseMock,
  getUpdateCall,
} from './stageTestHelpers';

describe('ContextStage', () => {
  describe('Rendering', () => {
    it('renders all form fields', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      // Patient name field
      expect(screen.getByPlaceholderText('Nome do paciente')).toBeInTheDocument();

      // Birth date field
      expect(screen.getByDisplayValue('2026-03-26')).toBeInTheDocument();

      // Contact field
      expect(screen.getByPlaceholderText('Ex: (11) 98765-4321')).toBeInTheDocument();

      // Appointment date field
      const dateInputs = screen.getAllByDisplayValue('2026-03-26');
      expect(dateInputs.length).toBeGreaterThan(0);

      // Visit time field
      expect(screen.getByDisplayValue('14:00')).toBeInTheDocument();

      // Visit type select
      expect(screen.getByDisplayValue('Selecione')).toBeInTheDocument();

      // Professional name field
      expect(screen.getByPlaceholderText('Ex: Dra. Maria Silva')).toBeInTheDocument();
    });

    it('displays the stage header with correct title and index', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('Contexto da visita')).toBeInTheDocument();
      expect(screen.getByText('Contexto')).toBeInTheDocument();
    });

    it('renders the section with correct className', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { container } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const section = container.querySelector('#attendance-stage-context');
      expect(section).toHaveClass('form-section', 'form-stage', 'stage-context');
    });
  });

  describe('Required field indicator', () => {
    it('shows asterisk on patientName field indicating it is required', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const requiredMark = screen.getByTitle('Obrigatório');
      expect(requiredMark).toBeInTheDocument();
      expect(requiredMark).toHaveClass('required-mark');
      expect(requiredMark.textContent).toBe('*');
    });

    it('patient name input has aria-required attribute', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const patientInput = screen.getByPlaceholderText('Nome do paciente');
      expect(patientInput).toHaveAttribute('aria-required', 'true');
      expect(patientInput).toHaveAttribute('required');
    });
  });

  describe('Form input changes', () => {
    it('calls updateForm with correct key/value when patientName changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const patientInput = screen.getByPlaceholderText('Nome do paciente');
      fireEvent.change(patientInput, { target: { value: 'João Silva' } });

      expect(updateForm).toHaveBeenCalledWith('patientName', 'João Silva');
    });

    it('calls updateForm with correct key/value when patientBirthDate changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const birthDateInput = screen.getByLabelText('Nascimento');
      fireEvent.change(birthDateInput, { target: { value: '1990-05-15' } });

      expect(updateForm).toHaveBeenCalledWith('patientBirthDate', '1990-05-15');
    });

    it('calls updateForm with correct key/value when patientContact changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const contactInput = screen.getByPlaceholderText('Ex: (11) 98765-4321');
      fireEvent.change(contactInput, { target: { value: '(11) 98765-4321' } });

      expect(updateForm).toHaveBeenCalledWith('patientContact', '(11) 98765-4321');
    });

    it('calls updateForm with correct key/value when appointmentDate changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const appointmentDateInput = screen.getByLabelText('Data');
      fireEvent.change(appointmentDateInput, { target: { value: '2026-03-27' } });

      expect(updateForm).toHaveBeenCalledWith('appointmentDate', '2026-03-27');
    });

    it('calls updateForm with correct key/value when visitTime changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const timeInput = screen.getByDisplayValue('14:00');
      fireEvent.change(timeInput, { target: { value: '15:30' } });

      expect(updateForm).toHaveBeenCalledWith('visitTime', '15:30');
    });

    it('calls updateForm with correct key/value when visitType select changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const visitTypeSelect = screen.getByDisplayValue('Selecione');
      fireEvent.change(visitTypeSelect, { target: { value: 'Retorno' } });

      expect(updateForm).toHaveBeenCalledWith('visitType', 'Retorno');
    });

    it('calls updateForm with correct key/value when professionalName changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const professionalInput = screen.getByPlaceholderText('Ex: Dra. Maria Silva');
      fireEvent.change(professionalInput, { target: { value: 'Dr. João Santos' } });

      expect(updateForm).toHaveBeenCalledWith('professionalName', 'Dr. João Santos');
    });
  });

  describe('Collapsed state', () => {
    it('hides form content when collapsed is true', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { container } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={true}
        />
      );

      const contentDiv = container.querySelector('#stage-content-0');
      expect(contentDiv).not.toBeInTheDocument();
    });

    it('shows form content when collapsed is false', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { container } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const contentDiv = container.querySelector('#stage-content-0');
      expect(contentDiv).toBeInTheDocument();
    });

    it('defaults to showing content when collapsed prop is not provided', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { container } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
        />
      );

      const contentDiv = container.querySelector('#stage-content-0');
      expect(contentDiv).toBeInTheDocument();
    });
  });

  describe('Toggle collapse button', () => {
    it('renders toggle button with correct aria attributes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const toggleButton = screen.getByRole('button', { name: /Contexto/i });
      expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
      expect(toggleButton).toHaveAttribute('aria-controls', 'stage-content-0');
    });

    it('fires onToggleCollapse when header button is clicked', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();
      const onToggleCollapse = createOnToggleCollapseMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
          onToggleCollapse={onToggleCollapse}
        />
      );

      const toggleButton = screen.getByRole('button', { name: /Contexto/i });
      fireEvent.click(toggleButton);

      expect(onToggleCollapse).toHaveBeenCalledTimes(1);
    });

    it('updates aria-expanded when collapsed state changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { rerender } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      let toggleButton = screen.getByRole('button', { name: /Contexto/i });
      expect(toggleButton).toHaveAttribute('aria-expanded', 'true');

      rerender(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={true}
        />
      );

      toggleButton = screen.getByRole('button', { name: /Contexto/i });
      expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    });

    it('toggles collapse indicator visual state', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { container, rerender } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      let indicator = container.querySelector('.stage-collapse-indicator');
      expect(indicator).not.toHaveClass('collapsed');

      rerender(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={true}
        />
      );

      indicator = container.querySelector('.stage-collapse-indicator');
      expect(indicator).toHaveClass('collapsed');
    });
  });

  describe('onFormChange callback', () => {
    it('calls onFormChange when patientName input changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();
      const onFormChange = createOnFormChangeMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
          onFormChange={onFormChange}
        />
      );

      const patientInput = screen.getByPlaceholderText('Nome do paciente');
      fireEvent.change(patientInput, { target: { value: 'Maria Silva' } });

      expect(onFormChange).toHaveBeenCalledTimes(1);
    });

    it('calls onFormChange when any field changes', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();
      const onFormChange = createOnFormChangeMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
          onFormChange={onFormChange}
        />
      );

      const patientInput = screen.getByPlaceholderText('Nome do paciente');
      const contactInput = screen.getByPlaceholderText('Ex: (11) 98765-4321');
      const professionalInput = screen.getByPlaceholderText('Ex: Dra. Maria Silva');

      fireEvent.change(patientInput, { target: { value: 'João' } });
      fireEvent.change(contactInput, { target: { value: '123456' } });
      fireEvent.change(professionalInput, { target: { value: 'Dr. Silva' } });

      expect(onFormChange).toHaveBeenCalledTimes(3);
    });

    it('does not fail if onFormChange is not provided', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const patientInput = screen.getByPlaceholderText('Nome do paciente');
      fireEvent.change(patientInput, { target: { value: 'Maria' } });

      expect(updateForm).toHaveBeenCalled();
    });
  });

  describe('Form value display', () => {
    it('displays patientName value from form', () => {
      const form = createTestForm({ patientName: 'João Silva' });
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const patientInput = screen.getByDisplayValue('João Silva');
      expect(patientInput).toBeInTheDocument();
    });

    it('displays patientBirthDate value from form', () => {
      const form = createTestForm({ patientBirthDate: '1985-03-15' });
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const birthDateInput = screen.getByDisplayValue('1985-03-15');
      expect(birthDateInput).toBeInTheDocument();
    });

    it('displays patientContact value from form', () => {
      const form = createTestForm({ patientContact: '(11) 91234-5678' });
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const contactInput = screen.getByDisplayValue('(11) 91234-5678');
      expect(contactInput).toBeInTheDocument();
    });

    it('displays visitTime value from form', () => {
      const form = createTestForm({ visitTime: '16:45' });
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const timeInput = screen.getByDisplayValue('16:45');
      expect(timeInput).toBeInTheDocument();
    });

    it('displays professionalName value from form', () => {
      const form = createTestForm({ professionalName: 'Dra. Ana Costa' });
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const professionalInput = screen.getByDisplayValue('Dra. Ana Costa');
      expect(professionalInput).toBeInTheDocument();
    });

    it('displays visitType value from form', () => {
      const form = createTestForm({ visitType: 'Retorno' });
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const visitTypeSelect = screen.getByDisplayValue('Retorno');
      expect(visitTypeSelect).toBeInTheDocument();
    });

    it('displays all visit type options', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      expect(screen.getByRole('option', { name: 'Selecione' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Primeira consulta' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Retorno' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Intercorrência' })).toBeInTheDocument();
    });

    it('updates displayed value when form prop changes', () => {
      const updateForm = createUpdateFormMock();

      const { rerender } = render(
        <ContextStage
          form={createTestForm({ patientName: 'First Name' })}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      let patientInput = screen.getByDisplayValue('First Name');
      expect(patientInput).toBeInTheDocument();

      rerender(
        <ContextStage
          form={createTestForm({ patientName: 'Second Name' })}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      patientInput = screen.getByDisplayValue('Second Name');
      expect(patientInput).toBeInTheDocument();
    });
  });

  describe('Integration: Multiple field changes', () => {
    it('handles rapid consecutive changes to different fields', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const patientInput = screen.getByPlaceholderText('Nome do paciente');
      const contactInput = screen.getByPlaceholderText('Ex: (11) 98765-4321');
      const professionalInput = screen.getByPlaceholderText('Ex: Dra. Maria Silva');

      fireEvent.change(patientInput, { target: { value: 'Patient A' } });
      fireEvent.change(contactInput, { target: { value: 'Contact A' } });
      fireEvent.change(professionalInput, { target: { value: 'Prof A' } });

      expect(updateForm).toHaveBeenCalledTimes(3);
      expect(getUpdateCall(updateForm, 0)).toEqual({
        key: 'patientName',
        value: 'Patient A',
      });
      expect(getUpdateCall(updateForm, 1)).toEqual({
        key: 'patientContact',
        value: 'Contact A',
      });
      expect(getUpdateCall(updateForm, 2)).toEqual({
        key: 'professionalName',
        value: 'Prof A',
      });
    });

    it('preserves other form fields when one field changes', () => {
      const form = createTestForm({
        patientName: 'John Doe',
        patientBirthDate: '1985-05-20',
        patientContact: '123456',
        appointmentDate: '2026-03-26',
        visitTime: '14:00',
        visitType: 'Retorno',
        professionalName: 'Dr. Smith',
      });
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      // All fields should display their values
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
      expect(screen.getByDisplayValue('1985-05-20')).toBeInTheDocument();
      expect(screen.getByDisplayValue('123456')).toBeInTheDocument();
      expect(screen.getByDisplayValue('14:00')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Retorno')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Dr. Smith')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has semantic form structure with proper labels', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { container } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const labels = container.querySelectorAll('label.field');
      expect(labels.length).toBeGreaterThan(0);
    });

    it('toggle button has type="button" to prevent form submission', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const toggleButton = screen.getByRole('button', { name: /Contexto/i });
      expect(toggleButton).toHaveAttribute('type', 'button');
    });

    it('uses proper input types for date and time fields', () => {
      const form = createTestForm();
      const updateForm = createUpdateFormMock();

      const { container } = render(
        <ContextStage
          form={form}
          updateForm={updateForm}
          collapsed={false}
        />
      );

      const dateInputs = container.querySelectorAll('input[type="date"]');
      const timeInputs = container.querySelectorAll('input[type="time"]');
      const textInputs = container.querySelectorAll('input[type="text"]');

      expect(dateInputs.length).toBe(2); // Birth date and appointment date
      expect(timeInputs.length).toBe(1); // Visit time
      expect(textInputs.length).toBeGreaterThan(0); // Patient name, contact, professional
    });
  });
});
