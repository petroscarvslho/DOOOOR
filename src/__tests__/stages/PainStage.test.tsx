import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PainStage } from '../../components/stages/PainStage';
import {
  createTestForm,
  createUpdateFormMock,
  createOnFormChangeMock,
  createUpdateScaleFieldMock,
} from './stageTestHelpers';

// Mock exameFisico data (dynamic import inside component)
vi.mock('../../data/exameFisico', () => ({
  exameFisicoTemplates: [
    { id: 'lombar', regiao: 'lombar', label: 'Coluna Lombar', normal: 'Exame lombar normal.', alterado: 'Exame lombar alterado.' },
    { id: 'cervical', regiao: 'cervical', label: 'Coluna Cervical', normal: 'Exame cervical normal.', alterado: 'Exame cervical alterado.' },
  ],
}));

describe('PainStage', () => {
  let updateForm: ReturnType<typeof createUpdateFormMock>;
  let onFormChange: ReturnType<typeof createOnFormChangeMock>;
  let updateScaleField: ReturnType<typeof createUpdateScaleFieldMock>;
  let onToggleCollapse: () => void;

  beforeEach(() => {
    updateForm = createUpdateFormMock();
    onFormChange = createOnFormChangeMock();
    updateScaleField = createUpdateScaleFieldMock();
    onToggleCollapse = vi.fn();
  });

  /** Helper to render PainStage with proper mocks. */
  function renderPain(formOverrides: Parameters<typeof createTestForm>[0] = {}, collapsed = false) {
    const form = createTestForm(formOverrides);
    return render(
      <PainStage
        form={form}
        updateForm={updateForm}
        updateScaleField={updateScaleField}
        onFormChange={onFormChange}
        onToggleCollapse={onToggleCollapse}
        collapsed={collapsed}
      />,
    );
  }

  // ─── Rendering ───────────────────────────────────────

  describe('Rendering', () => {
    it('renders stage header with index 2', () => {
      renderPain();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('Dor e impacto funcional')).toBeInTheDocument();
    });

    it('renders chiefComplaint with required indicator', () => {
      renderPain({ chiefComplaint: 'lombalgia' });
      const input = screen.getByDisplayValue('lombalgia');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-required', 'true');
    });

    it('renders painPrimaryLocation field', () => {
      renderPain({ painPrimaryLocation: 'coluna lombar' });
      expect(screen.getByDisplayValue('coluna lombar')).toBeInTheDocument();
    });

    it('renders NRS number input', () => {
      renderPain({ painScore: '7' });
      const input = screen.getByDisplayValue('7');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'number');
    });

    it('renders PEG scale inputs', () => {
      renderPain({ pegPainAverage: '8', pegEnjoyment: '6', pegGeneralActivity: '5' });
      expect(screen.getByDisplayValue('8')).toBeInTheDocument();
      expect(screen.getByDisplayValue('6')).toBeInTheDocument();
      expect(screen.getByDisplayValue('5')).toBeInTheDocument();
    });

    it('renders duration chips with correct labels', () => {
      renderPain();
      expect(screen.getByText('Horas a dias')).toBeInTheDocument();
      expect(screen.getByText('Até 6 semanas')).toBeInTheDocument();
      expect(screen.getByText('Mais de 3 meses')).toBeInTheDocument();
    });

    it('renders temporal classification chips', () => {
      renderPain();
      expect(screen.getByText('Aguda')).toBeInTheDocument();
      expect(screen.getByText('Subaguda')).toBeInTheDocument();
      expect(screen.getByText('Crônica')).toBeInTheDocument();
    });

    it('renders pattern chips', () => {
      renderPain();
      expect(screen.getByText('Contínua')).toBeInTheDocument();
      expect(screen.getByText('Intermitente')).toBeInTheDocument();
      expect(screen.getByText('Flutuante')).toBeInTheDocument();
    });

    it('renders onset chips', () => {
      renderPain();
      expect(screen.getByText('Súbito')).toBeInTheDocument();
      expect(screen.getByText('Progressivo')).toBeInTheDocument();
    });

    it('renders text fields (character, radiation, triggers, history)', () => {
      renderPain({
        painCharacter: 'queimante',
        painRadiation: 'perna direita',
        painTriggerRelief: 'piora sentado',
        currentHistory: 'paciente crônico',
      });
      expect(screen.getByDisplayValue('queimante')).toBeInTheDocument();
      expect(screen.getByDisplayValue('perna direita')).toBeInTheDocument();
      expect(screen.getByDisplayValue('piora sentado')).toBeInTheDocument();
      expect(screen.getByDisplayValue('paciente crônico')).toBeInTheDocument();
    });

    it('renders exam mode toggle (Normal / Alterado)', () => {
      renderPain();
      expect(screen.getByText('Normal')).toBeInTheDocument();
      expect(screen.getByText('Alterado')).toBeInTheDocument();
    });
  });

  // ─── Scale field updates ─────────────────────────────

  describe('Scale field updates', () => {
    it('calls updateScaleField when NRS changes', () => {
      renderPain({ painScore: '5' });
      const nrs = screen.getByDisplayValue('5');
      fireEvent.change(nrs, { target: { value: '8' } });
      expect(updateScaleField).toHaveBeenCalledWith('painScore', '8');
    });

    it('calls updateScaleField for PEG dor', () => {
      renderPain({ pegPainAverage: '3' });
      const input = screen.getByDisplayValue('3');
      fireEvent.change(input, { target: { value: '7' } });
      expect(updateScaleField).toHaveBeenCalledWith('pegPainAverage', '7');
    });

    it('calls updateScaleField for PEG prazer', () => {
      renderPain({ pegEnjoyment: '4' });
      const input = screen.getByDisplayValue('4');
      fireEvent.change(input, { target: { value: '9' } });
      expect(updateScaleField).toHaveBeenCalledWith('pegEnjoyment', '9');
    });

    it('calls updateScaleField for PEG atividade', () => {
      renderPain({ pegGeneralActivity: '2' });
      const input = screen.getByDisplayValue('2');
      fireEvent.change(input, { target: { value: '6' } });
      expect(updateScaleField).toHaveBeenCalledWith('pegGeneralActivity', '6');
    });
  });

  // ─── Chip interactions ───────────────────────────────

  describe('Chip interactions', () => {
    it('clicking duration chip calls updateForm', () => {
      renderPain();
      fireEvent.click(screen.getByText('Mais de 3 meses'));
      expect(updateForm).toHaveBeenCalledWith('painDuration', 'Mais de 3 meses');
    });

    it('clicking temporal classification chip calls updateForm', () => {
      renderPain();
      fireEvent.click(screen.getByText('Crônica'));
      expect(updateForm).toHaveBeenCalledWith('painTemporalClassification', 'Crônica');
    });

    it('clicking pattern chip calls updateForm', () => {
      renderPain();
      fireEvent.click(screen.getByText('Intermitente'));
      expect(updateForm).toHaveBeenCalledWith('painPattern', 'Intermitente');
    });

    it('clicking onset chip calls updateForm', () => {
      renderPain();
      fireEvent.click(screen.getByText('Súbito'));
      expect(updateForm).toHaveBeenCalledWith('painOnset', 'Súbito');
    });

    it('clicking active chip toggles it off (sets empty)', () => {
      renderPain({ painDuration: 'Mais de 3 meses' });
      fireEvent.click(screen.getByText('Mais de 3 meses'));
      expect(updateForm).toHaveBeenCalledWith('painDuration', '');
    });

    it('temporal classification hint shown when value set', () => {
      renderPain({ painTemporalClassification: 'Crônica' });
      expect(screen.getByText(/sensibilização central/i)).toBeInTheDocument();
    });
  });

  // ─── Text input interactions ─────────────────────────

  describe('Text input interactions', () => {
    it('painCharacter change fires updateForm + onFormChange', () => {
      renderPain({ painCharacter: 'pontada' });
      fireEvent.change(screen.getByDisplayValue('pontada'), { target: { value: 'queimação' } });
      expect(updateForm).toHaveBeenCalledWith('painCharacter', 'queimação');
      expect(onFormChange).toHaveBeenCalled();
    });

    it('painRadiation change fires updateForm', () => {
      renderPain({ painRadiation: 'glúteo' });
      fireEvent.change(screen.getByDisplayValue('glúteo'), { target: { value: 'perna esq' } });
      expect(updateForm).toHaveBeenCalledWith('painRadiation', 'perna esq');
    });

    it('painTriggerRelief change fires updateForm', () => {
      renderPain({ painTriggerRelief: 'repouso' });
      fireEvent.change(screen.getByDisplayValue('repouso'), { target: { value: 'movimento' } });
      expect(updateForm).toHaveBeenCalledWith('painTriggerRelief', 'movimento');
    });

    it('currentHistory change fires updateForm', () => {
      renderPain({ currentHistory: 'antigo' });
      fireEvent.change(screen.getByDisplayValue('antigo'), { target: { value: 'novo relato' } });
      expect(updateForm).toHaveBeenCalledWith('currentHistory', 'novo relato');
    });

    it('chiefComplaint change fires updateForm', () => {
      renderPain({ chiefComplaint: 'lombalgia' });
      fireEvent.change(screen.getByDisplayValue('lombalgia'), { target: { value: 'cervicalgia' } });
      expect(updateForm).toHaveBeenCalledWith('chiefComplaint', 'cervicalgia');
    });
  });

  // ─── Exam mode toggle ───────────────────────────────

  describe('Exam mode toggle', () => {
    it('clicking Normal calls updateForm with examMode normal', () => {
      renderPain({ examMode: 'alterado' });
      fireEvent.click(screen.getByText('Normal'));
      expect(updateForm).toHaveBeenCalledWith('examMode', 'normal');
    });

    it('clicking Alterado calls updateForm with examMode alterado', () => {
      renderPain({ examMode: 'normal' });
      fireEvent.click(screen.getByText('Alterado'));
      expect(updateForm).toHaveBeenCalledWith('examMode', 'alterado');
    });

    it('toggling mode with region selected auto-fills examDetails', async () => {
      renderPain({ examMode: 'normal', examRegion: 'lombar' });
      // Wait for exam templates to load
      await waitFor(() => {
        expect(screen.getByText(/Coluna Lombar/)).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Alterado'));
      expect(updateForm).toHaveBeenCalledWith('examMode', 'alterado');
      expect(updateForm).toHaveBeenCalledWith('examDetails', 'Exame lombar alterado.');
    });
  });

  // ─── Exam region selection ───────────────────────────

  describe('Exam region selection', () => {
    it('renders region options after async load', async () => {
      renderPain();
      await waitFor(() => {
        expect(screen.getByText(/Coluna Lombar/)).toBeInTheDocument();
        expect(screen.getByText(/Coluna Cervical/)).toBeInTheDocument();
      });
    });

    it('selecting a region calls updateForm with examRegion', async () => {
      renderPain();
      await waitFor(() => {
        expect(screen.getByText(/Coluna Lombar/)).toBeInTheDocument();
      });
      const select = screen.getByDisplayValue('Geral (template padrão)');
      fireEvent.change(select, { target: { value: 'lombar' } });
      expect(updateForm).toHaveBeenCalledWith('examRegion', 'lombar');
    });

    it('selecting a region auto-fills examDetails from template', async () => {
      renderPain({ examMode: 'normal' });
      await waitFor(() => {
        expect(screen.getByText(/Coluna Lombar/)).toBeInTheDocument();
      });
      const select = screen.getByDisplayValue('Geral (template padrão)');
      fireEvent.change(select, { target: { value: 'lombar' } });
      expect(updateForm).toHaveBeenCalledWith('examDetails', 'Exame lombar normal.');
    });
  });

  // ─── Collapsed state ─────────────────────────────────

  describe('Collapsed state', () => {
    it('hides content when collapsed=true', () => {
      renderPain({ chiefComplaint: 'teste' }, true);
      expect(screen.queryByDisplayValue('teste')).not.toBeInTheDocument();
    });

    it('shows content when collapsed=false', () => {
      renderPain({ chiefComplaint: 'teste' }, false);
      expect(screen.getByDisplayValue('teste')).toBeInTheDocument();
    });

    it('fires onToggleCollapse when header is clicked', () => {
      renderPain();
      const header = screen.getByRole('button', { name: /Dor e impacto funcional/i });
      fireEvent.click(header);
      expect(onToggleCollapse).toHaveBeenCalled();
    });

    it('aria-expanded reflects collapsed state', () => {
      renderPain({}, true);
      const header = screen.getByRole('button', { name: /Dor e impacto funcional/i });
      expect(header).toHaveAttribute('aria-expanded', 'false');
    });
  });

  // ─── Integration ─────────────────────────────────────

  describe('Integration', () => {
    it('onFormChange fires on text input change', () => {
      renderPain({ painCharacter: 'X' });
      fireEvent.change(screen.getByDisplayValue('X'), { target: { value: 'Y' } });
      expect(onFormChange).toHaveBeenCalledTimes(1);
    });

    it('onFormChange fires on chip click', () => {
      renderPain();
      fireEvent.click(screen.getByText('Crônica'));
      expect(onFormChange).toHaveBeenCalled();
    });

    it('onFormChange fires on scale change', () => {
      renderPain({ painScore: '3' });
      fireEvent.change(screen.getByDisplayValue('3'), { target: { value: '7' } });
      expect(onFormChange).toHaveBeenCalled();
    });
  });
});
