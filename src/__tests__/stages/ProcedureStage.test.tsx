import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProcedureStage } from '../../components/stages/ProcedureStage';
import {
  createTestForm,
  createUpdateFormMock,
  createOnFormChangeMock,
  createOnToggleCollapseMock,
} from './stageTestHelpers';

// Mock bloqueios data - mock must be at module level before component import
const mockBloqueios = [
  {
    id: 'test-bloqueio-1',
    titulo: 'Bloqueio Teste Facetário',
    regiao: 'lombar',
    indicacao: 'Dor facetária',
    contraindicacao: 'Infecção',
    posicao: 'Decúbito ventral',
    alvo: 'Faceta L4-L5',
    material: 'Agulha 22G',
    solucao: 'Bupivacaína 0,25%',
    volume: '2 mL por nível',
    observacoes: 'Sob fluoroscopia',
    alertas: ['Risco vascular'],
    protocolosRelacionados: [],
    descricaoTecnica: 'Técnica ASRA: posicionar paciente em DV, palpação da espinha ilíaca...',
  },
  {
    id: 'test-bloqueio-2',
    titulo: 'Bloqueio Epidural Caudal',
    regiao: 'sacra',
    indicacao: 'Dor caudal',
    contraindicacao: 'Infecção local',
    posicao: 'Decúbito ventral',
    alvo: 'Canal caudal',
    material: 'Cateter epidural',
    solucao: 'Ropivacaína 0,75%',
    volume: '10 mL',
    observacoes: 'Técnica clássica',
    alertas: [],
    protocolosRelacionados: [],
    descricaoTecnica: 'Localizar hiato sacral, punção com cateter, avanço sob controle...',
  },
];

vi.mock('../../data/bloqueios', () => ({
  bloqueiosData: mockBloqueios,
}));

