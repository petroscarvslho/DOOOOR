import { describe, it, expect } from 'vitest';
import { migrateState, CURRENT_SCHEMA_VERSION } from '../utils/migrations';

describe('migrateState', () => {
  it('retorna estado mínimo para dados nulos', () => {
    const result = migrateState(null);
    expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(result.history).toEqual([]);
    expect(result.patients).toEqual([]);
  });

  it('retorna estado mínimo para dados undefined', () => {
    const result = migrateState(undefined);
    expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('migra dados v1 (sem schemaVersion) para v3 (atual)', () => {
    const v1Data = {
      form: { patientName: 'João' },
      templates: {},
      finalText: 'teste',
      history: [{ id: '1', patientKey: 'joao', patientName: 'João', appointmentDate: '', chiefComplaint: '', savedAt: '', finalText: '', form: {} }],
    };
    const result = migrateState(v1Data);

    expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(result.form?.patientName).toBe('João');
    expect(result.form?.diagnosis).toBe('');
    expect(result.history).toHaveLength(1);
    expect(result.finalText).toBe('teste');
  });

  it('migra dados v2 para v3 (adiciona campo diagnosis)', () => {
    const v2Data = {
      schemaVersion: 2,
      form: { patientName: 'Maria' },
      templates: {},
      finalText: '',
      history: [],
      patients: [],
    };
    const result = migrateState(v2Data);
    expect(result.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(result.form?.patientName).toBe('Maria');
    expect(result.form?.diagnosis).toBe('');
  });

  it('preserva dados v3 sem alterações', () => {
    const v3Data = {
      schemaVersion: 3,
      form: { patientName: 'Carlos', diagnosis: 'fibromialgia' },
      templates: {},
      finalText: '',
      history: [],
      patients: [],
    };
    const result = migrateState(v3Data);
    expect(result.schemaVersion).toBe(3);
    expect(result.form?.patientName).toBe('Carlos');
    expect(result.form?.diagnosis).toBe('fibromialgia');
  });

  it('garante arrays para history/patients mesmo se ausentes em v1', () => {
    const result = migrateState({ form: {} });
    expect(Array.isArray(result.history)).toBe(true);
    expect(Array.isArray(result.patients)).toBe(true);
  });

  it('CURRENT_SCHEMA_VERSION é 3', () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(3);
  });
});
