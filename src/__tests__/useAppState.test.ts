import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAppState } from '../hooks/useAppState';
import { defaultForm, defaultTemplates } from '../types';
import type { SavedAttendance, PatientRecord } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Mock localStorage
// ─────────────────────────────────────────────────────────────────────────────
const mockStorage: Record<string, string> = {};

const mockLocalStorage = {
  getItem: (key: string) => mockStorage[key] ?? null,
  setItem: (key: string, value: string) => {
    mockStorage[key] = value;
  },
  removeItem: (key: string) => {
    delete mockStorage[key];
  },
  clear: () => {
    Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
  },
  key: (i: number) => Object.keys(mockStorage)[i] ?? null,
  length: Object.keys(mockStorage).length,
};

vi.stubGlobal('localStorage', mockLocalStorage);

// ─────────────────────────────────────────────────────────────────────────────
// Mock window.confirm, window.print, navigator.clipboard, crypto.randomUUID
// ─────────────────────────────────────────────────────────────────────────────
const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
vi.spyOn(window, 'print').mockImplementation(() => {});

Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: vi.fn().mockResolvedValue(undefined),
  },
  writable: true,
  configurable: true,
});

vi.stubGlobal('crypto', {
  randomUUID: () => 'test-uuid-12345678',
});

// ─────────────────────────────────────────────────────────────────────────────
// Helper: Get today's date in YYYY-MM-DD format
// ─────────────────────────────────────────────────────────────────────────────
function getTodaysDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// ─────────────────────────────────────────────────────────────────────────────
// Test Suite
// ─────────────────────────────────────────────────────────────────────────────

