import { useMemo, useState } from 'react';
import type { AttendanceForm, PatientRecord } from '../types';
import { formatDateTime, normalizePatientKey } from '../utils/formatters';

interface UsePatientParams {
  initialPatients: PatientRecord[];
  patientName: string;
  form: AttendanceForm;
}

export function usePatients({ initialPatients, patientName, form }: UsePatientParams) {
  const [patients, setPatients] = useState<PatientRecord[]>(initialPatients);

  const patientKey = useMemo(() => normalizePatientKey(patientName), [patientName]);

  const patientItems = useMemo(
    () => (patientKey ? patients.filter((item) => item.patientKey === patientKey) : patients.slice(0, 6)),
    [patientKey, patients],
  );

  const patientStamp = useMemo(
    () =>
      patientItems[0]?.savedAt ? `Último paciente salvo: ${formatDateTime(patientItems[0].savedAt)}` : '',
    [patientItems],
  );

  function handleSavePatient(onFeedback: (message: string) => void) {
    const name = patientName.trim();
    if (!name) {
      onFeedback('Informe o nome para salvar o paciente');
      return;
    }

    const key = normalizePatientKey(name);
    const existingPatient = patients.find((item) => item.patientKey === key);
    if (existingPatient) {
      const confirmed = window.confirm(
        `Já existe um paciente salvo com o nome "${name}". Sobrescrever este cadastro local?`
      );
      if (!confirmed) {
        onFeedback('Sobrescrita do paciente cancelada');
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

    onFeedback('Paciente salvo no cadastro local');
  }

  function handleLoadPatient(
    entry: PatientRecord,
    onSetForm: (updater: (current: AttendanceForm) => AttendanceForm) => void,
    onSetActiveSection: (section: any) => void,
    onFeedback: (message: string) => void,
  ) {
    onSetForm((current) => ({
      ...current,
      patientName: entry.name,
      patientBirthDate: entry.birthDate,
      patientContact: entry.contact,
    }));
    onSetActiveSection('atendimento');
    onFeedback('Paciente carregado no atendimento');
  }

  function handleDeletePatient(entry: PatientRecord, onFeedback: (message: string) => void) {
    const confirmed = window.confirm(`Remover o paciente "${entry.name}" do cadastro local?`);
    if (!confirmed) {
      return;
    }

    setPatients((current) => current.filter((item) => item.id !== entry.id));
    onFeedback('Paciente removido do cadastro local');
  }

  return {
    patients,
    setPatients,
    patientItems,
    patientStamp,
    handleSavePatient,
    handleLoadPatient,
    handleDeletePatient,
  };
}
