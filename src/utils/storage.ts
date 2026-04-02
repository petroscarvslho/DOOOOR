import { STORAGE_KEY, type StoredState, type AttendanceForm, type Templates, type SavedAttendance, type PatientRecord } from '../types';
import { migrateState, CURRENT_SCHEMA_VERSION } from './migrations';

export function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, 'test');
    window.localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    if (error instanceof Error && error.name === 'SecurityError') {
      // Private browsing or security restriction — silent
    } else {
      // Unexpected storage error — silent
    }
    return false;
  }
}

export function readStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    // Validate basic structure before trusting parsed data
    if (parsed === null || typeof parsed !== 'object') {
      return null;
    }
    return migrateState(parsed as StoredState);
  } catch (error) {
    if (error instanceof Error && error.name === 'SecurityError') {
      // Private browsing — silent
    } else {
      // Parse or access error — silent
    }
    return null;
  }
}

export function writeStorage(key: string, value: string): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'QuotaExceededError') {
        // Quota exceeded — caller handles via return false
        return false;
      }
      if (error.name === 'SecurityError') {
        // Private browsing — silent
        return false;
      }
    }
    // Unexpected write error
    return false;
  }
}

export function buildStoredState(
  form: AttendanceForm,
  templates: Templates,
  finalText: string,
  history: SavedAttendance[],
  patients: PatientRecord[],
  backupMeta?: StoredState['backupMeta'],
  exportedAtOverride?: string,
): StoredState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    version: 'dor-v0.1',
    exportedAt: exportedAtOverride ?? backupMeta?.at,
    form,
    templates,
    finalText,
    history,
    patients,
    backupMeta,
  };
}
