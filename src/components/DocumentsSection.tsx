import { memo, useState, useCallback, useMemo } from 'react';
import type { AttendanceForm } from '../types';
import type { DocumentTemplate } from '../data/documentTemplates';
import {
  documentTemplatesData,
  specialistTypes,
  riskLevelLabels,
} from '../data/documentTemplates';
import type { DocumentExtraFields, SavedDocument } from '../utils/documentBuilder';
import {
  defaultExtraFields,
  buildDocumentText,
  loadProfessionalInfo,
  saveProfessionalInfo,
  loadDocumentHistory,
  saveDocumentToHistory,
  deleteDocumentFromHistory,
} from '../utils/documentBuilder';
import { CID10Autocomplete } from './CID10Autocomplete';

interface Props {
  form: AttendanceForm;
}

type Step = 'select' | 'configure' | 'preview';

interface LocalState extends DocumentExtraFields {
  afastamentoDias: string;
  afastamentoDiasExtenso: string;
  afastamentoInicio: string;
  horaSaida: string;
  finalidadeRelatorio: string;
  destinatarioRelatorio: string;
  autorizacaoCompartilhamento: string;
  cidAutorizado: boolean;
  diagnosisCID: string;
  functionalLimitations: string;
  reavaliacao: string;
  conservativeTreatmentFailure: string;
  procedureObjective: string;
  procedureJustification: string;
  postProcedurePlan: string;
  specialistType: string;
  specialistName: string;
  referralReason: string;
  referralObjective: string;
  referralNotes: string;
  patientCPF: string;
  patientDocument: string;
  professionalCRM: string;
  professionalRQE: string;
  professionalContact: string;
  professionalAddress: string;
  professionalSpecialty: string;
  localData: string;
  requestedExams: string;
  examJustification: string;
}

