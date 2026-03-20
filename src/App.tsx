import { useEffect, useState } from 'react';

type ExamMode = 'normal' | 'alterado';

type AttendanceForm = {
  patientName: string;
  appointmentDate: string;
  chiefComplaint: string;
  currentHistory: string;
  examMode: ExamMode;
  examDetails: string;
  conduct: string;
  notes: string;
};

type Templates = {
  normalExam: string;
  alteredExam: string;
  defaultConduct: string;
  stamp: string;
};

const STORAGE_KEY = 'dor.local.attendance.v1';

const defaultForm: AttendanceForm = {
  patientName: '',
  appointmentDate: new Date().toISOString().slice(0, 10),
  chiefComplaint: '',
  currentHistory: '',
  examMode: 'normal',
  examDetails: '',
  conduct: '',
  notes: '',
};

const defaultTemplates: Templates = {
  normalExam:
    'Paciente em bom estado geral, lúcido, orientado, afebril, sem sinais de alarme ao exame físico direcionado.',
  alteredExam:
    'Paciente com alterações ao exame físico direcionado compatíveis com a queixa atual, exigindo correlação clínica.',
  defaultConduct:
    'Orientações gerais, ajuste terapêutico conforme avaliação clínica e reavaliação conforme evolução.',
  stamp:
    '__________________________________\nDr(a). Nome do Profissional\nCRM/UF 00000\nEspecialidade',
};

function readStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as {
      form?: Partial<AttendanceForm>;
      templates?: Partial<Templates>;
      finalText?: string;
    };
  } catch {
    return null;
  }
}

function normalizeSentence(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }

  const lastChar = trimmed.at(-1);
  return lastChar === '.' || lastChar === ':' ? trimmed : `${trimmed}.`;
}

function formatDate(value: string) {
  if (!value) {
    return 'Data não informada';
  }

  const [year, month, day] = value.split('-');
  if (!year || !month || !day) {
    return value;
  }

  return `${day}/${month}/${year}`;
}

function buildAttendanceText(form: AttendanceForm, templates: Templates) {
  const examBase = form.examMode === 'normal' ? templates.normalExam : templates.alteredExam;
  const conductText = form.conduct.trim() || templates.defaultConduct;

  const sections = [
    'ATENDIMENTO CLINICO',
    '',
    `Paciente: ${form.patientName.trim() || 'Não informado'}`,
    `Data: ${formatDate(form.appointmentDate)}`,
    '',
    `Queixa principal: ${normalizeSentence(form.chiefComplaint) || 'Não informada.'}`,
    `História clínica: ${normalizeSentence(form.currentHistory) || 'Sem descrição complementar.'}`,
    `Exame físico: ${normalizeSentence(`${examBase} ${form.examDetails}`) || 'Sem descrição.'}`,
    `Conduta: ${normalizeSentence(conductText) || 'Sem conduta registrada.'}`,
  ];

  if (form.notes.trim()) {
    sections.push(`Observações: ${normalizeSentence(form.notes)}`);
  }

  sections.push('', templates.stamp.trim());

  return sections.join('\n');
}

