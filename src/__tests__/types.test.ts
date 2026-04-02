import { describe, it, expect } from 'vitest';
import { defaultForm, defaultTemplates, STORAGE_KEY } from '../types';

describe('defaultForm', () => {
  it('tem todos os campos obrigatórios do AttendanceForm', () => {
    // Campos essenciais que nunca devem ser removidos
    const essentialFields = [
      'patientName',
      'patientBirthDate',
      'appointmentDate',
      'painScore',
      'chiefComplaint',
      'examMode',
      'examDetails',
      'conduct',
      'careBranch',
      'instrumentScores',
    ];

    for (const field of essentialFields) {
      expect(defaultForm).toHaveProperty(field);
    }
  });

  it('examMode default é "normal"', () => {
    expect(defaultForm.examMode).toBe('normal');
  });

  it('instrumentScores default é objeto vazio', () => {
    expect(defaultForm.instrumentScores).toEqual({});
  });
});

describe('defaultTemplates', () => {
  it('tem os 4 templates obrigatórios', () => {
    expect(defaultTemplates).toHaveProperty('normalExam');
    expect(defaultTemplates).toHaveProperty('alteredExam');
    expect(defaultTemplates).toHaveProperty('defaultConduct');
    expect(defaultTemplates).toHaveProperty('stamp');
  });

  it('templates não são vazios', () => {
    expect(defaultTemplates.normalExam.length).toBeGreaterThan(0);
    expect(defaultTemplates.alteredExam.length).toBeGreaterThan(0);
    expect(defaultTemplates.stamp.length).toBeGreaterThan(0);
  });
});

describe('STORAGE_KEY', () => {
  it('é a chave esperada', () => {
    expect(STORAGE_KEY).toBe('dor.local.attendance.v1');
  });
});