function DocumentsSectionComponent({ form }: Props) {
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [step, setStep] = useState<Step>('select');
  const [extras, setExtras] = useState<LocalState>(() => {
    const professional = loadProfessionalInfo();
    return {
      ...defaultExtraFields,
      ...professional,
    } as LocalState;
  });
  const [generatedText, setGeneratedText] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('');
  const [showChecklist, setShowChecklist] = useState(true);
  const [documentHistory, setDocumentHistory] = useState<SavedDocument[]>(() => loadDocumentHistory());
  const [showHistory, setShowHistory] = useState(false);

  // Derived counts
  const countFilledFields = useMemo(() => {
    if (!selectedTemplate) return 0;
    const fieldsToCheck = [
      'patientName',
      'patientCPF',
      'patientBirthDate',
      'appointmentDate',
      'professionalName',
      'chiefComplaint',
      'mainHypothesis',
      'conduct',
      'diagnosis',
      'examDetails',
      'painScore',
      'evolutionSummary',
      'nextSteps',
      'dischargeGuidance',
      'visitTime',
    ];
    let count = 0;
    for (const field of fieldsToCheck) {
      const val = form[field as keyof AttendanceForm];
      if (val && String(val).trim().length > 0) count++;
    }
    return count;
  }, [form, selectedTemplate]);

  // Handle template selection
  const handleSelectTemplate = useCallback((template: DocumentTemplate) => {
    setSelectedTemplate(template);
    // Skip configure step for resumo-atendimento
    if (template.id === 'resumo-atendimento') {
      const text = buildDocumentText(template.modelo, form, extras);
      setGeneratedText(text);
      setStep('preview');
    } else {
      setStep('configure');
    }
  }, [form, extras]);

  // Handle extra field change
  const handleExtraChange = useCallback(
    (field: keyof LocalState, value: string | boolean) => {
      setExtras((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // Save professional info on blur
  const handleProfessionalBlur = useCallback(() => {
    saveProfessionalInfo({
      professionalCRM: extras.professionalCRM,
      professionalRQE: extras.professionalRQE,
      professionalContact: extras.professionalContact,
      professionalAddress: extras.professionalAddress,
    });
  }, [extras.professionalCRM, extras.professionalRQE, extras.professionalContact, extras.professionalAddress]);

  // Validate required fields
  const validateRequiredFields = useCallback((): string[] => {
    if (!selectedTemplate) return [];
    const missing: string[] = [];

    for (const field of selectedTemplate.camposObrigatorios) {
      let value: string = '';

      // Check in form
      if (field in form) {
        const formValue = form[field as keyof AttendanceForm];
        value = formValue ? String(formValue).trim() : '';
      }
      // Check in extras
      else if (field in extras) {
        const extraValue = extras[field as keyof LocalState];
        value = extraValue ? String(extraValue).trim() : '';
      }

      if (!value) {
        missing.push(field);
      }
    }

    return missing;
  }, [selectedTemplate, form, extras]);

  // Generate document with validation
  const handleGenerateDocument = useCallback(() => {
    if (!selectedTemplate) return;

    const missingFields = validateRequiredFields();
    if (missingFields.length > 0) {
      // Show feedback about missing fields
      const fieldNames = missingFields.map(f => {
        if (f === 'patientName') return 'Nome do paciente';
        if (f === 'conduct') return 'Conduta/Prescrição';
        if (f === 'visitTime') return 'Horário da visita';
        if (f === 'specialistType') return 'Tipo de especialista';
        if (f === 'diagnosis') return 'Diagnóstico';
        if (f === 'functionalLimitations') return 'Limitações funcionais';
        if (f === 'afastamentoDias') return 'Dias de afastamento';
        if (f === 'finalidadeRelatorio') return 'Finalidade do relatório';
        if (f === 'requestedExams') return 'Exames solicitados';
        return f;
      }).join(', ');

      // Trigger feedback (you would use your feedback system)
      alert(`Campos obrigatórios não preenchidos:\n${fieldNames}`);
      return;
    }

    const text = buildDocumentText(selectedTemplate.modelo, form, extras);
    setGeneratedText(text);
    setStep('preview');
    setShowChecklist(true);

    // Save to document history
    saveDocumentToHistory({
      templateId: selectedTemplate.id,
      templateTitle: selectedTemplate.titulo,
      patientName: form.patientName || 'Paciente não identificado',
      generatedAt: new Date().toISOString(),
      textPreview: text.slice(0, 150),
    });
    setDocumentHistory(loadDocumentHistory());
  }, [selectedTemplate, form, extras, validateRequiredFields]);

  // Copy to clipboard
  const handleCopyText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(generatedText);
      setCopyFeedback('Copiado!');
      setTimeout(() => setCopyFeedback(''), 2000);
    } catch (err) {
      console.error('[DOR] Copy failed:', err);
      setCopyFeedback('Erro ao copiar');
      setTimeout(() => setCopyFeedback(''), 2000);
    }
  }, [generatedText]);

  // Print to PDF
  const handlePrint = useCallback(() => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      console.error('[DOR] Falha ao abrir janela de impressão');
      return;
    }

    const title = selectedTemplate?.titulo || 'Documento Médico';
    const professionalLine = [
      form.professionalName,
      extras.professionalCRM ? `CRM ${extras.professionalCRM}` : '',
      extras.professionalSpecialty || '',
    ].filter(Boolean).join(' — ');

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    @page {
      size: A4;
      margin: 25mm 20mm 25mm 20mm;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      width: 100%;
      height: 100%;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 12pt;
      line-height: 1.6;
      color: #000;
      background: #fff;
    }
    .doc-header {
      text-align: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #000;
    }
    .doc-header h1 {
      font-size: 14pt;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 0.5rem;
    }
    .doc-header .professional {
      font-size: 10pt;
      color: #333;
    }
    .doc-body {
      white-space: pre-wrap;
      word-wrap: break-word;
      font-size: 12pt;
      line-height: 1.8;
      margin-bottom: 2rem;
    }
    .doc-footer {
      margin-top: 3rem;
      text-align: center;
      font-size: 10pt;
      color: #333;
      page-break-inside: avoid;
    }
    .doc-footer .signature-line {
      width: 60%;
      margin: 2rem auto 0.5rem;
      border-top: 1px solid #000;
    }
    .doc-footer-name {
      margin-top: 0.5rem;
      font-weight: normal;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
        background: white;
      }
    }
    @media screen {
      body {
        max-width: 210mm;
        margin: 1rem auto;
        padding: 25mm 20mm;
        box-shadow: 0 0 10px rgba(0,0,0,0.1);
      }
    }
  </style>
</head>
<body>
  <div class="doc-header">
    <h1>${title}</h1>
    ${professionalLine ? `<div class="professional">${professionalLine}</div>` : ''}
  </div>
  <div class="doc-body">${generatedText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
  <div class="doc-footer">
    <div class="signature-line"></div>
    <div class="doc-footer-name">${form.professionalName || '___________________________'}</div>
    ${extras.professionalCRM ? `<div>CRM ${extras.professionalCRM}</div>` : ''}
  </div>
</body>
</html>`;

    printWindow.document.write(html);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.print();
    }, 250);
  }, [generatedText, selectedTemplate, form.professionalName, extras.professionalCRM, extras.professionalSpecialty]);


  // Back to edit
  const handleBackToEdit = useCallback(() => {
    setStep('configure');
  }, []);

  // New document
  const handleNewDocument = useCallback(() => {
    setSelectedTemplate(null);
    setStep('select');
    setGeneratedText('');
    setShowChecklist(true);
  }, []);

  // Render select step
  if (step === 'select') {
    return (
      <div className="documents-section">
        <div className="clinical-module">
          <div className="module-header">
            <h2>Gerador de Documentos Clínicos</h2>
            <p className="module-header-subtitle">
              11 templates para atestados, relatórios, encaminhamentos, resumos, TCLEs e prescrições
            </p>
          </div>

          <div className="documents-grid">
            {documentTemplatesData.map((template) => (
              <button
                key={template.id}
                className={`document-card document-category-${template.categoria}`}
                type="button"
                onClick={() => handleSelectTemplate(template)}
              >
                <div className="document-card-header">
                  <h3 className="document-card-title">{template.titulo}</h3>
                  <span
                    className={`document-badge-${template.risco}`}
                    aria-label={riskLevelLabels[template.risco]}
                  >
                    {riskLevelLabels[template.risco]}
                  </span>
                </div>
                <div className="document-card-body">
                  <p className="document-card-description">{template.descricao}</p>
                  <div className="document-card-meta">
                    <span className="document-meta-item">📋 {template.destinatario}</span>
                    <span className="document-meta-item">⏱ {template.tempoEstimado}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Document History */}
          <div className="documents-history-section">
            <button
              type="button"
              className="documents-history-toggle"
              onClick={() => setShowHistory(!showHistory)}
            >
              <span>📋 Documentos gerados ({documentHistory.length})</span>
              <span className={`stage-collapse-indicator ${showHistory ? '' : 'collapsed'}`}>▼</span>
            </button>
            {showHistory && documentHistory.length === 0 && (
              <div className="documents-history-empty">
                Nenhum documento gerado ainda. Os documentos aparecerão aqui após a geração.
              </div>
            )}
            {showHistory && documentHistory.length > 0 && (
              <div className="documents-history-list">
                {documentHistory.map(doc => (
                  <div key={doc.id} className="documents-history-item">
                    <div className="documents-history-item-header">
                      <strong>{doc.templateTitle}</strong>
                      <span className="documents-history-date">
                        {new Date(doc.generatedAt).toLocaleDateString('pt-BR')} {new Date(doc.generatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="documents-history-patient">{doc.patientName}</div>
                    <div className="documents-history-preview">{doc.textPreview}...</div>
                    <button
                      type="button"
                      className="btn-ghost btn-sm documents-history-delete"
                      onClick={() => {
                        if (window.confirm('Remover este documento do histórico?')) {
                          deleteDocumentFromHistory(doc.id);
                          setDocumentHistory(loadDocumentHistory());
                        }
                      }}
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="module-footer-disclaimer">
            Todos os documentos seguem a Resolução CFM nº 2.381/2024 sobre Telemedicina e diretrizes de responsabilidade
            médico-legal.
          </div>
        </div>
      </div>
    );
  }

  // Render configure step
  if (step === 'configure' && selectedTemplate) {
    const fields = selectedTemplate.id as string;
    const includeAfastamento = ['atestado-afastamento', 'relatorio-inss'].includes(fields);
    const includeHoraSaida = fields === 'declaracao-comparecimento';
    const includeRelatorioFields = ['relatorio-circunstanciado', 'relatorio-inss', 'relatorio-limitacao-funcional'].includes(
      fields
    );
    const includeProceduraFields = fields === 'relatorio-procedimento';
    const includeEncaminhamentoFields = fields === 'encaminhamento';
    const includeReceituarioFields = fields === 'receituario';
    const includeSolicitacaoExamesFields = fields === 'solicitacao-exames';
    const includeTcleFields = fields === 'tcle-procedimento';

    return (
      <div className="documents-section">
        <div className="clinical-module">
          <div className="module-header">
            <button
              type="button"
              className="document-back-btn"
              onClick={() => {
                setSelectedTemplate(null);
                setStep('select');
              }}
              aria-label="Voltar para seleção de documentos"
            >
              ‹ Voltar
            </button>
            <h2>{selectedTemplate.titulo}</h2>
          </div>

          <div className="document-configure">
            {/* Professional fields - persisted */}
            <div className="document-field-group">
              <div className="document-field-group-title">Dados Profissionais</div>
              <div className="document-field-row">
                <label className="document-label">
                  CRM/UF
                  <input
                    type="text"
                    value={extras.professionalCRM}
                    onChange={(e) => handleExtraChange('professionalCRM', e.target.value)}
                    onBlur={handleProfessionalBlur}
                    placeholder="Ex: 12345/SP"
                    className="document-input"
                  />
                </label>
              </div>

              <div className="document-field-row">
                <label className="document-label">
                  RQE (se aplicável)
                  <input
                    type="text"
                    value={extras.professionalRQE}
                    onChange={(e) => handleExtraChange('professionalRQE', e.target.value)}
                    onBlur={handleProfessionalBlur}
                    placeholder="Ex: 123456"
                    className="document-input"
                  />
                </label>
              </div>

              <div className="document-field-row">
                <label className="document-label">
                  Contato
                  <input
                    type="text"
                    value={extras.professionalContact}
                    onChange={(e) => handleExtraChange('professionalContact', e.target.value)}
                    onBlur={handleProfessionalBlur}
                    placeholder="Ex: (11) 98765-4321"
                    className="document-input"
                  />
                </label>
              </div>

              <div className="document-field-row">
                <label className="document-label">
                  Endereço
                  <input
                    type="text"
                    value={extras.professionalAddress}
                    onChange={(e) => handleExtraChange('professionalAddress', e.target.value)}
                    onBlur={handleProfessionalBlur}
                    placeholder="Ex: Rua X, 100, São Paulo, SP"
                    className="document-input"
                  />
                </label>
              </div>
            </div>

            {/* Patient extra fields */}
            <div className="document-field-group">
              <div className="document-field-group-title">Dados do Paciente</div>

              <div className="document-field-row">
                <label className="document-label">
                  CPF
                  <input
                    type="text"
                    value={extras.patientCPF}
                    onChange={(e) => handleExtraChange('patientCPF', e.target.value)}
                    placeholder="Ex: 123.456.789-00"
                    className="document-input"
                  />
                </label>
              </div>

              <div className="document-field-row">
                <label className="document-label">
                  Documento de Identidade
                  <input
                    type="text"
                    value={extras.patientDocument}
                    onChange={(e) => handleExtraChange('patientDocument', e.target.value)}
                    placeholder="Ex: RG, CNH, RNE"
                    className="document-input"
                  />
                </label>
              </div>
            </div>

            {/* Template-specific fields */}
            {includeAfastamento && (
              <div className="document-field-group">
                <div className="document-field-group-title">Afastamento</div>

                <div className="document-field-row">
                  <label className="document-label">
                    Dias de afastamento <span className="document-required-asterisk">*</span>
                    <input
                      type="text"
                      value={extras.afastamentoDias}
                      onChange={(e) => handleExtraChange('afastamentoDias', e.target.value)}
                      placeholder="Ex: 7"
                      className="document-input"
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Dias por extenso
                    <input
                      type="text"
                      value={extras.afastamentoDiasExtenso}
                      onChange={(e) => handleExtraChange('afastamentoDiasExtenso', e.target.value)}
                      placeholder="Ex: sete"
                      className="document-input"
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Início do afastamento
                    <input
                      type="date"
                      value={extras.afastamentoInicio}
                      onChange={(e) => handleExtraChange('afastamentoInicio', e.target.value)}
                      className="document-input"
                    />
                  </label>
                </div>
              </div>
            )}

            {includeHoraSaida && (
              <div className="document-field-group">
                <div className="document-field-group-title">Horário</div>
                <div className="document-field-row">
                  <label className="document-label">
                    Horário de saída <span className="document-required-asterisk">*</span>
                    <input
                      type="time"
                      value={extras.horaSaida}
                      onChange={(e) => handleExtraChange('horaSaida', e.target.value)}
                      className="document-input"
                    />
                  </label>
                </div>
              </div>
            )}

            {includeRelatorioFields && (
              <div className="document-field-group">
                <div className="document-field-group-title">Dados do Relatório</div>

                <div className="document-field-row">
                  <label className="document-label">
                    Finalidade do relatório <span className="document-required-asterisk">*</span>
                    <textarea
                      value={extras.finalidadeRelatorio}
                      onChange={(e) => handleExtraChange('finalidadeRelatorio', e.target.value)}
                      placeholder="Ex: Avaliação para convênio / Perícia judicial"
                      className="document-input document-textarea"
                      rows={2}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Destinatário
                    <input
                      type="text"
                      value={extras.destinatarioRelatorio}
                      onChange={(e) => handleExtraChange('destinatarioRelatorio', e.target.value)}
                      placeholder="Ex: Convênio XYZ, Judiciário"
                      className="document-input"
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Autorização para compartilhamento
                    <input
                      type="text"
                      value={extras.autorizacaoCompartilhamento}
                      onChange={(e) => handleExtraChange('autorizacaoCompartilhamento', e.target.value)}
                      placeholder="[ ] sim  [ ] não  [ ] não aplicável"
                      className="document-input"
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label document-checkbox-label">
                    <input
                      type="checkbox"
                      checked={extras.cidAutorizado}
                      onChange={(e) => handleExtraChange('cidAutorizado', e.target.checked)}
                      className="document-checkbox"
                    />
                    Paciente autorizou inclusão de CID/diagnóstico
                  </label>
                  <span className="document-warning-small">
                    ⚠ Exige anuência expressa do paciente registrada em prontuário
                  </span>
                </div>

                {extras.cidAutorizado && (
                  <div className="document-field-row">
                    <CID10Autocomplete
                      value={extras.diagnosisCID}
                      onChange={(val) => handleExtraChange('diagnosisCID', val)}
                      label="CID (com anuência)"
                      placeholder="Digite código ou diagnóstico..."
                    />
                  </div>
                )}

                {['relatorio-limitacao-funcional'].includes(fields) && (
                  <div className="document-field-row">
                    <label className="document-label">
                      Limitações funcionais <span className="document-required-asterisk">*</span>
                      <textarea
                        value={extras.functionalLimitations}
                        onChange={(e) => handleExtraChange('functionalLimitations', e.target.value)}
                        placeholder="Ex: Dificuldade para permanecer em pé por mais de 30 minutos"
                        className="document-input document-textarea"
                        rows={3}
                      />
                    </label>
                  </div>
                )}

                {['relatorio-limitacao-funcional'].includes(fields) && (
                  <div className="document-field-row">
                    <label className="document-label">
                      Reavaliação sugerida em
                      <input
                        type="text"
                        value={extras.reavaliacao}
                        onChange={(e) => handleExtraChange('reavaliacao', e.target.value)}
                        placeholder="Ex: 4 semanas"
                        className="document-input"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {includeProceduraFields && (
              <div className="document-field-group">
                <div className="document-field-group-title">Dados do Procedimento</div>

                <div className="document-field-row">
                  <label className="document-label">
                    Falha de tratamento conservador
                    <textarea
                      value={extras.conservativeTreatmentFailure}
                      onChange={(e) => handleExtraChange('conservativeTreatmentFailure', e.target.value)}
                      placeholder="Descrever tratamentos já realizados e por que falharam"
                      className="document-input document-textarea"
                      rows={3}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Objetivo do procedimento
                    <textarea
                      value={extras.procedureObjective}
                      onChange={(e) => handleExtraChange('procedureObjective', e.target.value)}
                      placeholder="Ex: Controle da dor neuropática"
                      className="document-input document-textarea"
                      rows={2}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Justificativa clínica
                    <textarea
                      value={extras.procedureJustification}
                      onChange={(e) => handleExtraChange('procedureJustification', e.target.value)}
                      placeholder="Fundamentação clínica para o procedimento"
                      className="document-input document-textarea"
                      rows={3}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Plano pós-procedimento
                    <textarea
                      value={extras.postProcedurePlan}
                      onChange={(e) => handleExtraChange('postProcedurePlan', e.target.value)}
                      placeholder="Seguimento e avaliação esperada"
                      className="document-input document-textarea"
                      rows={3}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label document-checkbox-label">
                    <input
                      type="checkbox"
                      checked={extras.cidAutorizado}
                      onChange={(e) => handleExtraChange('cidAutorizado', e.target.checked)}
                      className="document-checkbox"
                    />
                    Paciente autorizou CID/diagnóstico
                  </label>
                </div>

                {extras.cidAutorizado && (
                  <div className="document-field-row">
                    <CID10Autocomplete
                      value={extras.diagnosisCID}
                      onChange={(val) => handleExtraChange('diagnosisCID', val)}
                      label="CID"
                      placeholder="Digite código ou diagnóstico..."
                    />
                  </div>
                )}
              </div>
            )}

            {includeEncaminhamentoFields && (
              <div className="document-field-group">
                <div className="document-field-group-title">Encaminhamento</div>

                <div className="document-field-row">
                  <label className="document-label">
                    Tipo de especialista <span className="document-required-asterisk">*</span>
                    <select
                      value={extras.specialistType}
                      onChange={(e) => handleExtraChange('specialistType', e.target.value)}
                      className="document-input document-select"
                    >
                      <option value="">-- Selecione --</option>
                      {specialistTypes.map((spec) => (
                        <option key={spec.id} value={spec.id}>
                          {spec.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Nome do especialista (opcional)
                    <input
                      type="text"
                      value={extras.specialistName}
                      onChange={(e) => handleExtraChange('specialistName', e.target.value)}
                      placeholder="Ex: Dr. João Silva"
                      className="document-input"
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Motivo do encaminhamento
                    <textarea
                      value={extras.referralReason}
                      onChange={(e) => handleExtraChange('referralReason', e.target.value)}
                      placeholder="Justificativa para este encaminhamento"
                      className="document-input document-textarea"
                      rows={3}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Objetivo do encaminhamento
                    <textarea
                      value={extras.referralObjective}
                      onChange={(e) => handleExtraChange('referralObjective', e.target.value)}
                      placeholder="O que se espera do atendimento especializado"
                      className="document-input document-textarea"
                      rows={2}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Informações adicionais (opcional)
                    <textarea
                      value={extras.referralNotes}
                      onChange={(e) => handleExtraChange('referralNotes', e.target.value)}
                      placeholder="Detalhes relevantes para o especialista"
                      className="document-input document-textarea"
                      rows={2}
                    />
                  </label>
                </div>
              </div>
            )}

            {includeReceituarioFields && (
              <div className="document-field-group">
                <div className="document-field-group-title">Receituário</div>
                <div className="document-field-row">
                  <label className="document-label">
                    Especialidade (opcional)
                    <input
                      type="text"
                      value={extras.professionalSpecialty}
                      onChange={(e) => handleExtraChange('professionalSpecialty', e.target.value)}
                      placeholder="Ex: Anestesiologia"
                      className="document-input"
                    />
                  </label>
                </div>
              </div>
            )}

            {includeSolicitacaoExamesFields && (
              <div className="document-field-group">
                <div className="document-field-group-title">Exames Solicitados</div>

                <div className="document-field-row">
                  <label className="document-label">
                    Exames <span className="document-required-asterisk">*</span>
                    <textarea
                      value={extras.requestedExams}
                      onChange={(e) => handleExtraChange('requestedExams', e.target.value)}
                      placeholder="Ex: RNM coluna lombar, Eletroneuromiografia"
                      className="document-input document-textarea"
                      rows={3}
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label">
                    Justificativa clínica
                    <textarea
                      value={extras.examJustification}
                      onChange={(e) => handleExtraChange('examJustification', e.target.value)}
                      placeholder="Fundamentação clínica para os exames"
                      className="document-input document-textarea"
                      rows={3}
                    />
                  </label>
                </div>
              </div>
            )}

            {includeTcleFields && (
              <div className="document-field-group">
                <div className="document-field-group-title">Dados do TCLE</div>

                <div className="document-field-row">
                  <label className="document-label">
                    Especialidade do profissional
                    <input
                      type="text"
                      value={extras.professionalSpecialty}
                      onChange={(e) => handleExtraChange('professionalSpecialty', e.target.value)}
                      placeholder="Ex: Anestesiologia, Clínica da Dor"
                      className="document-input"
                    />
                  </label>
                </div>

                <div className="document-field-row">
                  <label className="document-label document-checkbox-label">
                    <input
                      type="checkbox"
                      checked={extras.cidAutorizado}
                      onChange={(e) => handleExtraChange('cidAutorizado', e.target.checked)}
                      className="document-checkbox"
                    />
                    Paciente autorizou inclusão de diagnóstico/CID
                  </label>
                  <span className="document-warning-small">
                    ⚠ Exige anuência expressa do paciente registrada em prontuário
                  </span>
                </div>

                {extras.cidAutorizado && (
                  <div className="document-field-row">
                    <label className="document-label">
                      CID (com anuência)
                      <input
                        type="text"
                        value={extras.diagnosisCID}
                        onChange={(e) => handleExtraChange('diagnosisCID', e.target.value)}
                        placeholder="Ex: M54.5"
                        className="document-input"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Local/Data field */}
            <div className="document-field-group">
              <div className="document-field-group-title">Local e Data</div>
              <div className="document-field-row">
                <label className="document-label">
                  Cidade, data e informações adicionais
                  <textarea
                    value={extras.localData}
                    onChange={(e) => handleExtraChange('localData', e.target.value)}
                    placeholder="Ex: São Paulo, 28 de março de 2026."
                    className="document-input document-textarea"
                    rows={2}
                  />
                </label>
              </div>
            </div>

            {/* Form fields filled */}
            <div className="document-auto-filled-summary">
              Dados preenchidos automaticamente: {countFilledFields} de 15 campos do atendimento
            </div>

            {/* Action buttons */}
            <div className="document-actions">
              <button
                type="button"
                className="document-generate-btn"
                onClick={handleGenerateDocument}
              >
                Gerar Documento
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render preview step
  if (step === 'preview' && selectedTemplate) {
    return (
      <div className="documents-section">
        <div className="clinical-module">
          <div className="module-header">
            <h2>Visualizar Documento</h2>
            <p className="module-header-subtitle">{selectedTemplate.titulo}</p>
          </div>

          {/* Responsibility banner */}
          <div className="document-responsibility-banner">
            <div className="document-responsibility-banner-content">
              <span className="document-responsibility-banner-icon">⚠️</span>
              <div className="document-responsibility-banner-text">
                <strong>Aviso de Responsabilidade</strong>
                <p>
                  Documento gerado automaticamente a partir dos dados do atendimento. Revise cuidadosamente todo o
                  conteúdo antes de assinar e entregar ao paciente/destinatário.
                </p>
              </div>
            </div>
          </div>

          {/* Ethical checklist */}
          {showChecklist && (
            <div className="document-checklist">
              <div className="document-checklist-header">
                <h3>Checklist Ético (CFM nº 2.381/2024)</h3>
                <button
                  type="button"
                  className="document-checklist-toggle"
                  onClick={() => setShowChecklist(false)}
                  aria-label="Fechar checklist"
                >
                  ✕
                </button>
              </div>
              <div className="document-checklist-items">
                {selectedTemplate.checklistEtico.map((item, idx) => (
                  <label key={idx} className="document-checklist-item">
                    <input type="checkbox" className="document-checklist-checkbox" />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              <div className="document-checklist-note">
                Recomenda-se revisar todos estes itens antes de compartilhar o documento.
              </div>
            </div>
          )}

          {/* Text preview */}
          <div className="document-preview-container">
            <textarea
              className="document-preview-textarea"
              value={generatedText}
              onChange={(e) => setGeneratedText(e.target.value)}
              rows={25}
              aria-label="Texto do documento (editável)"
            />
          </div>

          {/* Action buttons */}
          <div className="document-actions">
            <button
              type="button"
              className="document-copy-btn"
              onClick={handleCopyText}
            >
              {copyFeedback ? copyFeedback : 'Copiar Texto'}
            </button>
            <button
              type="button"
              className="document-print-btn"
              onClick={handlePrint}
            >
              Salvar como PDF
            </button>
            <button
              type="button"
              className="document-back-btn"
              onClick={handleBackToEdit}
            >
              Voltar para Editar
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={handleNewDocument}
            >
              Novo Documento
            </button>
          </div>

          <p className="documents-pdf-hint">
            Clique em "Salvar como PDF" e selecione "Salvar como PDF" na caixa de impressão para gerar o arquivo
          </p>
        </div>
      </div>
    );
  }

  // Fallback
  return null;
}

export const DocumentsSection = memo(DocumentsSectionComponent);
export default DocumentsSection;