function App() {
  const storedState = readStorage();
  const initialForm = { ...defaultForm, ...(storedState?.form ?? {}) };
  const initialTemplates = { ...defaultTemplates, ...(storedState?.templates ?? {}) };
  const initialGeneratedText = buildAttendanceText(initialForm, initialTemplates);

  const [form, setForm] = useState<AttendanceForm>(initialForm);
  const [templates, setTemplates] = useState<Templates>(initialTemplates);
  const [finalText, setFinalText] = useState<string>(storedState?.finalText ?? initialGeneratedText);
  const [copyFeedback, setCopyFeedback] = useState<string>('');

  const generatedText = buildAttendanceText(form, templates);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        form,
        templates,
        finalText,
      }),
    );
  }, [form, templates, finalText]);

  useEffect(() => {
    if (!copyFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setCopyFeedback(''), 2000);
    return () => window.clearTimeout(timeout);
  }, [copyFeedback]);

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
    setTemplates(defaultTemplates);
  }

  function handleRefreshPreview() {
    setFinalText(generatedText);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <span className="brand-kicker">Uso próprio</span>
          <strong>DOR</strong>
          <span className="brand-divider">/</span>
          <span className="brand-context">Atendimento local</span>
        </div>
        <div className="topbar-actions">
          <button className="secondary-button" type="button" onClick={handleResetTemplates}>
            Restaurar modelos
          </button>
          <button className="primary-button" type="button" onClick={() => window.print()}>
            Imprimir
          </button>
        </div>
      </header>

      <main className="page">
        <section className="hero">
          <div>
            <p className="eyebrow">Primeiro ciclo</p>
            <h1>Novo atendimento</h1>
            <div className="hero-underline" />
          </div>
          <p className="hero-copy">
            Fluxo único para preencher dados básicos, ajustar modelos do seu jeito e gerar um texto
            pronto para impressão.
          </p>
        </section>

        <section className="workspace-grid">
          <div className="workspace-column">
            <article className="card">
              <div className="card-header">
                <div>
                  <p className="card-kicker">Atendimento</p>
                  <h2>Dados básicos</h2>
                </div>
                <span className="pill">{form.examMode === 'normal' ? 'Exame normal' : 'Exame alterado'}</span>
              </div>

              <div className="form-grid">
                <label className="field field-span-2">
                  <span>Paciente</span>
                  <input
                    type="text"
                    placeholder="Nome do paciente"
                    value={form.patientName}
                    onChange={(event) => updateForm('patientName', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Data</span>
                  <input
                    type="date"
                    value={form.appointmentDate}
                    onChange={(event) => updateForm('appointmentDate', event.target.value)}
                  />
                </label>

                <fieldset className="field segmented-field">
                  <legend>Exame físico</legend>
                  <div className="segmented-control">
                    <button
                      className={form.examMode === 'normal' ? 'segment active' : 'segment'}
                      type="button"
                      onClick={() => updateForm('examMode', 'normal')}
                    >
                      Normal
                    </button>
                    <button
                      className={form.examMode === 'alterado' ? 'segment active' : 'segment'}
                      type="button"
                      onClick={() => updateForm('examMode', 'alterado')}
                    >
                      Alterado
                    </button>
                  </div>
                </fieldset>

                <label className="field field-span-2">
                  <span>Queixa principal</span>
                  <input
                    type="text"
                    placeholder="Ex: lombalgia com irradiação para membro inferior"
                    value={form.chiefComplaint}
                    onChange={(event) => updateForm('chiefComplaint', event.target.value)}
                  />
                </label>

                <label className="field field-span-2">
                  <span>História clínica</span>
                  <textarea
                    rows={4}
                    placeholder="Resumo objetivo do quadro atual"
                    value={form.currentHistory}
                    onChange={(event) => updateForm('currentHistory', event.target.value)}
                  />
                </label>

                <label className="field field-span-2">
                  <span>Detalhes adicionais do exame</span>
                  <textarea
                    rows={3}
                    placeholder="Achados específicos que devem complementar o modelo"
                    value={form.examDetails}
                    onChange={(event) => updateForm('examDetails', event.target.value)}
                  />
                </label>

                <label className="field field-span-2">
                  <span>Conduta desta consulta</span>
                  <textarea
                    rows={3}
                    placeholder="Se deixar vazio, o app usa a conduta padrão dos modelos"
                    value={form.conduct}
                    onChange={(event) => updateForm('conduct', event.target.value)}
                  />
                </label>

                <label className="field field-span-2">
                  <span>Observações</span>
                  <textarea
                    rows={3}
                    placeholder="Orientações adicionais, retorno, observações livres"
                    value={form.notes}
                    onChange={(event) => updateForm('notes', event.target.value)}
                  />
                </label>
              </div>
            </article>

            <article className="card">
              <div className="card-header">
                <div>
                  <p className="card-kicker">Modelos</p>
                  <h2>Textos editáveis</h2>
                </div>
                <span className="pill subtle">Salvos localmente</span>
              </div>

              <div className="stacked-fields">
                <label className="field">
                  <span>Exame físico normal</span>
                  <textarea
                    rows={4}
                    value={templates.normalExam}
                    onChange={(event) => updateTemplate('normalExam', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Exame físico alterado</span>
                  <textarea
                    rows={4}
                    value={templates.alteredExam}
                    onChange={(event) => updateTemplate('alteredExam', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Conduta padrão</span>
                  <textarea
                    rows={4}
                    value={templates.defaultConduct}
                    onChange={(event) => updateTemplate('defaultConduct', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Carimbo</span>
                  <textarea
                    rows={5}
                    value={templates.stamp}
                    onChange={(event) => updateTemplate('stamp', event.target.value)}
                  />
                </label>
              </div>
            </article>
          </div>

          <aside className="workspace-column">
            <article className="card preview-card">
              <div className="card-header">
                <div>
                  <p className="card-kicker">Prévia</p>
                  <h2>Texto final</h2>
                </div>
                <span className="pill subtle">Pronto para impressão</span>
              </div>

              <div className="preview-actions">
                <button className="secondary-button" type="button" onClick={handleRefreshPreview}>
                  Atualizar texto
                </button>
                <button className="secondary-button" type="button" onClick={handleCopy}>
                  {copyFeedback || 'Copiar'}
                </button>
              </div>

              <label className="field">
                <span>Texto editável</span>
                <textarea
                  className="final-textarea"
                  rows={18}
                  value={finalText}
                  onChange={(event) => setFinalText(event.target.value)}
                />
              </label>

              <div className="print-preview">
                <p className="preview-label">Visualização</p>
                <pre>{finalText}</pre>
              </div>
            </article>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default App;
