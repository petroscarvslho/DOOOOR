import { type StoredState, type Templates, defaultForm, defaultTemplates } from '../types';

/**
 * Current schema version. Increment this when making breaking changes to stored data.
 * Start at 2 since legacy data (without schemaVersion) is implicitly v1.
 */
export const CURRENT_SCHEMA_VERSION = 3;

/**
 * Represents a single migration step from one schema version to the next.
 */
interface Migration {
  version: number;
  migrate: (data: any) => any;
}

/**
 * Migration from v1 (implicit, no schemaVersion field) to v2.
 * Adds schemaVersion field and normalizes missing fields using defaultForm.
 */
function migrateV1toV2(data: any): any {
  // Merge stored form with defaults — defaultForm provides all missing fields
  const normalizedForm = { ...defaultForm, ...(data.form ?? {}) };

  // Normalize templates
  const templates = (data.templates ?? {}) as Partial<Templates>;
  const normalizedTemplates = {
    ...defaultTemplates,
    ...templates,
  };

  return {
    schemaVersion: 2,
    version: data.version ?? 'dor-v0.1',
    exportedAt: data.exportedAt,
    form: normalizedForm,
    templates: normalizedTemplates,
    finalText: data.finalText ?? '',
    history: Array.isArray(data.history) ? data.history : [],
    patients: Array.isArray(data.patients) ? data.patients : [],
    backupMeta: data.backupMeta,
  };
}

/**
 * Array of all migrations, ordered by version.
 * To add a new migration:
 * 1. Increment CURRENT_SCHEMA_VERSION
 * 2. Add a new migration function (e.g., migrateV2toV3)
 * 3. Append it to this array with { version: 3, migrate: migrateV2toV3 }
 */
/**
 * Migration from v2 to v3.
 * Adds 'diagnosis' field to the form.
 */
function migrateV2toV3(data: any): any {
  const form = data.form ?? {};
  return {
    ...data,
    schemaVersion: 3,
    form: {
      ...form,
      diagnosis: form.diagnosis ?? '',
    },
  };
}

const migrations: Migration[] = [
  { version: 2, migrate: migrateV1toV2 },
  { version: 3, migrate: migrateV2toV3 },
];

/**
 * Detects the current version of stored data and runs all necessary migrations.
 *
 * - If data has no schemaVersion, it's treated as v1
 * - Migrations are applied sequentially up to CURRENT_SCHEMA_VERSION
 * - Returns the fully migrated data
 *
 * @param data - Raw data parsed from localStorage
 * @returns Migrated StoredState
 */
export function migrateState(data: any): StoredState {
  if (!data || typeof data !== 'object') {
    // Invalid or missing data — return minimal v2 state
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      form: {},
      templates: {},
      finalText: '',
      history: [],
      patients: [],
    };
  }

  // Detect current version: missing schemaVersion means v1
  let currentVersion = data.schemaVersion ?? 1;
  let result = data;

  // Run migrations sequentially
  for (const migration of migrations) {
    if (currentVersion < migration.version) {
      result = migration.migrate(result);
      currentVersion = migration.version;
    }
  }

  // Final validation: ensure schemaVersion matches current
  if (result.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    result.schemaVersion = CURRENT_SCHEMA_VERSION;
  }

  return result as StoredState;
}
