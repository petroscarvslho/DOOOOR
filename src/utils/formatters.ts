export function normalizeSentence(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }

  const lastChar = trimmed[trimmed.length - 1];
  return lastChar === '.' || lastChar === ':' ? trimmed : `${trimmed}.`;
}

export function normalizeScaleValue(value: string) {
  if (!value.trim()) {
    return '';
  }

  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    return '';
  }

  return `${Math.min(10, Math.max(0, parsed))}`;
}

export function formatDate(value: string) {
  if (!value) {
    return 'Data não informada';
  }

  const [year, month, day] = value.split('-');
  if (!year || !month || !day) {
    return '—';
  }

  return `${day}/${month}/${year}`;
}

export function formatDateTime(value: string) {
  if (!value) {
    return 'Agora';
  }

  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    // Fallback: try to extract a readable date from common formats (e.g. ISO)
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[3]}/${match[2]}/${match[1]}`;
    return value;
  }
}

export function normalizePatientKey(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}
