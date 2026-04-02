import { useMemo, useState } from 'react';
import type { AttendanceForm } from '../types';
import { defaultForm } from '../types';

export function useFormState(initialForm: AttendanceForm) {
  const [form, setForm] = useState<AttendanceForm>(initialForm);
  const [undoStack, setUndoStack] = useState<AttendanceForm[]>([]);
  const [redoStack, setRedoStack] = useState<AttendanceForm[]>([]);

  function updateForm<K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) {
    setForm((current) => {
      // Only deep-clone instrumentScores when it has data (avoid unnecessary serialization)
      const hasScores = current.instrumentScores && Object.keys(current.instrumentScores).length > 0;
      const snapshot: AttendanceForm = {
        ...current,
        ...(hasScores
          ? { instrumentScores: JSON.parse(JSON.stringify(current.instrumentScores)) }
          : {}),
      };
      // Push snapshot to undo stack before updating
      setUndoStack((prevStack) => {
        const newStack = [snapshot, ...prevStack];
        // Keep only last 30 entries
        return newStack.slice(0, 30);
      });
      // Clear redo stack on new change
      setRedoStack([]);
      return {
        ...current,
        [field]: value,
      };
    });
  }

  function handleUndo() {
    if (undoStack.length === 0) return;
    const [previous, ...newUndoStack] = undoStack;
    setRedoStack([form, ...redoStack]);
    setForm(previous);
    setUndoStack(newUndoStack);
  }

  function handleRedo() {
    if (redoStack.length === 0) return;
    const [next, ...newRedoStack] = redoStack;
    setUndoStack([form, ...undoStack]);
    setForm(next);
    setRedoStack(newRedoStack);
  }

  const canUndo = undoStack.length > 0;
  const canRedo = redoStack.length > 0;

  const currentPatientName = useMemo(() => form.patientName.trim(), [form.patientName]);

  const draftInProgress = useMemo(() => {
    const autoFilledFields = new Set<keyof AttendanceForm>(['appointmentDate', 'visitTime', 'examMode']);

    for (const key of Object.keys(defaultForm) as (keyof AttendanceForm)[]) {
      if (autoFilledFields.has(key)) continue;
      const value = form[key];
      const defaultValue = defaultForm[key];
      if (typeof value === 'string') {
        if (value.trim() !== (defaultValue as string)) return true;
      } else if (typeof value === 'object' && value !== null) {
        if (Object.keys(value).length > 0) return true;
      } else if (value !== defaultValue) {
        return true;
      }
    }
    return false;
  }, [form]);

  return {
    form,
    setForm,
    updateForm,
    undoStack,
    setUndoStack,
    redoStack,
    setRedoStack,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
    currentPatientName,
    draftInProgress,
  };
}
