import { STORAGE_KEY, type StoredState } from '../types';

export function readStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as StoredState;
  } catch {
    return null;
  }
}

export function buildStoredState(
  form: any,
  templates: any,
  finalText: string,
  history: any[],
  patients: any[],
  backupMeta?: StoredState['backupMeta'],
  exportedAtOverride?: string,
): StoredState {
  return {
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
