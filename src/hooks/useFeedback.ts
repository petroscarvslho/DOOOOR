import { useEffect, useState } from 'react';

export function useFeedback() {
  const [copyFeedback, setCopyFeedback] = useState<string>('');
  const [patientFeedback, setPatientFeedback] = useState<string>('');
  const [historyFeedback, setHistoryFeedback] = useState<string>('');
  const [backupFeedback, setBackupFeedback] = useState<string>('');
  const [templateFeedback, setTemplateFeedback] = useState<string>('');
  const [storageFeedback, setStorageFeedback] = useState<string>('');

  // Auto-dismiss feedback messages after timeout
  // Each feedback state gets its own useEffect to respect hook rules
  useEffect(() => {
    if (!copyFeedback) return;
    const t = setTimeout(() => setCopyFeedback(''), 2000);
    return () => clearTimeout(t);
  }, [copyFeedback]);

  useEffect(() => {
    if (!patientFeedback) return;
    const t = setTimeout(() => setPatientFeedback(''), 2200);
    return () => clearTimeout(t);
  }, [patientFeedback]);

  useEffect(() => {
    if (!historyFeedback) return;
    const t = setTimeout(() => setHistoryFeedback(''), 2200);
    return () => clearTimeout(t);
  }, [historyFeedback]);

  useEffect(() => {
    if (!backupFeedback) return;
    const t = setTimeout(() => setBackupFeedback(''), 2200);
    return () => clearTimeout(t);
  }, [backupFeedback]);

  useEffect(() => {
    if (!templateFeedback) return;
    const t = setTimeout(() => setTemplateFeedback(''), 2200);
    return () => clearTimeout(t);
  }, [templateFeedback]);
  // storageFeedback persists until storage write succeeds — no auto-dismiss

  return {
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
    storageFeedback,
    setStorageFeedback,
  };
}
