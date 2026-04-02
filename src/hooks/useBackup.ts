import { useRef, useState, useMemo } from 'react';
import type { PatientRecord, SavedAttendance, StoredState, Templates, AttendanceForm } from '../types';
import { defaultForm, defaultTemplates } from '../types';
import { buildStoredState } from '../utils/storage';
import { formatDateTime } from '../utils/formatters';
import { buildAttendanceText } from '../utils/textBuilder';

interface UseBackupParams {
  initialBackupMeta?: StoredState['backupMeta'];
  form: AttendanceForm;
  templates: Templates;
  finalText: string;
  history: SavedAttendance[];
  patients: PatientRecord[];
  activeSection: string;
}

export function useBackup({
  initialBackupMeta,
  form,
  templates,
  finalText,
  history,
  patients,
  activeSection,
}: UseBackupParams) {
  const [backupMeta, setBackupMeta] = useState<StoredState['backupMeta']>(initialBackupMeta);
  const importInputRef = useRef<HTMLInputElement>(null);

  const backupStamp = useMemo(
    () =>
      backupMeta ? `Último backup ${backupMeta.type} em ${formatDateTime(backupMeta.at)}` : '',
    [backupMeta],
  );

  function handleExportState(onFeedback: (message: string) => void, onSetActiveSection: (section: any) => void) {
    if (activeSection !== 'atendimento') {
      onSetActiveSection('atendimento');
      return;
    }

    try {
      const exportedAt = new Date().toISOString();
      const blob = new Blob(
        [JSON.stringify(buildStoredState(form, templates, finalText, history, patients, backupMeta, exportedAt), null, 2)],
        {
          type: 'application/json',
        },
      );
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      const dateTag = exportedAt.slice(0, 10);

      link.href = url;
      link.download = `dor-backup-${dateTag}.json`;
      link.click();

      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      setBackupMeta({
        type: 'exportado',
        at: exportedAt,
      });
      onFeedback('Backup JSON exportado');
    } catch (error) {
      onFeedback('Erro ao exportar backup');
    }
  }

  function handleImportClick(onSetActiveSection: (section: any) => void) {
    if (activeSection !== 'atendimento') {
      onSetActiveSection('atendimento');
      return;
    }

    importInputRef.current?.click();
  }

  async function handleImportState(
    event: React.ChangeEvent<HTMLInputElement>,
    onFeedback: (message: string) => void,
    onSetForm: (updater: (current: AttendanceForm) => AttendanceForm) => void,
    onSetTemplates: (updater: (current: Templates) => Templates) => void,
    onSetHistory: (updater: (current: SavedAttendance[]) => SavedAttendance[]) => void,
    onSetPatients: (updater: (current: PatientRecord[]) => PatientRecord[]) => void,
    onSetFinalText: (text: string) => void,
    onSetUndoStack: (stack: AttendanceForm[]) => void,
    onSetRedoStack: (stack: AttendanceForm[]) => void,
    onSetActiveSection: (section: any) => void,
  ) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      onFeedback('Arquivo muito grande (máx 5 MB)');
      return;
    }

    if (!file.name.endsWith('.json')) {
      onFeedback('Formato inválido — selecione um arquivo .json');
      return;
    }

    try {
      const content = await file.text();
      let parsed: StoredState | null;
      try {
        parsed = JSON.parse(content) as StoredState | null;
      } catch {
        onFeedback('JSON malformado — arquivo corrompido ou inválido');
        return;
      }

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('invalid-file');
      }

      // Must have at least form or history to be a valid backup
      if (!parsed.form && !parsed.history && !parsed.patients) {
        onFeedback('Arquivo não contém dados de atendimento válidos');
        return;
      }

      // Validate expected shape of imported state
      if (parsed.form && typeof parsed.form !== 'object') {
        throw new Error('invalid-form-data');
      }
      if (parsed.history && !Array.isArray(parsed.history)) {
        throw new Error('invalid-history-data');
      }
      if (parsed.patients && !Array.isArray(parsed.patients)) {
        throw new Error('invalid-patients-data');
      }
      if (parsed.templates && typeof parsed.templates !== 'object') {
        throw new Error('invalid-templates-data');
      }

      const nextForm = { ...defaultForm, ...(parsed.form ?? {}) };
      const nextTemplates = { ...defaultTemplates, ...(parsed.templates ?? {}) };
      const nextHistory = Array.isArray(parsed.history) ? parsed.history : [];
      const nextPatients = Array.isArray(parsed.patients) ? parsed.patients : [];
      const importedAt = parsed.exportedAt || new Date().toISOString();
      const nextFinalText =
        typeof parsed.finalText === 'string' && parsed.finalText.trim()
          ? parsed.finalText
          : buildAttendanceText(nextForm, nextTemplates);

      const confirmed = window.confirm('Importar este backup e substituir o estado atual do app?');
      if (!confirmed) {
        onFeedback('Importação cancelada');
        return;
      }

      onSetForm(() => nextForm);
      onSetTemplates(() => nextTemplates);
      onSetHistory(() => nextHistory);
      onSetPatients(() => nextPatients);
      setBackupMeta({
        type: 'importado',
        at: importedAt,
      });
      onSetFinalText(nextFinalText);
      onSetUndoStack([]);
      onSetRedoStack([]);
      onSetActiveSection('atendimento');
      onFeedback('Backup JSON importado');
    } catch {
      onFeedback('Não foi possível importar este arquivo');
    } finally {
      event.target.value = '';
    }
  }

  return {
    backupMeta,
    setBackupMeta,
    backupStamp,
    importInputRef,
    handleExportState,
    handleImportClick,
    handleImportState,
  };
}