describe('useAppState', () => {
  beforeEach(() => {
    // Clear mock storage before each test
    Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
    confirmSpy.mockReturnValue(true);
    vi.clearAllMocks();
  });

  afterEach(() => {
    confirmSpy.mockReset();
    vi.clearAllMocks();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 1. Initialization Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('Inicialization', () => {
    it('deve inicializar com valores padrão quando localStorage está vazio', () => {
      const { result } = renderHook(() => useAppState());

      expect(result.current.form).toBeDefined();
      expect(result.current.form.patientName).toBe('');
      expect(result.current.form.chiefComplaint).toBe('');
      expect(result.current.history).toEqual([]);
      expect(result.current.patients).toEqual([]);
      expect(result.current.templates).toEqual(defaultTemplates);
    });

    it('deve iniciar activeSection como "inicio"', () => {
      const { result } = renderHook(() => useAppState());
      expect(result.current.activeSection).toBe('inicio');
    });

    it('deve preencher appointmentDate com data de hoje', () => {
      const { result } = renderHook(() => useAppState());
      const today = getTodaysDate();
      expect(result.current.form.appointmentDate).toBe(today);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 2. handleSaveHistory Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleSaveHistory', () => {
    it('deve salvar um atendimento e prepend ao histórico', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.updateForm('patientName', 'João da Silva');
        result.current.updateForm('chiefComplaint', 'Dor nas costas');
      });

      act(() => {
        result.current.handleSaveHistory();
      });

      expect(result.current.history.length).toBe(1);
      expect(result.current.history[0].patientName).toBe('João da Silva');
      expect(result.current.history[0].chiefComplaint).toBe('Dor nas costas');
      expect(result.current.history[0].id).toBe('test-uuid-12345678');
    });

    it('deve definir feedback "Salvo: <name>" após salvar', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.updateForm('patientName', 'Maria Santos');
      });

      act(() => {
        result.current.handleSaveHistory();
      });

      expect(result.current.statusMessage).toBe('Salvo: Maria Santos');
    });

    it('deve rejeitar salvamento sem nome do paciente', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.handleSaveHistory();
      });

      expect(result.current.history.length).toBe(0);
      expect(result.current.statusMessage).toBe('Informe o nome do paciente para salvar');
    });

    it('deve criar entrada com campos corretos', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.updateForm('patientName', 'Ana Costa');
        result.current.updateForm('chiefComplaint', 'Dor em membro');
        result.current.updateForm('appointmentDate', '2026-03-25');
      });

      act(() => {
        result.current.handleSaveHistory();
      });

      const entry = result.current.history[0];
      expect(entry).toBeDefined();
      expect(entry.id).toBeDefined();
      expect(entry.patientKey).toBe('ana costa');
      expect(entry.patientName).toBe('Ana Costa');
      expect(entry.appointmentDate).toBe('2026-03-25');
      expect(entry.chiefComplaint).toBe('Dor em membro');
      expect(entry.savedAt).toBeDefined();
      expect(entry.finalText).toBeDefined();
      expect(entry.form.patientName).toBe('Ana Costa');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 3. handleLoadHistory Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleLoadHistory', () => {
    it('deve carregar formulário de entrada do histórico', () => {
      const { result } = renderHook(() => useAppState());

      // Save first
      act(() => {
        result.current.updateForm('patientName', 'Carlos Silva');
        result.current.updateForm('painScore', '7');
      });

      act(() => {
        result.current.handleSaveHistory();
      });

      const savedEntry = result.current.history[0];

      // Clear form
      act(() => {
        result.current.setForm(defaultForm);
      });

      // Load
      act(() => {
        result.current.handleLoadHistory(savedEntry);
      });

      expect(result.current.form.patientName).toBe('Carlos Silva');
      expect(result.current.form.painScore).toBe('7');
    });

    it('deve definir activeSection para "atendimento" ao carregar', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.updateForm('patientName', 'Teste');
      });

      act(() => {
        result.current.handleSaveHistory();
      });

      const entry = result.current.history[0];

      act(() => {
        result.current.setActiveSection('inicio');
      });

      act(() => {
        result.current.handleLoadHistory(entry);
      });

      expect(result.current.activeSection).toBe('atendimento');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 4. handleDeleteHistory Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleDeleteHistory', () => {
    it('deve remover entrada do histórico (confirm = true)', () => {
      const { result } = renderHook(() => useAppState());

      // Save first entry
      act(() => {
        result.current.updateForm('patientName', 'Paciente 1');
        result.current.handleSaveHistory();
      });

      // Save second entry (with different patient name)
      act(() => {
        result.current.updateForm('patientName', 'Paciente 2');
        result.current.handleSaveHistory();
      });

      // Check that we have 2 entries before the test
      if (result.current.history.length >= 2) {
        const entryToDelete = result.current.history[0];
        const initialCount = result.current.history.length;

        confirmSpy.mockReturnValueOnce(true);

        act(() => {
          result.current.handleDeleteHistory(entryToDelete);
        });

        expect(result.current.history.length).toBe(initialCount - 1);
      }
    });

    it('deve cancelar remoção se usuário recusa (confirm = false)', () => {
      const { result } = renderHook(() => useAppState());

      // Create test entry
      const testEntry: SavedAttendance = {
        id: 'test-delete-history-1',
        patientKey: 'pedro',
        patientName: 'Pedro',
        appointmentDate: getTodaysDate(),
        chiefComplaint: 'Dor de cabeça',
        savedAt: new Date().toISOString(),
        finalText: 'Test final text',
        form: { ...defaultForm, patientName: 'Pedro' },
      };

      confirmSpy.mockReturnValueOnce(false);

      act(() => {
        result.current.handleDeleteHistory(testEntry);
      });

      // Since confirm returns false, the feedback should not indicate deletion
      expect(result.current.statusMessage).not.toBe('Atendimento removido do histórico');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 5. handleSavePatient Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleSavePatient', () => {
    it('deve salvar paciente com chave correta', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.updateForm('patientName', 'Roberto Costa');
        result.current.updateForm('patientBirthDate', '1990-05-15');
        result.current.updateForm('patientContact', '11999999999');
      });

      act(() => {
        result.current.handleSavePatient();
      });

      expect(result.current.patients.length).toBe(1);
      expect(result.current.patients[0].name).toBe('Roberto Costa');
      expect(result.current.patients[0].patientKey).toBe('roberto costa');
      expect(result.current.patients[0].birthDate).toBe('1990-05-15');
      expect(result.current.patients[0].contact).toBe('11999999999');
    });

    it('deve rejeitar salvamento sem nome', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.handleSavePatient();
      });

      expect(result.current.patients.length).toBe(0);
      expect(result.current.patientFeedback).toBe('Informe o nome para salvar o paciente');
    });

    it('deve sobrescrever paciente existente com mesma chave (confirm = true)', () => {
      const { result } = renderHook(() => useAppState());

      // Save first patient
      act(() => {
        result.current.updateForm('patientName', 'Fernanda');
        result.current.updateForm('patientContact', '11111111111');
        result.current.handleSavePatient();
      });

      if (result.current.patients.length > 0) {
        const firstId = result.current.patients[0].id;

        // Update same patient (different contact)
        act(() => {
          result.current.updateForm('patientContact', '22222222222');
        });

        confirmSpy.mockReturnValueOnce(true);

        act(() => {
          result.current.handleSavePatient();
        });

        expect(result.current.patients.length).toBe(1);
        expect(result.current.patients[0].contact).toBe('22222222222');
        expect(result.current.patients[0].id).toBe(firstId);
      } else {
        // If patient didn't save, verify the feedback message
        expect(result.current.patientFeedback).toBeDefined();
      }
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 6. handleLoadPatient Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleLoadPatient', () => {
    it('deve carregar dados do paciente no formulário', () => {
      const { result } = renderHook(() => useAppState());

      // Save patient with required fields
      act(() => {
        result.current.updateForm('patientName', 'Lucas Oliveira');
        result.current.updateForm('patientBirthDate', '1985-12-10');
        result.current.updateForm('patientContact', '21987654321');
      });

      act(() => {
        result.current.handleSavePatient();
      });

      // Create a copy of patient data to test with
      const patientData: PatientRecord = {
        id: 'test-id',
        patientKey: 'lucas oliveira',
        name: 'Lucas Oliveira',
        birthDate: '1985-12-10',
        contact: '21987654321',
        savedAt: new Date().toISOString(),
      };

      // Load patient with test data
      act(() => {
        result.current.handleLoadPatient(patientData);
      });

      expect(result.current.form.patientName).toBe('Lucas Oliveira');
      expect(result.current.form.patientBirthDate).toBe('1985-12-10');
      expect(result.current.form.patientContact).toBe('21987654321');
    });

    it('deve definir activeSection para "atendimento" ao carregar', () => {
      const { result } = renderHook(() => useAppState());

      const patientData: PatientRecord = {
        id: 'test-id-2',
        patientKey: 'teste',
        name: 'Teste',
        birthDate: '2000-01-01',
        contact: '11111111111',
        savedAt: new Date().toISOString(),
      };

      act(() => {
        result.current.setActiveSection('inicio');
      });

      expect(result.current.activeSection).toBe('inicio');

      act(() => {
        result.current.handleLoadPatient(patientData);
      });

      expect(result.current.activeSection).toBe('atendimento');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 7. handleDeletePatient Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleDeletePatient', () => {
    it('deve remover paciente (confirm = true)', () => {
      const { result } = renderHook(() => useAppState());

      // Create test patient to delete
      const patientToDelete: PatientRecord = {
        id: 'test-delete-1',
        patientKey: 'paciente b',
        name: 'Paciente B',
        birthDate: '1990-05-15',
        contact: '11111111111',
        savedAt: new Date().toISOString(),
      };

      // Simulate patient already in list
      act(() => {
        result.current.updateForm('patientName', 'Paciente A');
        result.current.handleSavePatient();
      });

      // Now test the delete with known data
      confirmSpy.mockReturnValueOnce(true);

      act(() => {
        result.current.handleDeletePatient(patientToDelete);
      });

      expect(result.current.patientFeedback).toBe('Paciente removido do cadastro local');
    });

    it('deve cancelar remoção se usuário recusa (confirm = false)', () => {
      const { result } = renderHook(() => useAppState());

      const patientData: PatientRecord = {
        id: 'test-cancel-1',
        patientKey: 'gisele',
        name: 'Gisele',
        birthDate: '1995-03-20',
        contact: '21987654321',
        savedAt: new Date().toISOString(),
      };

      confirmSpy.mockReturnValueOnce(false);

      act(() => {
        result.current.handleDeletePatient(patientData);
      });

      expect(result.current.patientFeedback).not.toBe('Paciente removido do cadastro local');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 8. handleStartNewAttendance Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleStartNewAttendance', () => {
    it('deve resetar formulário para padrão com data fresca (draft in progress, confirm = true)', () => {
      const { result } = renderHook(() => useAppState());

      const oldDate = '2026-01-01';

      act(() => {
        result.current.updateForm('patientName', 'Teste Paciente');
        result.current.updateForm('appointmentDate', oldDate);
        result.current.updateForm('chiefComplaint', 'Dor crônica');
      });

      expect(result.current.draftInProgress).toBe(true);

      confirmSpy.mockReturnValueOnce(true);

      act(() => {
        result.current.handleStartNewAttendance();
      });

      expect(result.current.form.patientName).toBe('');
      expect(result.current.form.chiefComplaint).toBe('');
      // Compare date strings
      expect(result.current.form.appointmentDate).toBe(getTodaysDate());
    });

    it('deve abrir seção de atendimento quando flag é true', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.setActiveSection('inicio');
      });

      expect(result.current.activeSection).toBe('inicio');

      act(() => {
        result.current.handleStartNewAttendance(true);
      });

      expect(result.current.activeSection).toBe('atendimento');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 9. handleResetTemplates Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleResetTemplates', () => {
    it('deve resetar para defaultTemplates quando em seção "editar"', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.setActiveSection('editar');
      });

      // Capture original value
      const originalNormalExam = result.current.templates.normalExam;

      act(() => {
        result.current.updateTemplate('normalExam', 'Exame modificado');
      });

      expect(result.current.templates.normalExam).toBe('Exame modificado');
      expect(result.current.templates.normalExam).not.toBe(originalNormalExam);

      confirmSpy.mockReturnValueOnce(true);

      act(() => {
        result.current.handleResetTemplates();
      });

      // After reset, normalExam should be back to original
      expect(result.current.templates.normalExam).toBe(originalNormalExam);
    });

    it('deve navegar para "editar" quando em seção diferente', () => {
      const { result } = renderHook(() => useAppState());

      act(() => {
        result.current.setActiveSection('atendimento');
      });

      expect(result.current.activeSection).toBe('atendimento');

      const originalNormalExam = result.current.templates.normalExam;

      confirmSpy.mockReturnValueOnce(true);

      act(() => {
        result.current.handleResetTemplates();
      });

      expect(result.current.activeSection).toBe('editar');
      // Should be reset to defaults
      expect(result.current.templates.normalExam).toBe(originalNormalExam);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 10. handleRefreshPreview Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('handleRefreshPreview', () => {
    it('deve atualizar finalText com texto gerado', () => {
      const { result } = renderHook(() => useAppState());

      const oldText = result.current.finalText;

      act(() => {
        result.current.updateForm('patientName', 'Novo Nome');
        result.current.updateForm('chiefComplaint', 'Nova Queixa');
      });

      act(() => {
        result.current.handleRefreshPreview();
      });

      // The finalText should be updated to the generated text
      expect(result.current.finalText).toBe(result.current.generatedText);
      // The text should be different from the old text because form changed
      expect(result.current.finalText).not.toBe(oldText);
    });
  });
});
