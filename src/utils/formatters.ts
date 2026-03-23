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
    return value;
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
    return value;
  }
}

export function normalizePatientKey(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}
