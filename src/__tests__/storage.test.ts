import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  isStorageAvailable,
  readStorage,
  writeStorage,
  buildStoredState,
} from '../utils/storage';
import {
  defaultForm,
  defaultTemplates,
  STORAGE_KEY,
  type AttendanceForm,
  type SavedAttendance,
  type PatientRecord,
} from '../types';
import { CURRENT_SCHEMA_VERSION } from '../utils/migrations';

describe('Storage Utilities', () => {
  describe('isStorageAvailable', () => {
    afterEach(() => {
      vi.clearAllMocks();
    });

    it('retorna true quando localStorage está disponível', () => {
      const mockLocalStorage = {
        setItem: vi.fn(),
        removeItem: vi.fn(),
        getItem: vi.fn(),
        clear: vi.fn(),
        key: vi.fn(),
        length: 0,
      };
      Object.defineProperty(window, 'localStorage', {
        value: mockLocalStorage,
        writable: true,
      });

      expect(isStorageAvailable()).toBe(true);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('__storage_test__', 'test');
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('__storage_test__');
    });

    it('retorna false quando localStorage lança SecurityError', () => {
      const mockLocalStorage = {
        setItem: vi.fn(() => {
          const error = new Error('Private browsing');
          error.name = 'SecurityError';
          throw error;
        }),
        removeItem: vi.fn(),
        getItem: vi.fn(),
        clear: vi.fn(),
        key: vi.fn(),
        length: 0,
      };
      Object.defineProperty(window, 'localStorage', {
        value: mockLocalStorage,
        writable: true,
      });

      expect(isStorageAvailable()).toBe(false);
    });

    it('retorna false quando localStorage lança erro inesperado', () => {
      const mockLocalStorage = {
        setItem: vi.fn(() => {
          throw new Error('Unexpected error');
        }),
        removeItem: vi.fn(),
        getItem: vi.fn(),
        clear: vi.fn(),
        key: vi.fn(),
        length: 0,
      };
      Object.defineProperty(window, 'localStorage', {
        value: mockLocalStorage,
        writable: true,
      });

      expect(isStorageAvailable()).toBe(false);
    });

    it('retorna false quando window é undefined (SSR)', () => {
      const originalWindow = (globalThis as any).window;
      // @ts-ignore
      delete (globalThis as any).window;

      expect(isStorageAvailable()).toBe(false);

      (globalThis as any).window = originalWindow;
    });
  });

  describe('readStorage', () => {
    let mockLocalStorage: { [key: string]: string };

    beforeEach(() => {
      mockLocalStorage = {};
      const storage = {
        getItem: (key: string) => mockLocalStorage[key] ?? null,
        setItem: (key: string, value: string) => {
          mockLocalStorage[key] = value;
        },
        removeItem: (key: string) => {
          delete mockLocalStorage[key];
        },
        clear: () => {
          mockLocalStorage = {};
        },
        key: (index: number) => Object.keys(mockLocalStorage)[index] ?? null,
        length: Object.keys(mockLocalStorage).length,
      };
      Object.defineProperty(window, 'localStorage', {
        value: storage,
        writable: true,
      });
    });

    afterEach(() => {
      vi.clearAllMocks();
    });

    it('retorna null quando não há dados no localStorage', () => {
      expect(readStorage()).toBeNull();
    });

    it('retorna null quando localStorage está vazio para STORAGE_KEY', () => {
      mockLocalStorage['other-key'] = '{"test": true}';
      expect(readStorage()).toBeNull();
    });

    it('lê e parseia dados válidos do localStorage', () => {
      const testState = {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        version: 'dor-v0.1',
        form: { ...defaultForm, patientName: 'João Silva' },
        templates: defaultTemplates,
        finalText: 'Teste final',
        history: [],
        patients: [],
      };

      mockLocalStorage[STORAGE_KEY] = JSON.stringify(testState);
      const result = readStorage();

      expect(result).not.toBeNull();
      expect(result?.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(result?.version).toBe('dor-v0.1');
    });

    it('retorna null quando JSON é inválido', () => {
      mockLocalStorage[STORAGE_KEY] = 'invalid json {';
      expect(readStorage()).toBeNull();
    });

    it('retorna null quando JSON é null', () => {
      mockLocalStorage[STORAGE_KEY] = 'null';
      expect(readStorage()).toBeNull();
    });

    it('retorna null quando JSON não é um objeto', () => {
      mockLocalStorage[STORAGE_KEY] = '"apenas uma string"';
      expect(readStorage()).toBeNull();
    });

    it('retorna null quando localStorage lança SecurityError', () => {
      Object.defineProperty(window, 'localStorage', {
        value: {
          getItem: vi.fn(() => {
            const error = new Error('Private browsing');
            error.name = 'SecurityError';
            throw error;
          }),
          setItem: vi.fn(),
          removeItem: vi.fn(),
          clear: vi.fn(),
          key: vi.fn(),
          length: 0,
        },
        writable: true,
      });

      expect(readStorage()).toBeNull();
    });

    it('aplica migrações ao ler dados antigos', () => {
      const oldData: any = {
        form: { patientName: 'Maria' },
        templates: {},
        history: [],
        patients: [],
      };

      mockLocalStorage[STORAGE_KEY] = JSON.stringify(oldData);
      const result = readStorage();

      expect(result).not.toBeNull();
      expect(result?.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(result?.form?.patientName).toBe('Maria');
    });
  });

  describe('writeStorage', () => {
    let mockLocalStorage: { [key: string]: string };

    beforeEach(() => {
      mockLocalStorage = {};
      const storage = {
        getItem: (key: string) => mockLocalStorage[key] ?? null,
        setItem: (key: string, value: string) => {
          mockLocalStorage[key] = value;
        },
        removeItem: (key: string) => {
          delete mockLocalStorage[key];
        },
        clear: () => {
          mockLocalStorage = {};
        },
        key: (index: number) => Object.keys(mockLocalStorage)[index] ?? null,
        length: Object.keys(mockLocalStorage).length,
      };
      Object.defineProperty(window, 'localStorage', {
        value: storage,
        writable: true,
      });
    });

    afterEach(() => {
      vi.clearAllMocks();
    });

    it('escreve dados no localStorage e retorna true', () => {
      const testData = JSON.stringify({ test: 'data' });
      const result = writeStorage('test-key', testData);

      expect(result).toBe(true);
      expect(mockLocalStorage['test-key']).toBe(testData);
    });

    it('retorna true quando escreve com sucesso', () => {
      const result = writeStorage(STORAGE_KEY, JSON.stringify({}));
      expect(result).toBe(true);
    });

    it('retorna false quando lança QuotaExceededError', () => {
      Object.defineProperty(window, 'localStorage', {
        value: {
          setItem: vi.fn(() => {
            const error = new Error('Quota exceeded');
            error.name = 'QuotaExceededError';
            throw error;
          }),
          getItem: vi.fn(),
          removeItem: vi.fn(),
          clear: vi.fn(),
          key: vi.fn(),
          length: 0,
        },
        writable: true,
      });

      const result = writeStorage('key', 'value');
      expect(result).toBe(false);
    });

    it('retorna false quando lança SecurityError', () => {
      Object.defineProperty(window, 'localStorage', {
        value: {
          setItem: vi.fn(() => {
            const error = new Error('Private browsing');
            error.name = 'SecurityError';
            throw error;
          }),
          getItem: vi.fn(),
          removeItem: vi.fn(),
          clear: vi.fn(),
          key: vi.fn(),
          length: 0,
        },
        writable: true,
      });

      const result = writeStorage('key', 'value');
      expect(result).toBe(false);
    });

    it('retorna false quando lança erro inesperado', () => {
      Object.defineProperty(window, 'localStorage', {
        value: {
          setItem: vi.fn(() => {
            throw new Error('Unexpected error');
          }),
          getItem: vi.fn(),
          removeItem: vi.fn(),
          clear: vi.fn(),
          key: vi.fn(),
          length: 0,
        },
        writable: true,
      });

      const result = writeStorage('key', 'value');
      expect(result).toBe(false);
    });

    it('retorna false quando window é undefined (SSR)', () => {
      const originalWindow = (globalThis as any).window;
      // @ts-ignore
      delete (globalThis as any).window;

      const result = writeStorage('key', 'value');
      expect(result).toBe(false);

      (globalThis as any).window = originalWindow;
    });
  });

  describe('buildStoredState', () => {
    it('cria StoredState com schemaVersion correto', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;
      const finalText = 'Texto final do atendimento';
      const history: SavedAttendance[] = [];
      const patients: PatientRecord[] = [];

      const result = buildStoredState(form, templates, finalText, history, patients);

      expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    });

    it('cria StoredState com versão correta', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;
      const result = buildStoredState(form, templates, '', [], []);

      expect(result.version).toBe('dor-v0.1');
    });

    it('inclui todos os parâmetros na StoredState', () => {
      const form: AttendanceForm = { ...defaultForm, patientName: 'João' };
      const templates = defaultTemplates;
      const finalText = 'Texto final';
      const history: SavedAttendance[] = [
        {
          id: '1',
          patientKey: 'key1',
          patientName: 'João',
          appointmentDate: '2025-03-25',
          chiefComplaint: 'Dor lombar',
          savedAt: '2025-03-25T10:00:00Z',
          finalText: 'Texto antigo',
          form: { ...defaultForm },
        },
      ];
      const patients: PatientRecord[] = [
        {
          id: '1',
          patientKey: 'key1',
          name: 'João Silva',
          birthDate: '1990-01-01',
          contact: '11999999999',
          savedAt: '2025-03-25T10:00:00Z',
        },
      ];

      const result = buildStoredState(form, templates, finalText, history, patients);

      expect(result.form).toEqual(form);
      expect(result.templates).toEqual(templates);
      expect(result.finalText).toBe(finalText);
      expect(result.history).toEqual(history);
      expect(result.patients).toEqual(patients);
    });

    it('usa backupMeta.at como exportedAt quando não fornecido exportedAtOverride', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;
      const backupMeta = {
        type: 'importado' as const,
        at: '2025-03-25T10:00:00Z',
      };

      const result = buildStoredState(form, templates, '', [], [], backupMeta);

      expect(result.exportedAt).toBe('2025-03-25T10:00:00Z');
    });

    it('usa exportedAtOverride quando fornecido', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;
      const backupMeta = {
        type: 'importado' as const,
        at: '2025-03-25T10:00:00Z',
      };
      const exportedAtOverride = '2025-03-25T15:00:00Z';

      const result = buildStoredState(
        form,
        templates,
        '',
        [],
        [],
        backupMeta,
        exportedAtOverride
      );

      expect(result.exportedAt).toBe('2025-03-25T15:00:00Z');
    });

    it('exportedAt é undefined quando não fornecido backupMeta nem exportedAtOverride', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;

      const result = buildStoredState(form, templates, '', [], []);

      expect(result.exportedAt).toBeUndefined();
    });

    it('inclui backupMeta quando fornecido', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;
      const backupMeta = {
        type: 'exportado' as const,
        at: '2025-03-25T10:00:00Z',
      };

      const result = buildStoredState(form, templates, '', [], [], backupMeta);

      expect(result.backupMeta).toEqual(backupMeta);
    });

    it('backupMeta é undefined quando não fornecido', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;

      const result = buildStoredState(form, templates, '', [], []);

      expect(result.backupMeta).toBeUndefined();
    });

    it('cria StoredState com formulário contendo instrumentScores', () => {
      const form: AttendanceForm = {
        ...defaultForm,
        instrumentScores: {
          dn4: { score: 5, max: 10, label: 'DN4 Score' },
          phq9: { score: 12, max: 27, label: 'PHQ-9 Score' },
        },
      };
      const templates = defaultTemplates;

      const result = buildStoredState(form, templates, '', [], []);

      expect(result.form?.instrumentScores).toEqual({
        dn4: { score: 5, max: 10, label: 'DN4 Score' },
        phq9: { score: 12, max: 27, label: 'PHQ-9 Score' },
      });
    });

    it('cria StoredState com histórico vazio quando não fornecido', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;

      const result = buildStoredState(form, templates, '', [], []);

      expect(result.history).toEqual([]);
    });

    it('cria StoredState com pacientes vazio quando não fornecido', () => {
      const form: AttendanceForm = { ...defaultForm };
      const templates = defaultTemplates;

      const result = buildStoredState(form, templates, '', [], []);

      expect(result.patients).toEqual([]);
    });
  });

  describe('Integração: readStorage + writeStorage + buildStoredState', () => {
    let mockLocalStorage: { [key: string]: string };

    beforeEach(() => {
      mockLocalStorage = {};
      const storage = {
        getItem: (key: string) => mockLocalStorage[key] ?? null,
        setItem: (key: string, value: string) => {
          mockLocalStorage[key] = value;
        },
        removeItem: (key: string) => {
          delete mockLocalStorage[key];
        },
        clear: () => {
          mockLocalStorage = {};
        },
        key: (index: number) => Object.keys(mockLocalStorage)[index] ?? null,
        length: Object.keys(mockLocalStorage).length,
      };
      Object.defineProperty(window, 'localStorage', {
        value: storage,
        writable: true,
      });
    });

    afterEach(() => {
      vi.clearAllMocks();
    });

    it('escreve com buildStoredState e lê com readStorage com sucesso', () => {
      const form: AttendanceForm = { ...defaultForm, patientName: 'Maria Silva' };
      const templates = defaultTemplates;
      const finalText = 'Texto final do atendimento';
      const history: SavedAttendance[] = [];
      const patients: PatientRecord[] = [];

      const state = buildStoredState(form, templates, finalText, history, patients);

      const writeSuccess = writeStorage(STORAGE_KEY, JSON.stringify(state));
      expect(writeSuccess).toBe(true);

      const readState = readStorage();
      expect(readState).not.toBeNull();
      expect(readState?.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(readState?.form?.patientName).toBe('Maria Silva');
      expect(readState?.finalText).toBe('Texto final do atendimento');
    });

    it('ciclo completo: build → write → read mantém integridade dos dados', () => {
      const history: SavedAttendance[] = [
        {
          id: 'id1',
          patientKey: 'key1',
          patientName: 'João',
          appointmentDate: '2025-03-25',
          chiefComplaint: 'Dor crônica',
          savedAt: '2025-03-25T10:00:00Z',
          finalText: 'Relatório 1',
          form: { ...defaultForm, patientName: 'João' },
        },
      ];

      const patients: PatientRecord[] = [
        {
          id: 'id1',
          patientKey: 'key1',
          name: 'João Silva',
          birthDate: '1980-05-15',
          contact: '11999999999',
          savedAt: '2025-03-25T10:00:00Z',
        },
      ];

      const form: AttendanceForm = {
        ...defaultForm,
        patientName: 'João Silva',
        painScore: '7',
        chiefComplaint: 'Dor crônica em coluna',
      };

      const state = buildStoredState(form, defaultTemplates, 'Texto final', history, patients);
      writeStorage(STORAGE_KEY, JSON.stringify(state));

      const readState = readStorage();
      expect(readState?.history?.length).toBe(1);
      expect(readState?.history?.[0].patientName).toBe('João');
      expect(readState?.patients?.length).toBe(1);
      expect(readState?.patients?.[0].name).toBe('João Silva');
      expect(readState?.form?.painScore).toBe('7');
    });
  });
});