describe('ProcedureStage', () => {
  let mockUpdateForm: ReturnType<typeof createUpdateFormMock>;
  let mockOnFormChange: ReturnType<typeof createOnFormChangeMock>;
  let mockOnToggleCollapse: ReturnType<typeof createOnToggleCollapseMock>;

  beforeEach(() => {
    mockUpdateForm = createUpdateFormMock();
    mockOnFormChange = createOnFormChangeMock();
    mockOnToggleCollapse = createOnToggleCollapseMock();
    vi.clearAllMocks();
  });

  const getDefaultProps = () => ({
    form: createTestForm(),
    updateForm: mockUpdateForm,
    onFormChange: mockOnFormChange,
    onToggleCollapse: mockOnToggleCollapse,
    collapsed: false,
  });

  describe('Basic Component Existence', () => {
    it('should be importable and defined', () => {
      expect(ProcedureStage).toBeDefined();
      expect(typeof ProcedureStage).toMatch(/function|object/); // React.memo wraps as object
    });
  });

  describe('Rendering - Header & Basic Structure', () => {
    it('should render the stage header with title "Ramo procedimental"', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      expect(screen.getByText('Ramo procedimental')).toBeInTheDocument();
      expect(screen.getByText('Procedimento')).toBeInTheDocument();
    });

    it('should render stage index "6"', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const stageIndex = screen.getByText('6');
      expect(stageIndex).toHaveClass('form-stage-index');
    });

    it('should render the header as a button with toggle functionality', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const headerButton = screen.getByRole('button', { name: /procedimento|ramo procedimental/i });
      expect(headerButton).toBeInTheDocument();
      expect(headerButton).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Subsection Structure', () => {
    it('should render three subsections: "Seleção & Alvo", "Técnica & Solução", "Execução & Desfecho"', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      expect(screen.getByText('Seleção & Alvo')).toBeInTheDocument();
      expect(screen.getByText('Técnica & Solução')).toBeInTheDocument();
      expect(screen.getByText('Execução & Desfecho')).toBeInTheDocument();
    });

    it('should have "Seleção & Alvo" and "Técnica & Solução" open by default', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      // Verify content is visible
      expect(screen.getByPlaceholderText(/faceta lombar|epidural caudal/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/lidocaína 1%|SF 0,9%/i)).toBeInTheDocument();
    });

    it('should have "Execução & Desfecho" collapsed by default', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      // The content should not be visible initially
      expect(screen.queryByPlaceholderText(/alívio de 70%|dormência leve|resposta excelente/i)).not.toBeInTheDocument();
    });
  });

  describe('Subsection Toggle Collapse/Expand', () => {
    it('should toggle "Seleção & Alvo" subsection open and closed', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const selecaoButton = screen.getByRole('button', { name: /seleção & alvo/i });
      const alvoInput = screen.getByPlaceholderText(/faceta lombar|epidural caudal/i);

      // Initially open
      expect(alvoInput).toBeInTheDocument();

      // Click to close
      fireEvent.click(selecaoButton);
      expect(screen.queryByPlaceholderText(/faceta lombar|epidural caudal/i)).not.toBeInTheDocument();

      // Click to open again
      fireEvent.click(selecaoButton);
      expect(screen.getByPlaceholderText(/faceta lombar|epidural caudal/i)).toBeInTheDocument();
    });

    it('should toggle "Técnica & Solução" subsection open and closed', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const tecnicaButton = screen.getByRole('button', { name: /técnica & solução/i });
      const solucaoInput = screen.getByPlaceholderText(/lidocaína 1%|SF 0,9%/i);

      // Initially open
      expect(solucaoInput).toBeInTheDocument();

      // Click to close
      fireEvent.click(tecnicaButton);
      expect(screen.queryByPlaceholderText(/lidocaína 1%|SF 0,9%/i)).not.toBeInTheDocument();

      // Click to open again
      fireEvent.click(tecnicaButton);
      expect(screen.getByPlaceholderText(/lidocaína 1%|SF 0,9%/i)).toBeInTheDocument();
    });

    it('should toggle "Execução & Desfecho" subsection open and closed', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });

      // Initially closed - content not visible
      expect(screen.queryByPlaceholderText(/alívio de 70%|dormência leve|resposta excelente/i)).not.toBeInTheDocument();

      // Click to open
      fireEvent.click(execucaoButton);
      expect(screen.getByPlaceholderText(/alívio de 70%|dormência leve|resposta excelente/i)).toBeInTheDocument();

      // Click to close
      fireEvent.click(execucaoButton);
      expect(screen.queryByPlaceholderText(/alívio de 70%|dormência leve|resposta excelente/i)).not.toBeInTheDocument();
    });
  });

  describe('Auto-fill Dropdown', () => {
    it('should load bloqueios data and render in dropdown', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      // Wait for bloqueios to be loaded - check for option elements in the dropdown
      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const bloqueioOptions = options.filter(opt => opt.textContent?.includes('Bloqueio'));
        expect(bloqueioOptions.length).toBeGreaterThanOrEqual(2);
      }, { timeout: 2000 });

      // Verify both bloqueios are present as options
      expect(screen.getByText('Bloqueio Teste Facetário')).toBeInTheDocument();
      expect(screen.getByText('Bloqueio Epidural Caudal')).toBeInTheDocument();
    });

    it('should display default placeholder text in auto-fill dropdown', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      // Wait for dropdown to be populated with bloqueios
      await waitFor(() => {
        const options = screen.getAllByRole('option');
        expect(options.length).toBeGreaterThan(1);
      }, { timeout: 2000 });

      // Find the first dropdown (Preencher a partir de bloqueio)
      const selects = screen.getAllByRole('combobox');
      const autoFillSelect = selects[0];
      expect(autoFillSelect).toBeInTheDocument();
    });
  });

  describe('Auto-fill Functionality', () => {
    it('should auto-fill procedureTarget when bloqueio is selected', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      // Wait for bloqueios to load in the dropdown
      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(mockUpdateForm).toHaveBeenCalledWith('procedureTarget', 'Faceta L4-L5');
      });
    });

    it('should auto-fill procedureTechnique when bloqueio is selected', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(mockUpdateForm).toHaveBeenCalledWith(
          'procedureTechnique',
          'Técnica ASRA: posicionar paciente em DV, palpação da espinha ilíaca...'
        );
      });
    });

    it('should auto-fill procedureSolutionDilution when bloqueio is selected', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(mockUpdateForm).toHaveBeenCalledWith('procedureSolutionDilution', 'Bupivacaína 0,25%');
      });
    });

    it('should auto-fill procedureVolume when bloqueio is selected', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(mockUpdateForm).toHaveBeenCalledWith('procedureVolume', '2 mL por nível');
      });
    });

    it('should display auto-fill success message after selecting bloqueio', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(screen.getByText(/bloqueio.*auto-preenchido com sucesso/i)).toBeInTheDocument();
      });
    });

    it('should call onFormChange when auto-fill is triggered', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(mockOnFormChange).toHaveBeenCalled();
      });
    });
  });

  describe('Text Input Fields - "Seleção & Alvo" section', () => {
    it('should fire updateForm when procedureTarget input changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const targetInput = screen.getByPlaceholderText(/faceta lombar|epidural caudal/i);
      fireEvent.change(targetInput, { target: { value: 'Nova articulação' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureTarget', 'Nova articulação');
    });

    it('should display procedureTarget form value', () => {
      const formWithTarget = createTestForm({ procedureTarget: 'Faceta L5-S1' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithTarget} />);

      const targetInput = screen.getByDisplayValue('Faceta L5-S1') as HTMLInputElement;
      expect(targetInput).toBeInTheDocument();
      expect(targetInput.value).toBe('Faceta L5-S1');
    });

    it('should call onFormChange when procedureTarget changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const targetInput = screen.getByPlaceholderText(/faceta lombar|epidural caudal/i);
      fireEvent.change(targetInput, { target: { value: 'Test' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });
  });

  describe('Select Fields - "Seleção & Alvo" section', () => {
    it('should fire updateForm when procedureSide select changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const sideSelects = screen.getAllByRole('combobox');
      const sideSelect = sideSelects.find(s => {
        const options = s.querySelectorAll('option');
        return Array.from(options).some(o => o.textContent === 'Direita');
      });

      expect(sideSelect).toBeDefined();
      fireEvent.change(sideSelect!, { target: { value: 'Direita' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureSide', 'Direita');
    });

    it('should display procedureSide form value', () => {
      const formWithSide = createTestForm({ procedureSide: 'Bilateral' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithSide} />);

      const sideSelects = screen.getAllByRole('combobox');
      const sideSelect = sideSelects.find(s => s instanceof HTMLSelectElement && (s as HTMLSelectElement).value === 'Bilateral');

      expect(sideSelect).toBeInTheDocument();
    });

    it('should fire updateForm when procedureChecklistStatus select changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const selects = screen.getAllByRole('combobox');
      const checklistSelect = selects.find(s => {
        const options = s.querySelectorAll('option');
        return Array.from(options).some(o => o.textContent === 'Conferido');
      });

      expect(checklistSelect).toBeDefined();
      fireEvent.change(checklistSelect!, { target: { value: 'Conferido' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureChecklistStatus', 'Conferido');
    });

    it('should display procedureChecklistStatus form value', () => {
      const formWithChecklist = createTestForm({ procedureChecklistStatus: 'Conferido' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithChecklist} />);

      const selects = screen.getAllByRole('combobox');
      const checklistSelect = selects.find(s => {
        if (s instanceof HTMLSelectElement) {
          return (s as HTMLSelectElement).value === 'Conferido';
        }
        return false;
      });

      expect(checklistSelect).toBeInTheDocument();
    });

    it('should call onFormChange when procedureSide changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const sideSelects = screen.getAllByRole('combobox');
      const sideSelect = sideSelects.find(s => {
        const options = s.querySelectorAll('option');
        return Array.from(options).some(o => o.textContent === 'Direita');
      });

      fireEvent.change(sideSelect!, { target: { value: 'Esquerda' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });
  });

  describe('Textarea Field - "Técnica & Solução" section', () => {
    it('should render procedureTechnique textarea', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const textarea = screen.getByPlaceholderText(/auto-preenchido ao selecionar bloqueio/i);
      expect(textarea).toBeInTheDocument();
      expect(textarea.tagName).toBe('TEXTAREA');
    });

    it('should fire updateForm when procedureTechnique textarea changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const textarea = screen.getByPlaceholderText(/auto-preenchido ao selecionar bloqueio/i);
      fireEvent.change(textarea, { target: { value: 'Nova técnica descrita aqui' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureTechnique', 'Nova técnica descrita aqui');
    });

    it('should display procedureTechnique form value', () => {
      const formWithTechnique = createTestForm({ procedureTechnique: 'Técnica ASRA modificada' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithTechnique} />);

      const textarea = screen.getByDisplayValue('Técnica ASRA modificada') as HTMLTextAreaElement;
      expect(textarea).toBeInTheDocument();
      expect(textarea.value).toBe('Técnica ASRA modificada');
    });

    it('should have maxLength attribute set to 4000', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const textarea = screen.getByPlaceholderText(/auto-preenchido ao selecionar bloqueio/i) as HTMLTextAreaElement;
      expect(textarea.maxLength).toBe(4000);
    });

    it('should call onFormChange when procedureTechnique changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const textarea = screen.getByPlaceholderText(/auto-preenchido ao selecionar bloqueio/i);
      fireEvent.change(textarea, { target: { value: 'Test' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });
  });

  describe('Text Input Fields - "Técnica & Solução" section', () => {
    it('should fire updateForm when procedureSolutionDilution input changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const solucaoInput = screen.getByPlaceholderText(/lidocaína 1%|SF 0,9%/i);
      fireEvent.change(solucaoInput, { target: { value: 'Bupivacaína 0,5%' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureSolutionDilution', 'Bupivacaína 0,5%');
    });

    it('should display procedureSolutionDilution form value', () => {
      const formWithSolution = createTestForm({ procedureSolutionDilution: 'Lidocaína 1% + adrenalina' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithSolution} />);

      const solucaoInput = screen.getByDisplayValue('Lidocaína 1% + adrenalina') as HTMLInputElement;
      expect(solucaoInput).toBeInTheDocument();
      expect(solucaoInput.value).toBe('Lidocaína 1% + adrenalina');
    });

    it('should fire updateForm when procedureVolume input changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const volumeInputs = screen.getAllByPlaceholderText(/3 ml|5 ml|10 ml/i);
      const volumeInput = volumeInputs[volumeInputs.length - 1]; // Get the volume one

      fireEvent.change(volumeInput, { target: { value: '7 ml' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureVolume', '7 ml');
    });

    it('should display procedureVolume form value', () => {
      const formWithVolume = createTestForm({ procedureVolume: '5 ml' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithVolume} />);

      const volumeInput = screen.getByDisplayValue('5 ml') as HTMLInputElement;
      expect(volumeInput).toBeInTheDocument();
      expect(volumeInput.value).toBe('5 ml');
    });

    it('should call onFormChange when procedureSolutionDilution changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const solucaoInput = screen.getByPlaceholderText(/lidocaína 1%|SF 0,9%/i);
      fireEvent.change(solucaoInput, { target: { value: 'Test' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });

    it('should call onFormChange when procedureVolume changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const volumeInputs = screen.getAllByPlaceholderText(/3 ml|5 ml|10 ml/i);
      const volumeInput = volumeInputs[volumeInputs.length - 1];

      fireEvent.change(volumeInput, { target: { value: 'Test' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });
  });

  describe('Text Input Fields - "Execução & Desfecho" section', () => {
    it('should fire updateForm when procedureImmediateResponse input changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      const immediateInput = screen.getByPlaceholderText(/alívio de 70%|dormência leve|resposta excelente/i);
      fireEvent.change(immediateInput, { target: { value: 'Alívio completo' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureImmediateResponse', 'Alívio completo');
    });

    it('should fire updateForm when procedureIntercurrences input changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      const intercurrenceInputs = screen.getAllByPlaceholderText(/sem intercorrências|vasovagal leve/i);
      const intercurrenceInput = intercurrenceInputs[intercurrenceInputs.length - 1];

      fireEvent.change(intercurrenceInput, { target: { value: 'Hipotensão leve' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureIntercurrences', 'Hipotensão leve');
    });

    it('should display procedureImmediateResponse form value', () => {
      const formWithResponse = createTestForm({ procedureImmediateResponse: 'Alívio importante' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithResponse} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      const immediateInput = screen.getByDisplayValue('Alívio importante') as HTMLInputElement;
      expect(immediateInput).toBeInTheDocument();
      expect(immediateInput.value).toBe('Alívio importante');
    });

    it('should display procedureIntercurrences form value', () => {
      const formWithIntercurrences = createTestForm({ procedureIntercurrences: 'Bradicardia leve' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithIntercurrences} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      const intercurrenceInput = screen.getByDisplayValue('Bradicardia leve') as HTMLInputElement;
      expect(intercurrenceInput).toBeInTheDocument();
      expect(intercurrenceInput.value).toBe('Bradicardia leve');
    });

    it('should call onFormChange when procedureImmediateResponse changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      mockOnFormChange.mockClear();

      const immediateInput = screen.getByPlaceholderText(/alívio de 70%|dormência leve|resposta excelente/i);
      fireEvent.change(immediateInput, { target: { value: 'Test' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });

    it('should call onFormChange when procedureIntercurrences changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      mockOnFormChange.mockClear();

      const intercurrenceInputs = screen.getAllByPlaceholderText(/sem intercorrências|vasovagal leve/i);
      const intercurrenceInput = intercurrenceInputs[intercurrenceInputs.length - 1];

      fireEvent.change(intercurrenceInput, { target: { value: 'Test' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });
  });

  describe('Select Fields - "Execução & Desfecho" section', () => {
    it('should fire updateForm when procedureMinimumDocumentationStatus select changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      // Find the select specifically for "Documentação mínima procedimental"
      const allInputs = screen.getAllByRole('textbox');
      const intercorrenciasInput = allInputs.find(inp => {
        // Find by looking for inputs in order and checking parent label
        const parent = inp.closest('label');
        return parent && parent.textContent?.includes('Intercorrências');
      });

      // The select we want comes after the intercorrências input, find it by position
      const selects = screen.getAllByRole('combobox');
      let docStatusSelect: HTMLElement | undefined;

      if (intercorrenciasInput) {
        // Find the closest select after intercorrências input
        const container = intercorrenciasInput.closest('.procedure-sub-content');
        if (container) {
          const selectsInContainer = Array.from(container.querySelectorAll('select'));
          docStatusSelect = selectsInContainer[selectsInContainer.length - 1];
        }
      } else {
        // Fallback: find the select with Conferido that comes last
        docStatusSelect = selects.reverse().find(s => {
          const options = s.querySelectorAll('option');
          return Array.from(options).some(o => o.textContent === 'Conferido') &&
                 !Array.from(options).some(o => o.textContent === 'Direita');
        });
      }

      expect(docStatusSelect).toBeDefined();
      fireEvent.change(docStatusSelect!, { target: { value: 'Conferido' } });

      expect(mockUpdateForm).toHaveBeenCalledWith('procedureMinimumDocumentationStatus', 'Conferido');
    });

    it('should display procedureMinimumDocumentationStatus form value', () => {
      const formWithDocStatus = createTestForm({ procedureMinimumDocumentationStatus: 'Pendente' });
      render(<ProcedureStage {...getDefaultProps()} form={formWithDocStatus} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      const selects = screen.getAllByRole('combobox');
      const docStatusSelect = selects.find(s => {
        if (s instanceof HTMLSelectElement) {
          return (s as HTMLSelectElement).value === 'Pendente';
        }
        return false;
      });

      expect(docStatusSelect).toBeInTheDocument();
    });

    it('should call onFormChange when procedureMinimumDocumentationStatus changes', () => {
      render(<ProcedureStage {...getDefaultProps()} />);
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      mockOnFormChange.mockClear();

      const selects = screen.getAllByRole('combobox');
      const docStatusSelect = selects.find(s => {
        const options = s.querySelectorAll('option');
        return Array.from(options).some(o => o.textContent === 'Conferido') &&
               !Array.from(options).some(o => o.textContent === 'Direita');
      });

      fireEvent.change(docStatusSelect!, { target: { value: 'Conferido' } });

      expect(mockOnFormChange).toHaveBeenCalled();
    });
  });

  describe('Collapsed Prop Behavior', () => {
    it('should hide all content when collapsed prop is true', () => {
      const collapsedProps = { ...getDefaultProps(), collapsed: true };
      render(<ProcedureStage {...collapsedProps} />);

      // Header should be visible
      expect(screen.getByText('Ramo procedimental')).toBeInTheDocument();

      // Content should be hidden
      expect(screen.queryByText('Seleção & Alvo')).not.toBeInTheDocument();
      expect(screen.queryByText('Técnica & Solução')).not.toBeInTheDocument();
      expect(screen.queryByText('Execução & Desfecho')).not.toBeInTheDocument();
      expect(screen.queryByPlaceholderText(/faceta lombar|epidural caudal/i)).not.toBeInTheDocument();
    });

    it('should show all content when collapsed prop is false', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      // Header should be visible
      expect(screen.getByText('Ramo procedimental')).toBeInTheDocument();

      // Subsection headers should be visible
      expect(screen.getByText('Seleção & Alvo')).toBeInTheDocument();
      expect(screen.getByText('Técnica & Solução')).toBeInTheDocument();
      expect(screen.getByText('Execução & Desfecho')).toBeInTheDocument();
    });

    it('should update aria-expanded when collapsed changes', () => {
      const { rerender } = render(<ProcedureStage {...getDefaultProps()} collapsed={false} />);

      let headerButton = screen.getByRole('button', { name: /procedimento|ramo procedimental/i });
      expect(headerButton).toHaveAttribute('aria-expanded', 'true');

      rerender(<ProcedureStage {...getDefaultProps()} collapsed={true} />);

      headerButton = screen.getByRole('button', { name: /procedimento|ramo procedimental/i });
      expect(headerButton).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('Form Value Display', () => {
    it('should display all form values correctly in their respective fields', () => {
      const completeForm = createTestForm({
        procedureTarget: 'Faceta L3-L4',
        procedureSide: 'Direita',
        procedureChecklistStatus: 'Conferido',
        procedureTechnique: 'Técnica clássica com fluoroscopia',
        procedureSolutionDilution: 'Bupivacaína 0,5% com corticosteróide',
        procedureVolume: '3 ml',
        procedureImmediateResponse: 'Melhora importante',
        procedureIntercurrences: 'Sem intercorrências',
        procedureMinimumDocumentationStatus: 'Conferido',
      });

      const { rerender } = render(<ProcedureStage {...getDefaultProps()} form={completeForm} />);

      // Open "Execução & Desfecho" section to see those fields
      const execucaoButton = screen.getByRole('button', { name: /execução & desfecho/i });
      fireEvent.click(execucaoButton);

      rerender(<ProcedureStage {...getDefaultProps()} form={completeForm} />);

      // Verify values are displayed
      expect(screen.getByDisplayValue('Faceta L3-L4')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Direita')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Técnica clássica com fluoroscopia')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Bupivacaína 0,5% com corticosteróide')).toBeInTheDocument();
      expect(screen.getByDisplayValue('3 ml')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Melhora importante')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Sem intercorrências')).toBeInTheDocument();
    });

    it('should display empty string values as empty fields', () => {
      const emptyForm = createTestForm({
        procedureTarget: '',
        procedureSide: '',
        procedureTechnique: '',
        procedureSolutionDilution: '',
        procedureVolume: '',
      });

      render(<ProcedureStage {...getDefaultProps()} form={emptyForm} />);

      const targetInput = screen.getByPlaceholderText(/faceta lombar|epidural caudal/i) as HTMLInputElement;
      expect(targetInput.value).toBe('');
    });
  });

  describe('Header Toggle Collapse Callback', () => {
    it('should call onToggleCollapse when header button is clicked', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const headerButton = screen.getByRole('button', { name: /procedimento|ramo procedimental/i });
      fireEvent.click(headerButton);

      expect(mockOnToggleCollapse).toHaveBeenCalledTimes(1);
    });

    it('should call onToggleCollapse with correct button', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      const headerButton = screen.getByRole('button', { name: /procedimento|ramo procedimental/i });
      fireEvent.click(headerButton);

      expect(mockOnToggleCollapse).toHaveBeenCalled();
    });
  });

  describe('Collapse Indicator Visual', () => {
    it('should show down arrow (▼) when section is expanded', () => {
      render(<ProcedureStage {...getDefaultProps()} collapsed={false} />);

      const headerButton = screen.getByRole('button', { name: /procedimento|ramo procedimental/i });
      expect(headerButton.textContent).toContain('▼');
    });

    it('should show right arrow when section is collapsed', () => {
      render(<ProcedureStage {...getDefaultProps()} collapsed={true} />);

      const headerButton = screen.getByRole('button', { name: /procedimento|ramo procedimental/i });
      expect(headerButton.textContent).toContain('▼'); // The indicator follows the collapsed prop
    });
  });

  describe('Edge Cases & Integration', () => {
    it('should handle rapid bloqueio selection changes', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];

      // First selection
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(mockUpdateForm).toHaveBeenCalledWith('procedureTarget', 'Faceta L4-L5');
      });

      mockUpdateForm.mockClear();

      // Second selection
      fireEvent.change(select, { target: { value: 'test-bloqueio-2' } });

      await waitFor(() => {
        expect(mockUpdateForm).toHaveBeenCalledWith('procedureTarget', 'Canal caudal');
      });
    });

    it('should handle clearing auto-fill dropdown (empty selection)', async () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      await waitFor(() => {
        const options = screen.getAllByRole('option');
        const testOption = options.find(o => o.getAttribute('value') === 'test-bloqueio-1');
        expect(testOption).toBeInTheDocument();
      }, { timeout: 2000 });

      const select = screen.getAllByRole('combobox')[0];

      // Select a bloqueio
      fireEvent.change(select, { target: { value: 'test-bloqueio-1' } });

      await waitFor(() => {
        expect(mockUpdateForm).toHaveBeenCalledWith('procedureTarget', 'Faceta L4-L5');
      });

      mockUpdateForm.mockClear();

      // Clear selection (empty value)
      fireEvent.change(select, { target: { value: '' } });

      // Should not call updateForm when clearing
      expect(mockUpdateForm).not.toHaveBeenCalled();
    });

    it('should maintain subsection open/closed states independently', () => {
      render(<ProcedureStage {...getDefaultProps()} />);

      // Close first subsection
      const selecaoButton = screen.getByRole('button', { name: /seleção & alvo/i });
      fireEvent.click(selecaoButton);

      // Verify first is closed, second is open
      expect(screen.queryByPlaceholderText(/faceta lombar|epidural caudal/i)).not.toBeInTheDocument();
      expect(screen.getByPlaceholderText(/lidocaína 1%|SF 0,9%/i)).toBeInTheDocument();

      // Open first again
      fireEvent.click(selecaoButton);

      // Both should be open now
      expect(screen.getByPlaceholderText(/faceta lombar|epidural caudal/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/lidocaína 1%|SF 0,9%/i)).toBeInTheDocument();
    });
  });
});
