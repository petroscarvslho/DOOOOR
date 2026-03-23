import { useEffect, useRef, useState } from 'react';
import {
  type AttendanceForm,
  type PatientRecord,
  type SavedAttendance,
  type SectionKey,
  type StoredState,
  type Templates,
  defaultForm,
  defaultTemplates,
  hasDraftInProgress,
} from '../types';
import { buildAttendanceText } from '../utils/textBuilder';
import { buildStoredState, readStorage } from '../utils/storage';
import { formatDate, formatDateTime, normalizePatientKey } from '../utils/formatters';

export function useAppState() {
  const storedState = readStorage();
  const initialForm = { ...defaultForm, ...(storedState?.form ?? {}) };
  const initialTemplates = { ...defaultTemplates, ...(storedState?.templates ?? {}) };
  const initialGeneratedText = buildAttendanceText(initialForm, initialTemplates);

  const [form, setForm] = useState<AttendanceForm>(initialForm);
  const [templates, setTemplates] = useState<Templates>(initialTemplates);
  const [finalText, setFinalText] = useState<string>(storedState?.finalText ?? initialGeneratedText);
  const [history, setHistory] = useState<SavedAttendance[]>(storedState?.history ?? []);
  const [patients, setPatients] = useState<PatientRecord[]>(storedState?.patients ?? []);
  const [backupMeta, setBackupMeta] = useState<StoredState['backupMeta']>(storedState?.backupMeta);
  const [copyFeedback, setCopyFeedback] = useState<string>('');
  const [patientFeedback, setPatientFeedback] = useState<string>('');
  const [historyFeedback, setHistoryFeedback] = useState<string>('');
  const [backupFeedback, setBackupFeedback] = useState<string>('');
  const [templateFeedback, setTemplateFeedback] = useState<string>('');
  const [activeSection, setActiveSection] = useState<SectionKey>('atendimento');
  const importInputRef = useRef<HTMLInputElement>(null);

  const generatedText = buildAttendanceText(form, templates);
  const patientKey = normalizePatientKey(form.patientName);
  const patientItems = patientKey ? patients.filter((item) => item.patientKey === patientKey) : patients.slice(0, 6);
  const historyItems = patientKey ? history.filter((item) => item.patientKey === patientKey) : history.slice(0, 6);
  const recentHistory = history.slice(0, 4);
  const statusMessage = historyFeedback;
  const globalTopFeedback = backupFeedback || templateFeedback;
  const currentPatientName = form.patientName.trim();
  const draftInProgress = hasDraftInProgress(form);
  const homeDraftPillLabel = draftInProgress
    ? currentPatientName
      ? `Rascunho: ${currentPatientName.length > 18 ? `${currentPatientName.slice(0, 18)}...` : currentPatientName}`
      : 'Rascunho ativo'
    : 'Sem rascunho';
  const homeContinueLabel = currentPatientName
    ? `Continuar ${currentPatientName.length > 18 ? `${currentPatientName.slice(0, 18)}...` : currentPatientName}`
    : 'Continuar atendimento';
  const editableTemplatesCount = Object.keys(defaultTemplates).length;
  const editableTemplatesLabel =
    editableTemplatesCount === 1
      ? 'Editar texto (1)'
      : editableTemplatesCount
        ? `Editar textos (${editableTemplatesCount})`
        : 'Editar textos';
  const currentAppointmentDateLabel = form.appointmentDate ? formatDate(form.appointmentDate) : '';
  const backupStamp = backupMeta
    ? `Último backup ${backupMeta.type} em ${formatDateTime(backupMeta.at)}`
    : '';
  const historyStamp = historyItems[0]?.savedAt
    ? `Último salvamento: ${formatDateTime(historyItems[0].savedAt)}`
    : '';
  const patientStamp = patientItems[0]?.savedAt
    ? `Último paciente salvo: ${formatDateTime(patientItems[0].savedAt)}`
    : '';
  const isHomeSection = activeSection === 'inicio';

  useEffect(() => {
    window.localStorage.setItem(
      'dor.local.attendance.v1',
      JSON.stringify(buildStoredState(form, templates, finalText, history, patients, backupMeta)),
    );
  }, [form, templates, finalText, history, patients, backupMeta]);

  useEffect(() => {
    if (!copyFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setCopyFeedback(''), 2000);
    return () => window.clearTimeout(timeout);
  }, [copyFeedback]);

  useEffect(() => {
    if (!patientFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setPatientFeedback(''), 2200);
    return () => window.clearTimeout(timeout);
  }, [patientFeedback]);

  useEffect(() => {
    if (!historyFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setHistoryFeedback(''), 2200);
    return () => window.clearTimeout(timeout);
  }, [historyFeedback]);

  useEffect(() => {
    if (!backupFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setBackupFeedback(''), 2200);
    return () => window.clearTimeout(timeout);
  }, [backupFeedback]);

  useEffect(() => {
    if (!templateFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setTemplateFeedback(''), 2200);
    return () => window.clearTimeout(timeout);
  }, [templateFeedback]);

  function updateForm<K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateTemplate<K extends keyof Templates>(field: K, value: Templates[K]) {
    setTemplates((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(finalText);
      setCopyFeedback('Texto copiado');
    } catch {
      setCopyFeedback('Não foi possível copiar');
    }
  }

  function handleResetTemplates() {
    if (activeSection !== 'editar') {
      setActiveSection('editar');
      return;
    }

    const confirmed = window.confirm('Restaurar os modelos padrão e descartar os textos editados atuais?');
    if (!confirmed) {
      return;
    }

    setTemplates(defaultTemplates);
    setTemplateFeedback('Modelos restaurados');
  }

  function handleRefreshPreview() {
    setFinalText(generatedText);
  }

  function handleStartNewAttendance(openAttendanceSection = false) {
    // Só pede confirmação se já tem dados preenchidos
    if (draftInProgress) {
      const confirmed = window.confirm('Iniciar novo atendimento e limpar os dados clínicos atuais?');
      if (!confirmed) {
        return;
      }
    }

    const nextForm: AttendanceForm = {
      ...defaultForm,
      appointmentDate: new Date().toISOString().slice(0, 10),
      visitTime: new Date().toTimeString().slice(0, 5),
    };

    setForm(nextForm);
    setFinalText(buildAttendanceText(nextForm, templates));
    setCopyFeedback('');
    setBackupFeedback('');
    setHistoryFeedback('Novo atendimento iniciado');

    if (openAttendanceSection) {
      setActiveSection('atendimento');
    }
  }

  function handleSaveHistory() {
    const patientName = form.patientName.trim();
    if (!patientName) {
      setHistoryFeedback('Informe o nome do paciente para salvar');
      return;
    }

    const savedText = finalText.trim() || generatedText;
    const entry: SavedAttendance = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
      patientKey: normalizePatientKey(patientName),
      patientName,
      appointmentDate: form.appointmentDate,
      chiefComplaint: form.chiefComplaint.trim(),
      savedAt: new Date().toISOString(),
      finalText: savedText,
      form: {
        ...form,
        patientName,
      },
    };

    setHistory((current) => [entry, ...current]);
    setFinalText(savedText);
    setHistoryFeedback('Atendimento salvo no histórico local');
  }

  function handleSavePatient() {
    const name = form.patientName.trim();
    if (!name) {
      setPatientFeedback('Informe o nome para salvar o paciente');
      return;
    }

    const key = normalizePatientKey(name);
    const existingPatient = patients.find((item) => item.patientKey === key);
    if (existingPatient) {
      const confirmed = window.confirm(`Já existe um paciente salvo com o nome "${name}". Sobrescrever este cadastro local?`);
      if (!confirmed) {
        setPatientFeedback('Sobrescrita do paciente cancelada');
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

    setPatients((current) => {
      const existing = current.find((item) => item.patientKey === key);
      const nextEntry = existing ? { ...entry, id: existing.id } : entry;
      return [nextEntry, ...current.filter((item) => item.patientKey !== key)];
    });

    setPatientFeedback('Paciente salvo no cadastro local');
  }

  function handleLoadPatient(entry: PatientRecord) {
    setForm((current) => ({
      ...current,
      patientName: entry.name,
      patientBirthDate: entry.birthDate,
      patientContact: entry.contact,
    }));
    setActiveSection('atendimento');
    setPatientFeedback('Paciente carregado no atendimento');
  }

  function handleDeletePatient(entry: PatientRecord) {
    const confirmed = window.confirm(`Remover o paciente "${entry.name}" do cadastro local?`);
    if (!confirmed) {
      return;
    }

    setPatients((current) => current.filter((item) => item.id !== entry.id));
    setPatientFeedback('Paciente removido do cadastro local');
  }

  function handleLoadHistory(entry: SavedAttendance) {
    setForm({ ...defaultForm, ...entry.form });
    setFinalText(entry.finalText);
    setActiveSection('atendimento');
    setHistoryFeedback('Atendimento carregado do histórico');
  }

  function handleDeleteHistory(entry: SavedAttendance) {
    const confirmed = window.confirm(`Remover o atendimento salvo de "${entry.patientName}"?`);
    if (!confirmed) {
      return;
    }

    setHistory((current) => current.filter((item) => item.id !== entry.id));
    setHistoryFeedback('Atendimento removido do histórico');
  }

  function handleExportState() {
    if (activeSection !== 'atendimento') {
      setActiveSection('atendimento');
      return;
    }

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

    window.URL.revokeObjectURL(url);
    setBackupMeta({
      type: 'exportado',
      at: exportedAt,
    });
    setBackupFeedback('Backup JSON exportado');
  }

  function handleImportClick() {
    if (activeSection !== 'atendimento') {
      setActiveSection('atendimento');
      return;
    }

    importInputRef.current?.click();
  }

  function handleGlobalPrint() {
    if (activeSection !== 'atendimento') {
      setActiveSection('atendimento');
      return;
    }

    // Atualiza texto final antes de imprimir
    setFinalText(generatedText);
    setTimeout(() => window.print(), 100);
  }

  async function handleImportState(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      const parsed = JSON.parse(content) as StoredState | null;

      if (!parsed || typeof parsed !== 'object') {
        throw new Error('invalid-file');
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
        setBackupFeedback('Importação cancelada');
        return;
      }

      setForm(nextForm);
      setTemplates(nextTemplates);
      setHistory(nextHistory);
      setPatients(nextPatients);
      setBackupMeta({
        type: 'importado',
        at: importedAt,
      });
      setFinalText(nextFinalText);
      setActiveSection('atendimento');
      setBackupFeedback('Backup JSON importado');
    } catch {
      setBackupFeedback('Não foi possível importar este arquivo');
    } finally {
      event.target.value = '';
    }
  }

  function handleOpenRecentAttendance(entry: SavedAttendance) {
    handleLoadHistory(entry);
    setActiveSection('atendimento');
  }

  return {
    form,
    setForm,
    updateForm,
    templates,
    setTemplates,
    updateTemplate,
    finalText,
    setFinalText,
    history,
    setHistory,
    patients,
    setPatients,
    backupMeta,
    setBackupMeta,
    activeSection,
    setActiveSection,
    copyFeedback,
    setCopyFeedback,
    patientFeedback,
    setPatientFeedback,
    historyFeedback,
    setHistoryFeedback,
    backupFeedback,
    setBackupFeedback,
    templateFeedback,
    setTemplateFeedback,
    importInputRef,
    generatedText,
    patientKey,
    patientItems,
    historyItems,
    recentHistory,
    statusMessage,
    globalTopFeedback,
    currentPatientName,
    draftInProgress,
    homeDraftPillLabel,
    homeContinueLabel,
    editableTemplatesLabel,
    currentAppointmentDateLabel,
    backupStamp,
    historyStamp,
    patientStamp,
    isHomeSection,
    handleCopy,
    handleResetTemplates,
    handleRefreshPreview,
    handleStartNewAttendance,
    handleSaveHistory,
    handleSavePatient,
    handleLoadPatient,
    handleDeletePatient,
    handleLoadHistory,
    handleDeleteHistory,
    handleExportState,
    handleImportClick,
    handleGlobalPrint,
    handleImportState,
    handleOpenRecentAttendance,
  };
}
