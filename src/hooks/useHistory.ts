import { useMemo, useState } from 'react';
import type { AttendanceForm, SavedAttendance } from '../types';
import { defaultForm } from '../types';
import { formatDateTime, normalizePatientKey } from '../utils/formatters';

interface UseHistoryParams {
  initialHistory: SavedAttendance[];
  patientName: string;
  finalText: string;
  form: AttendanceForm;
  generatedText: string;
}

export function useHistory({ initialHistory, patientName, finalText, form, generatedText }: UseHistoryParams) {
  const [history, setHistory] = useState<SavedAttendance[]>(initialHistory);

  const patientKey = useMemo(() => normalizePatientKey(patientName), [patientName]);

  const historyItems = useMemo(
    () => (patientKey ? history.filter((item) => item.patientKey === patientKey) : history.slice(0, 6)),
    [patientKey, history],
  );

  const recentHistory = useMemo(() => history.slice(0, 4), [history]);

  const historyStamp = useMemo(
    () =>
      historyItems[0]?.savedAt ? `Último salvamento: ${formatDateTime(historyItems[0].savedAt)}` : '',
    [historyItems],
  );

  function handleSaveHistory(onFeedback: (message: string) => void, onSetFinalText: (text: string) => void) {
    const patientNameTrimmed = patientName.trim();
    if (!patientNameTrimmed) {
      onFeedback('Informe o nome do paciente para salvar');
      return;
    }

    const savedText = finalText.trim() || generatedText;
    const entry: SavedAttendance = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
      patientKey: normalizePatientKey(patientNameTrimmed),
      patientName: patientNameTrimmed,
      appointmentDate: form.appointmentDate,
      chiefComplaint: form.chiefComplaint.trim(),
      savedAt: new Date().toISOString(),
      finalText: savedText,
      form: {
        ...form,
        patientName: patientNameTrimmed,
      },
    };

    setHistory((current) => [entry, ...current]);
    onSetFinalText(savedText);
    onFeedback(`Salvo: ${patientNameTrimmed}`);
  }

  function handleLoadHistory(
    entry: SavedAttendance,
    onSetForm: (updater: (current: AttendanceForm) => AttendanceForm) => void,
    onSetFinalText: (text: string) => void,
    onSetActiveSection: (section: any) => void,
    onFeedback: (message: string) => void,
  ) {
    onSetForm(() => ({ ...defaultForm, ...entry.form }));
    onSetFinalText(entry.finalText);
    onSetActiveSection('atendimento');
    onFeedback('Atendimento carregado do histórico');
  }

  function handleDeleteHistory(entry: SavedAttendance, onFeedback: (message: string) => void) {
    const confirmed = window.confirm(`Remover o atendimento salvo de "${entry.patientName}"?`);
    if (!confirmed) {
      return;
    }

    setHistory((current) => current.filter((item) => item.id !== entry.id));
    onFeedback('Atendimento removido do histórico');
  }

  function handleExportAttendance(entry: SavedAttendance, onFeedback: (message: string) => void) {
    try {
      const patientNameExport = entry.form.patientName || 'sem-nome';
      const dateTag = entry.appointmentDate;
      const filename = `atendimento_${patientNameExport}_${dateTag}.txt`;

      const blob = new Blob([entry.finalText], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');

      link.href = url;
      link.download = filename;
      link.click();

      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      onFeedback('Atendimento exportado como texto');
    } catch (error) {
      onFeedback('Erro ao exportar atendimento');
    }
  }

  function handleExportAttendanceJSON(entry: SavedAttendance, onFeedback: (message: string) => void) {
    try {
      const patientNameExport = entry.form.patientName || 'sem-nome';
      const dateTag = entry.appointmentDate;
      const filename = `atendimento_${patientNameExport}_${dateTag}.json`;

      const blob = new Blob([JSON.stringify(entry, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');

      link.href = url;
      link.download = filename;
      link.click();

      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      onFeedback('Atendimento exportado como JSON');
    } catch (error) {
      onFeedback('Erro ao exportar atendimento JSON');
    }
  }

  function handleExportHistoryCSV(onFeedback: (message: string) => void) {
    try {
      if (history.length === 0) {
        onFeedback('Nenhum atendimento para exportar');
        return;
      }

      const headers = ['Data', 'Hora', 'Paciente', 'Queixa Principal', 'Hipótese', 'Conduta', 'Status Final', 'NRS'];

      const escapeCSV = (value: string | undefined) => {
        if (!value) return '';
        const v = String(value).trim();
        if (v.includes(',') || v.includes('"') || v.includes('\n') || v.includes('\r')) {
          return `"${v.replace(/"/g, '""')}"`;
        }
        return v;
      };

      const rows = history.map((entry) => [
        entry.appointmentDate || '',
        entry.form.visitTime || '',
        escapeCSV(entry.patientName),
        escapeCSV(entry.chiefComplaint),
        escapeCSV(entry.form.mainHypothesis),
        escapeCSV(entry.form.conduct),
        escapeCSV(entry.form.finalStatus),
        entry.form.painScore || '',
      ]);

      const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
      const withBOM = '\uFEFF' + csv;

      const dateTag = new Date().toISOString().slice(0, 10);
      const blob = new Blob([withBOM], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');

      link.href = url;
      link.download = `historico_dor_${dateTag}.csv`;
      link.click();

      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      onFeedback(`Histórico exportado com ${history.length} registros`);
    } catch (error) {
      onFeedback('Erro ao exportar histórico');
    }
  }

  return {
    history,
    setHistory,
    historyItems,
    recentHistory,
    historyStamp,
    handleSaveHistory,
    handleLoadHistory,
    handleDeleteHistory,
    handleExportAttendance,
    handleExportAttendanceJSON,
    handleExportHistoryCSV,
  };
}
