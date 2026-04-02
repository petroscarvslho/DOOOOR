/**
 * Shared helpers for Stage component tests.
 * Provides a clean defaultForm, mock functions, and render utilities.
 */
import { vi } from 'vitest';
import { type AttendanceForm, defaultForm } from '../../types';

/** Fresh copy of defaultForm for each test (no date side-effects). */
export function createTestForm(overrides: Partial<AttendanceForm> = {}): AttendanceForm {
  return {
    ...defaultForm,
    appointmentDate: '2026-03-26',
    visitTime: '14:00',
    ...overrides,
  };
}

/** Standard mock for updateForm(key, value). */
export function createUpdateFormMock() {
  return vi.fn((_key: keyof AttendanceForm, _value: AttendanceForm[keyof AttendanceForm]) => {
    // Mock implementation
  });
}

/** Standard mock for onFormChange callback. */
export function createOnFormChangeMock() {
  return vi.fn(() => {
    // Mock implementation
  });
}

/** Standard mock for onToggleCollapse callback. */
export function createOnToggleCollapseMock() {
  return vi.fn(() => {
    // Mock implementation
  });
}

/** Standard mock for updateScaleField (PainStage). */
export function createUpdateScaleFieldMock() {
  return vi.fn((_key: string, _value: string) => {
    // Mock implementation
  });
}

/** Extracts the [key, value] args from the nth call to updateForm. */
export function getUpdateCall(mock: ReturnType<typeof createUpdateFormMock>, index = 0) {
  const call = mock.mock.calls[index];
  return { key: call?.[0], value: call?.[1] };
}
