import { useEffect, useMemo, useRef, useState } from 'react';
import {
  type AttendanceForm,
  type PatientRecord,
  type SavedAttendance,
  type SectionKey,
  type StoredState,
  type Templates,
  STORAGE_KEY,
  defaultForm,
  defaultTemplates,
} from '../types';
import { buildAttendanceText } from '../utils/textBuilder';
import { buildStoredState, readStorage, writeStorage } from '../utils/storage';
import { formatDateTime, normalizePatientKey } from '../utils/formatters';
import { useFormState } from './useFormState';
import { useFeedback } from './useFeedback';

// ─────────────────────────────────────────────────────────────────────────────
// useAppState — Central state hub for the DOR app
//
// Composes:
//   • useFormState  → form, undo/redo, draft detection
//   • useFeedback   → all toast/feedback states with auto-dismiss
//
// Manages directly:
//   • templates, finalText, activeSection
//   • history (saved attendances)
//   • patients (patient registry)
//   • backup/import/export
//   • localStorage persistence (debounced)
//   • clipboard, print, and cross-module actions
// ─────────────────────────────────────────────────────────────────────────────

export function useAppState() {
  // ── Initialization ──────────────────────────────────────────────────────
  const storedState = readStorage();
  const initialForm: AttendanceForm = {
    ...defaultForm,
    ...(storedState?.form ?? {}),
    appointmentDate: storedState?.form?.appointmentDate || new Date().toISOString().slice(0, 10),
    visitTime: storedState?.form?.visitTime || new Date().toTimeString().slice(0, 5),
  };
  const initialTemplates: Templates = { ...defaultTemplates, ...(storedState?.templates ?? {}) };
  const initialGeneratedText = buildAttendanceText(initialForm, initialTemplates);

  // ── Sub-hooks (self-contained, no shared state deps) ────────────────────
  const formState = useFormState(initialForm);
  const feedback = useFeedback();

  // ── Core state ──────────────────────────────────────────────────────────
  const [templates, setTemplates] = useState<Templates>(initialTemplates);
  const [finalText, setFinalText] = useState<string>(storedState?.finalText ?? initialGeneratedText);
  const [history, setHistory] = useState<SavedAttendance[]>(storedState?.history ?? []);
  const [patients, setPatients] = useState<PatientRecord[]>(storedState?.patients ?? []);
  const [backupMeta, setBackupMeta] = useState<StoredState['backupMeta']>(storedState?.backupMeta);
  const [activeSection, setActiveSection] = useState<SectionKey>('inicio');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  // ── Refs ────────────────────────────────────────────────────────────────
  const importInputRef = useRef<HTMLInputElement>(null);
  const copyInProgressRef = useRef(false);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // ── Derived values ──────────────────────────────────────────────────────
  const { form } = formState;

  const generatedText = useMemo(
    () => buildAttendanceText(form, templates),
    [form, templates],
  );

  const patientKey = useMemo(
    () => normalizePatientKey(form.patientName),
    [form.patientName],
  );

  const patientItems = useMemo(
    () => (patientKey ? patients.filter((p) => p.patientKey === patientKey) : patients.slice(0, 6)),
    [patientKey, patients],
  );

  const historyItems = useMemo(
    () => (patientKey ? history.filter((h) => h.patientKey === patientKey) : history.slice(0, 6)),
    [patientKey, history],
  );

  const recentHistory = useMemo(() => history.slice(0, 4), [history]);
  const statusMessage = feedback.historyFeedback;
  const globalTopFeedback = feedback.backupFeedback || feedback.templateFeedback;

  const homeContinueLabel = useMemo(() => {
    const name = formState.currentPatientName;
    return name
      ? `Continuar ${name.length > 18 ? `${name.slice(0, 18)}...` : name}`
      : 'Continuar atendimento';
  }, [formState.currentPatientName]);

  const backupStamp = useMemo(
    () => (backupMeta ? `Último backup ${backupMeta.type} em ${formatDateTime(backupMeta.at)}` : ''),
    [backupMeta],
  );

  const historyStamp = useMemo(
    () => (historyItems[0]?.savedAt ? `Último salvamento: ${formatDateTime(historyItems[0].savedAt)}` : ''),
    [historyItems],
  );

  const patientStamp = useMemo(
    () => (patientItems[0]?.savedAt ? `Último paciente salvo: ${formatDateTime(patientItems[0].savedAt)}` : ''),
    [patientItems],
  );

  // ── Persistence (debounced 500ms) ───────────────────────────────────────
  useEffect(() => {
    clearTimeout(persistTimerRef.current);
    persistTimerRef.current = setTimeout(() => {
      const success = writeStorage(
        STORAGE_KEY,
        JSON.stringify(buildStoredState(form, templates, finalText, history, patients, backupMeta)),
      );
      if (!success) {
        feedback.setStorageFeedback('⚠ Armazenamento cheio — limpe o histórico para continuar salvando');
      } else if (feedback.storageFeedback) {
        feedback.setStorageFeedback('');
      }
      setLastSavedAt(Date.now());
    }, 500);
    return () => clearTimeout(persistTimerRef.current);
  }, [form, templates, finalText, history, patients, backupMeta]);

  // ── Template helpers ────────────────────────────────────────────────────
  function updateTemplate<K extends keyof Templates>(field: K, value: Templates[K]) {
    setTemplates((prev) => ({ ...prev, [field]: value }));
  }

  // ── Clipboard ───────────────────────────────────────────────────────────
  async function handleCopy() {
    if (copyInProgressRef.current) return;
    copyInProgressRef.current = true;
    try {
      await navigator.clipboard.writeText(finalText);
      feedback.setCopyFeedback('Copiado ✓');
    } catch (err) {
      console.error('[DOR] Clipboard write failed:', err);
      try {
        const textarea = document.createElement('textarea');
        textarea.value = finalText;
        document.body.appendChild(textarea);
        try {
          textarea.select();
          const ok = document.execCommand('copy');
          feedback.setCopyFeedback(ok ? 'Copiado ✓' : 'Erro ao copiar');
        } finally {
          document.body.removeChild(textarea);
        }
      } catch (fallbackErr) {
        console.error('[DOR] Fallback copy via execCommand failed:', fallbackErr);
        feedback.setCopyFeedback('Erro ao copiar');
      }
    } finally {
      copyInProgressRef.current = false;
    }
  }

  // ── Templates ───────────────────────────────────────────────────────────
  function handleResetTemplates() {
    if (activeSection !== 'editar') {
      setActiveSection('editar');
      return;
    }
    if (!window.confirm('Restaurar os modelos padrão e descartar os textos editados atuais?')) return;
    setTemplates(defaultTemplates);
    feedback.setTemplateFeedback('Modelos restaurados');
  }

  // ── Reset App ───────────────────────────────────────────────────────────
  function handleResetApp() {
    if (!window.confirm('Tem certeza que deseja apagar TODOS os dados locais? Esta ação é irreversível.')) {
      feedback.setBackupFeedback('Limpeza cancelada');
      return;
    }
    if (!window.confirm('CONFIRMAÇÃO FINAL: Pacientes, histórico, templates e rascunho serão apagados permanentemente. Continuar?')) {
      feedback.setBackupFeedback('Limpeza cancelada');
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    const nextForm: AttendanceForm = {
      ...defaultForm,
      appointmentDate: new Date().toISOString().slice(0, 10),
      visitTime: new Date().toTimeString().slice(0, 5),
    };
    formState.setForm(nextForm);
    formState.setUndoStack([]);
    formState.setRedoStack([]);
    setTemplates(defaultTemplates);
    setHistory([]);
    setPatients([]);
    setBackupMeta(undefined);
    const nextFinalText = buildAttendanceText(nextForm, defaultTemplates);
    setFinalText(nextFinalText);
    setActiveSection('inicio');
    feedback.setBackupFeedback('Dados locais apagados com sucesso');
  }

  // ── Preview / Print ─────────────────────────────────────────────────────
  function handleRefreshPreview() {
    setFinalText(generatedText);
  }

  function handleGlobalPrint() {
    if (activeSection !== 'atendimento') {
      setActiveSection('atendimento');
      return;
    }
    setFinalText(generatedText);
    requestAnimationFrame(() => {
      setTimeout(() => window.print(), 50);
    });
  }

  // ── New attendance ──────────────────────────────────────────────────────
  function handleStartNewAttendance(openAttendanceSection = false) {
    if (formState.draftInProgress) {
      if (!window.confirm('Iniciar novo atendimento e limpar os dados clínicos atuais?')) return;
    }
    const nextForm: AttendanceForm = {
      ...defaultForm,
      appointmentDate: new Date().toISOString().slice(0, 10),
      visitTime: new Date().toTimeString().slice(0, 5),
    };
    formState.setForm(nextForm);
    setFinalText(buildAttendanceText(nextForm, templates));
    feedback.setCopyFeedback('');
    feedback.setBackupFeedback('');
    feedback.setHistoryFeedback('Novo atendimento iniciado');
    if (openAttendanceSection) setActiveSection('atendimento');
  }

  // ── History ─────────────────────────────────────────────────────────────
  function handleSaveHistory() {
    const name = form.patientName.trim();
    if (!name) {
      feedback.setHistoryFeedback('Informe o nome do paciente para salvar');
      return;
    }
    const savedText = finalText.trim() || generatedText;
    const entry: SavedAttendance = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
      patientKey: normalizePatientKey(name),
      patientName: name,
      appointmentDate: form.appointmentDate,
      chiefComplaint: form.chiefComplaint.trim(),
      savedAt: new Date().toISOString(),
      finalText: savedText,
      form: { ...form, patientName: name },
    };
    setHistory((prev) => [entry, ...prev]);
    setFinalText(savedText);
    feedback.setHistoryFeedback(`Salvo: ${name}`);
  }

  function handleLoadHistory(entry: SavedAttendance) {
    formState.setForm({ ...defaultForm, ...entry.form });
    setFinalText(entry.finalText);
    setActiveSection('atendimento');
    feedback.setHistoryFeedback('Atendimento carregado do histórico');
  }

  function handleDeleteHistory(entry: SavedAttendance) {
    if (!window.confirm(`Remover o atendimento salvo de "${entry.patientName}"?`)) return;
    setHistory((prev) => prev.filter((h) => h.id !== entry.id));
    feedback.setHistoryFeedback('Atendimento removido do histórico');
  }

  function handleOpenRecentAttendance(entry: SavedAttendance) {
    handleLoadHistory(entry);
  }

  // ── Patients ────────────────────────────────────────────────────────────
  function handleSavePatient() {
    const name = form.patientName.trim();
    if (!name) {
      feedback.setPatientFeedback('Informe o nome para salvar o paciente');
      return;
    }
    const key = normalizePatientKey(name);
    const existing = patients.find((p) => p.patientKey === key);
    if (existing) {
      if (!window.confirm(`Já existe um paciente salvo com o nome "${name}". Sobrescrever este cadastro local?`)) {
        feedback.setPatientFeedback('Sobrescrita do paciente cancelada');
        return;
      }
    }
    const entry: PatientRecord = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
      patientKey: key,
      name,
      birthDate: form.patientBirthDate,
      contact: form.patientContact.trim(),
      savedAt: new Date().toISOString(),
    };
    setPatients((prev) => {
      const old = prev.find((p) => p.patientKey === key);
      const next = old ? { ...entry, id: old.id } : entry;
      return [next, ...prev.filter((p) => p.patientKey !== key)];
    });
    feedback.setPatientFeedback('Paciente salvo no cadastro local');
  }

  function handleLoadPatient(entry: PatientRecord) {
    // Safety: validate entry has required fields
    if (!entry || typeof entry !== 'object') {
      console.error('[DOR] handleLoadPatient: entrada é nula ou não é um objeto', entry);
      feedback.setPatientFeedback('Paciente inválido ou corrompido — não é possível carregá-lo');
      return;
    }
    if (!entry.name && !entry.birthDate && !entry.contact) {
      console.error('[DOR] handleLoadPatient: entrada sem campos obrigatórios', entry);
      feedback.setPatientFeedback('Paciente inválido ou corrompido — não é possível carregá-lo');
      return;
    }
    if (!entry.name) {
      console.error('[DOR] handleLoadPatient: paciente sem nome', entry);
      feedback.setPatientFeedback('Paciente sem nome — não é possível carregá-lo');
      return;
    }

    const patientKey = normalizePatientKey(entry.name);
    const mostRecentAttendance = history.find((h) => h.patientKey === patientKey);

    formState.setForm((prev) => {
      const updated = {
        ...prev,
        patientName: entry.name || '',
        patientBirthDate: entry.birthDate || '',
        patientContact: entry.contact || '',
        visitType: 'Retorno',
      };

      if (mostRecentAttendance) {
        const { form: prevForm } = mostRecentAttendance;
        updated.painPrimaryLocation = prevForm.painPrimaryLocation || prev.painPrimaryLocation;
        updated.allergies = prevForm.allergies || prev.allergies;
        updated.relevantComorbidity = prevForm.relevantComorbidity || prev.relevantComorbidity;
        updated.anticoagulantStatus = prevForm.anticoagulantStatus || prev.anticoagulantStatus;
        updated.mainHypothesis = prevForm.mainHypothesis || prev.mainHypothesis;
        updated.syndromeOrTargetRegion = prevForm.syndromeOrTargetRegion || prev.syndromeOrTargetRegion;
        updated.professionalName = prevForm.professionalName || prev.professionalName;
      }

      return updated;
    });

    setActiveSection('atendimento');
    const feedbackMsg = mostRecentAttendance
      ? 'Paciente carregado com dados do último atendimento'
      : 'Paciente carregado no atendimento';
    feedback.setPatientFeedback(feedbackMsg);
  }

  function handleDeletePatient(entry: PatientRecord) {
    if (!window.confirm(`Remover o paciente "${entry.name}" do cadastro local?`)) return;
    setPatients((prev) => prev.filter((p) => p.id !== entry.id));
    feedback.setPatientFeedback('Paciente removido do cadastro local');
  }

  // ── Export ──────────────────────────────────────────────────────────────
  function handleExportState() {
    if (activeSection !== 'atendimento') {
      setActiveSection('atendimento');
      return;
    }
    try {
      const exportedAt = new Date().toISOString();
      const blob = new Blob(
        [JSON.stringify(buildStoredState(form, templates, finalText, history, patients, backupMeta, exportedAt), null, 2)],
        { type: 'application/json' },
      );
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dor-backup-${exportedAt.slice(0, 10)}.json`;
      link.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      setBackupMeta({ type: 'exportado', at: exportedAt });
      feedback.setBackupFeedback('Backup JSON exportado');
    } catch (err) {
      console.error('[DOR] handleExportState: falha ao exportar backup completo:', err);
      feedback.setBackupFeedback('Erro ao exportar backup');
    }
  }

  function handleExportAttendance(entry: SavedAttendance) {
    try {
      const name = entry.form.patientName || 'sem-nome';
      const blob = new Blob([entry.finalText], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `atendimento_${name}_${entry.appointmentDate}.txt`;
      link.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      feedback.setHistoryFeedback('Atendimento exportado como texto');
    } catch (err) {
      console.error('[DOR] handleExportAttendance: falha ao exportar atendimento como texto:', err);
      feedback.setHistoryFeedback('Erro ao exportar atendimento');
    }
  }

  function handleExportAttendanceJSON(entry: SavedAttendance) {
    try {
      const name = entry.form.patientName || 'sem-nome';
      const blob = new Blob([JSON.stringify(entry, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `atendimento_${name}_${entry.appointmentDate}.json`;
      link.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      feedback.setHistoryFeedback('Atendimento exportado como JSON');
    } catch (err) {
      console.error('[DOR] handleExportAttendanceJSON: falha ao exportar atendimento como JSON:', err);
      feedback.setHistoryFeedback('Erro ao exportar atendimento JSON');
    }
  }

  function handleExportHistoryCSV() {
    try {
      if (history.length === 0) {
        feedback.setHistoryFeedback('Nenhum atendimento para exportar');
        return;
      }
      const headers = ['Data', 'Hora', 'Paciente', 'Queixa Principal', 'Hipótese', 'Conduta', 'Status Final', 'NRS'];
      const esc = (v: string | undefined) => {
        if (!v) return '';
        const s = String(v).trim();
        return s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')
          ? `"${s.replace(/"/g, '""')}"`
          : s;
      };
      const rows = history.map((e) => [
        e.appointmentDate || '', e.form.visitTime || '', esc(e.patientName), esc(e.chiefComplaint),
        esc(e.form.mainHypothesis), esc(e.form.conduct), esc(e.form.finalStatus), e.form.painScore || '',
      ]);
      const csv = '\uFEFF' + [headers, ...rows].map((r) => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `historico_dor_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      feedback.setHistoryFeedback(`Histórico exportado com ${history.length} registros`);
    } catch (err) {
      console.error('[DOR] handleExportHistoryCSV: falha ao exportar histórico como CSV:', err);
      feedback.setHistoryFeedback('Erro ao exportar histórico');
    }
  }

  // ── Import ──────────────────────────────────────────────────────────────
  function handleImportClick() {
    if (activeSection !== 'atendimento') {
      setActiveSection('atendimento');
      return;
    }
    importInputRef.current?.click();
  }

  async function handleImportState(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      feedback.setBackupFeedback('Arquivo muito grande (máx 5 MB)');
      return;
    }
    if (!file.name.endsWith('.json')) {
      feedback.setBackupFeedback('Formato inválido — selecione um arquivo .json');
      return;
    }

    try {
      const content = await file.text();
      let parsed: StoredState | null;
      try {
        parsed = JSON.parse(content) as StoredState | null;
      } catch (parseErr) {
        console.error('[DOR] JSON parse failed:', parseErr);
        feedback.setBackupFeedback('JSON malformado — arquivo corrompido ou inválido');
        return;
      }

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('invalid-file');
      }
      if (!parsed.form && !parsed.history && !parsed.patients) {
        feedback.setBackupFeedback('Arquivo não contém dados de atendimento válidos');
        return;
      }
      if (parsed.form && typeof parsed.form !== 'object') throw new Error('invalid-form-data');
      if (parsed.history && !Array.isArray(parsed.history)) throw new Error('invalid-history-data');
      if (parsed.patients && !Array.isArray(parsed.patients)) throw new Error('invalid-patients-data');
      if (parsed.templates && typeof parsed.templates !== 'object') throw new Error('invalid-templates-data');

      // Validate individual history entries have required fields
      if (parsed.history) {
        parsed.history = parsed.history.filter(
          (e: any) => e && typeof e === 'object' && typeof e.id === 'string' && typeof e.patientKey === 'string'
        );
      }
      // Validate individual patient entries have required fields
      if (parsed.patients) {
        parsed.patients = parsed.patients.filter(
          (p: any) => p && typeof p === 'object' && typeof p.id === 'string' && typeof p.name === 'string'
        );
      }

      if (!window.confirm('Importar este backup e substituir o estado atual do app?')) {
        feedback.setBackupFeedback('Importação cancelada');
        return;
      }

      const nextForm = { ...defaultForm, ...(parsed.form ?? {}) };
      const nextTemplates = { ...defaultTemplates, ...(parsed.templates ?? {}) };
      const nextFinalText =
        typeof parsed.finalText === 'string' && parsed.finalText.trim()
          ? parsed.finalText
          : buildAttendanceText(nextForm, nextTemplates);

      formState.setForm(nextForm);
      formState.setUndoStack([]);
      formState.setRedoStack([]);
      setTemplates(nextTemplates);
      setHistory(Array.isArray(parsed.history) ? parsed.history : []);
      setPatients(Array.isArray(parsed.patients) ? parsed.patients : []);
      setBackupMeta({ type: 'importado', at: parsed.exportedAt || new Date().toISOString() });
      setFinalText(nextFinalText);
      setActiveSection('atendimento');
      feedback.setBackupFeedback('Backup JSON importado');
    } catch (err) {
      console.error('[DOR] Import state failed:', err);
      feedback.setBackupFeedback('Erro ao importar backup. Arquivo inválido ou corrompido.');
    } finally {
      event.target.value = '';
    }
  }

  // ── Public API ──────────────────────────────────────────────────────────
  return {
    // Form (from useFormState)
    form,
    setForm: formState.setForm,
    updateForm: formState.updateForm,
    handleUndo: formState.handleUndo,
    handleRedo: formState.handleRedo,
    canUndo: formState.canUndo,
    canRedo: formState.canRedo,

    // Templates
    templates,
    updateTemplate,

    // Text
    finalText,
    setFinalText,
    generatedText,

    // History
    history,

    // Patients
    patients,

    // Backup
    backupMeta,
    importInputRef,

    // Navigation
    activeSection,
    setActiveSection,

    // Feedback (read-only — mutations happen inside action handlers)
    copyFeedback: feedback.copyFeedback,
    patientFeedback: feedback.patientFeedback,
    statusMessage,
    globalTopFeedback,
    storageFeedback: feedback.storageFeedback,

    // Derived
    patientKey,
    patientItems,
    historyItems,
    recentHistory,
    currentPatientName: formState.currentPatientName,
    draftInProgress: formState.draftInProgress,
    homeContinueLabel,
    backupStamp,
    historyStamp,
    patientStamp,
    lastSavedAt,

    // Actions
    handleCopy,
    handleResetTemplates,
    handleResetApp,
    handleRefreshPreview,
    handleGlobalPrint,
    handleStartNewAttendance,
    handleSaveHistory,
    handleLoadHistory,
    handleDeleteHistory,
    handleOpenRecentAttendance,
    handleSavePatient,
    handleLoadPatient,
    handleDeletePatient,
    handleExportState,
    handleExportAttendance,
    handleExportAttendanceJSON,
    handleExportHistoryCSV,
    handleImportClick,
    handleImportState,
  };
}
