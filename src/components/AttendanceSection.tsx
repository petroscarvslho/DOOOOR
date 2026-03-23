import { useState } from 'react';
import { type AttendanceForm } from '../types';
import { PreviewCard } from './PreviewCard';

interface AttendanceSectionProps {
  form: AttendanceForm;
  finalText: string;
  copyFeedback: string;
  statusMessage: string;
  onUpdateForm: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
  onUpdateScaleField: (
    field: 'painScore' | 'pegPainAverage' | 'pegEnjoyment' | 'pegGeneralActivity',
    value: string,
  ) => void;
  onSaveHistory: () => void;
  onRefreshPreview: () => void;
  onCopy: () => void;
  onStartNewAttendance: () => void;
  onSetFinalText: (text: string) => void;
}

export function AttendanceSection({
  form,
  finalText,
  copyFeedback,
  statusMessage,
  onUpdateForm,
  onUpdateScaleField,
  onSaveHistory,
  onRefreshPreview,
  onCopy,
  onStartNewAttendance,
  onSetFinalText,
}: AttendanceSectionProps) {
  const procedureBranchActive = form.careBranch === 'Procedimental';
  const [showPreview, setShowPreview] = useState(false);

  return (
    <section className="attendance-single-col section-workspace">
      {/* Texto para impressão (invisível na tela, visível no print) */}
      <pre className="print-only-text">{finalText || 'Preencha o formulário para gerar o texto clínico.'}</pre>

      {/* Barra de ações fixa no rodapé */}
      <div className="attendance-action-bar">
        <div className="attendance-action-bar-inner">
          <div className="attendance-action-left">
            <span className="pill subtle">
              {form.patientName.trim() || 'Sem paciente'}
            </span>
            <span className="pill subtle">
              {form.examMode === 'normal' ? 'Exame normal' : 'Exame alterado'}
            </span>
          </div>
          <div className="attendance-action-right">
            <button
              type="button"
              className={showPreview ? 'ghost-button action-bar-btn active' : 'ghost-button action-bar-btn'}
              onClick={() => { if (!showPreview) onRefreshPreview(); setShowPreview(!showPreview); }}
            >
              {showPreview ? 'Formulário' : 'Ver texto'}
            </button>
            <button type="button" className="ghost-button action-bar-btn" onClick={onCopy}>
              {copyFeedback || 'Copiar'}
            </button>
            <button
              type="button"
              className="primary-button action-bar-btn"
              onClick={onSaveHistory}
              disabled={!form.patientName.trim()}
            >
              Salvar
            </button>
          </div>
        </div>
      </div>

      {/* Preview mode */}
      {showPreview ? (
        <article className="card preview-full-card">
          <div className="preview-full-header">
            <h2>Texto do atendimento</h2>
            <div className="preview-full-actions">
              <button type="button" className="ghost-button action-bar-btn" onClick={onRefreshPreview}>
                Atualizar
              </button>
              <button
                type="button"
                className="ghost-button caution-button action-bar-btn"
                onClick={onStartNewAttendance}
              >
                Novo atendimento
              </button>
            </div>
          </div>
          {statusMessage ? <p className="status-note">{statusMessage}</p> : null}
          <textarea
            className="final-textarea"
            rows={28}
            value={finalText}
            onChange={(event) => onSetFinalText(event.target.value)}
            placeholder="Preencha o formulário para gerar o texto clínico..."
          />
        </article>
      ) : (
      <article className="card main-form-card">
        <div className="form-grid form-grid-stages">
            <section id="attendance-stage-context" className="form-section form-stage stage-context field-span-2">
              <div className="form-stage-headline">
                <span className="form-stage-index">1</span>
                <div className="form-section-head form-section-head-copy">
                  <p className="form-section-kicker">Contexto</p>
                  <h3>Contexto da visita</h3>
                </div>
              </div>

              <div className="context-grid context-grid-expanded">
                <label className="field grid-span-full">
                  <span>Paciente</span>
                  <input
                    type="text"
                    placeholder="Nome do paciente"
                    value={form.patientName}
                    onChange={(event) => onUpdateForm('patientName', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Nascimento</span>
                  <input
                    type="date"
                    value={form.patientBirthDate}
                    onChange={(event) => onUpdateForm('patientBirthDate', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Contato</span>
                  <input
                    type="text"
                    placeholder="Telefone ou referência"
                    value={form.patientContact}
                    onChange={(event) => onUpdateForm('patientContact', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Data</span>
                  <input
                    type="date"
                    value={form.appointmentDate}
                    onChange={(event) => onUpdateForm('appointmentDate', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Hora da visita</span>
                  <input
                    type="time"
                    value={form.visitTime}
                    onChange={(event) => onUpdateForm('visitTime', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Tipo de visita</span>
                  <select
                    value={form.visitType}
                    onChange={(event) => onUpdateForm('visitType', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Primeira consulta">Primeira consulta</option>
                    <option value="Retorno">Retorno</option>
                    <option value="Intercorrência">Intercorrência</option>
                  </select>
                </label>

                <label className="field">
                  <span>Profissional</span>
                  <input
                    type="text"
                    placeholder="Ex: Dra. Maria Silva"
                    value={form.professionalName}
                    onChange={(event) => onUpdateForm('professionalName', event.target.value)}
                  />
                </label>
              </div>
            </section>

            <section id="attendance-stage-pain" className="form-section form-stage stage-pain field-span-2">
              <div className="form-stage-headline">
                <span className="form-stage-index">2</span>
                <div className="form-section-head form-section-head-copy">
                  <p className="form-section-kicker">Dor atual</p>
                  <h3>Dor e impacto funcional</h3>
                </div>
              </div>

              <div className="score-grid">
                <label className="field grid-span-full">
                  <span>Queixa principal</span>
                  <input
                    type="text"
                    placeholder="Ex: lombalgia com irradiação para membro inferior"
                    value={form.chiefComplaint}
                    onChange={(event) => onUpdateForm('chiefComplaint', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Duração da dor</span>
                  <select
                    value={form.painDuration}
                    onChange={(event) => onUpdateForm('painDuration', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Horas a dias">Horas a dias</option>
                    <option value="Até 6 semanas">Até 6 semanas</option>
                    <option value="6 a 12 semanas">6 a 12 semanas</option>
                    <option value="Mais de 3 meses">Mais de 3 meses</option>
                  </select>
                </label>

                <label className="field">
                  <span>Classificação temporal da dor</span>
                  <select
                    value={form.painTemporalClassification}
                    onChange={(event) => onUpdateForm('painTemporalClassification', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Aguda">Aguda</option>
                    <option value="Subaguda">Subaguda</option>
                    <option value="Crônica">Crônica</option>
                    <option value="Agudização de dor crônica">Agudização de dor crônica</option>
                  </select>
                </label>

                <label className="field">
                  <span>Localização principal da dor</span>
                  <input
                    type="text"
                    placeholder="Ex: lombar, cervical, joelho direito, ombro esquerdo"
                    value={form.painPrimaryLocation}
                    onChange={(event) => onUpdateForm('painPrimaryLocation', event.target.value)}
                  />
                </label>

                <label className="field score-field">
                  <span>NRS atual</span>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="1"
                    placeholder="0 a 10"
                    value={form.painScore}
                    onChange={(event) => onUpdateScaleField('painScore', event.target.value)}
                  />
                </label>

                <label className="field score-field">
                  <span>PEG dor média</span>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="1"
                    placeholder="0 a 10"
                    value={form.pegPainAverage}
                    onChange={(event) => onUpdateScaleField('pegPainAverage', event.target.value)}
                  />
                </label>

                <label className="field score-field">
                  <span>PEG prazer</span>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="1"
                    placeholder="0 a 10"
                    value={form.pegEnjoyment}
                    onChange={(event) => onUpdateScaleField('pegEnjoyment', event.target.value)}
                  />
                </label>

                <label className="field score-field">
                  <span>PEG atividade</span>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="1"
                    placeholder="0 a 10"
                    value={form.pegGeneralActivity}
                    onChange={(event) => onUpdateScaleField('pegGeneralActivity', event.target.value)}
                  />
                </label>

                <label className="field grid-span-full">
                  <span>Fatores de piora / alívio</span>
                  <input
                    type="text"
                    placeholder="Ex: piora ao sentar, melhora com repouso e calor local"
                    value={form.painTriggerRelief}
                    onChange={(event) => onUpdateForm('painTriggerRelief', event.target.value)}
                  />
                </label>

                <label className="field field-span-2">
                  <span>Caráter da dor</span>
                  <input
                    type="text"
                    placeholder="Ex: queimação, pontada, pressão, choque, peso"
                    value={form.painCharacter}
                    onChange={(event) => onUpdateForm('painCharacter', event.target.value)}
                  />
                </label>

                <label className="field field-span-2">
                  <span>Irradiação da dor</span>
                  <input
                    type="text"
                    placeholder="Ex: para glúteo direito, perna esquerda, braço, occipital"
                    value={form.painRadiation}
                    onChange={(event) => onUpdateForm('painRadiation', event.target.value)}
                  />
                </label>

                <label className="field field-span-2">
                  <span>Padrão temporal da dor</span>
                  <select
                    value={form.painPattern}
                    onChange={(event) => onUpdateForm('painPattern', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Contínua">Contínua</option>
                    <option value="Intermitente">Intermitente</option>
                    <option value="Em crises">Em crises</option>
                    <option value="Flutuante">Flutuante</option>
                  </select>
                </label>

                <label className="field field-span-2">
                  <span>Início do quadro</span>
                  <select
                    value={form.painOnset}
                    onChange={(event) => onUpdateForm('painOnset', event.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="Súbito">Súbito</option>
                    <option value="Progressivo">Progressivo</option>
                    <option value="Após esforço ou trauma">Após esforço ou trauma</option>
                    <option value="Após procedimento ou cirurgia">Após procedimento ou cirurgia</option>
                  </select>
                </label>

                <label className="field grid-span-full">
                  <span>História clínica</span>
                  <textarea
                    rows={4}
                    placeholder="Resumo objetivo do quadro atual"
                    value={form.currentHistory}
                    onChange={(event) => onUpdateForm('currentHistory', event.target.value)}
                  />
                </label>

                <fieldset className="field segmented-field grid-span-full">
                  <legend>Exame físico</legend>
                  <div className="segmented-control">
                    <button
                      className={form.examMode === 'normal' ? 'segment active' : 'segment'}
                      type="button"
                      onClick={() => onUpdateForm('examMode', 'normal')}
                    >
                      Normal
                    </button>
                    <button
                      className={form.examMode === 'alterado' ? 'segment active' : 'segment'}
                      type="button"
                      onClick={() => onUpdateForm('examMode', 'alterado')}
                    >
                      Alterado
                    </button>
                  </div>
                </fieldset>

                <label className="field grid-span-full">
                  <span>Detalhes adicionais do exame</span>
                  <textarea
                    rows={3}
                    placeholder="Achados específicos que devem complementar o modelo"
                    value={form.examDetails}
                    onChange={(event) => onUpdateForm('examDetails', event.target.value)}
                  />
                </label>
              </div>
            </section>

            <SafetySection form={form} onUpdateForm={onUpdateForm} />
            <SummarySection form={form} onUpdateForm={onUpdateForm} />
            <PlanSection form={form} onUpdateForm={onUpdateForm} procedureBranchActive={procedureBranchActive} />

            {procedureBranchActive ? (
              <ProcedureSection form={form} onUpdateForm={onUpdateForm} />
            ) : null}

            <ClosingSection form={form} onUpdateForm={onUpdateForm} procedureBranchActive={procedureBranchActive} />
            <TimelineSection form={form} onUpdateForm={onUpdateForm} />

            <label className="field field-span-2">
              <span>Observações</span>
              <textarea
                rows={3}
                placeholder="Orientações adicionais, retorno, observações livres"
                value={form.notes}
                onChange={(event) => onUpdateForm('notes', event.target.value)}
              />
            </label>
          </div>
        </article>
      )}
    </section>
  );
}

// Safety Section Component
function SafetySection({
  form,
  onUpdateForm,
}: {
  form: AttendanceForm;
  onUpdateForm: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
}) {
  return (
    <section id="attendance-stage-safety" className="form-section form-stage stage-safety field-span-2">
      <div className="form-stage-headline">
        <span className="form-stage-index">3</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Segurança</p>
          <h3>Segurança clínica</h3>
        </div>
      </div>

      <div className="safety-groups">
        <section className="safety-cluster">
          <div className="safety-cluster-head">
            <p className="cluster-kicker">Alertas</p>
            <h4>Red flags e sinais maiores</h4>
          </div>
          <div className="safety-grid">
            <label className="field grid-span-full">
              <span>Red flags</span>
              <textarea
                rows={3}
                placeholder="Ex: febre, perda ponderal, déficit motor, disfunção esfincteriana"
                value={form.redFlags}
                onChange={(event) => onUpdateForm('redFlags', event.target.value)}
              />
            </label>

            <label className="field">
              <span>Instabilidade clínica</span>
              <select
                value={form.clinicalInstabilityStatus}
                onChange={(event) => onUpdateForm('clinicalInstabilityStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Ausente">Ausente</option>
                <option value="Suspeita">Suspeita</option>
                <option value="Presente">Presente</option>
                <option value="Em avaliação">Em avaliação</option>
              </select>
            </label>

            <label className="field">
              <span>Déficit neurológico novo</span>
              <select
                value={form.newNeurologicalDeficitStatus}
                onChange={(event) => onUpdateForm('newNeurologicalDeficitStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Ausente">Ausente</option>
                <option value="Suspeita">Suspeita</option>
                <option value="Presente">Presente</option>
                <option value="Em avaliação">Em avaliação</option>
              </select>
            </label>

            <label className="field">
              <span>Perda ponderal inexplicada</span>
              <select
                value={form.unexplainedWeightLossStatus}
                onChange={(event) => onUpdateForm('unexplainedWeightLossStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Ausente">Ausente</option>
                <option value="Suspeita">Suspeita</option>
                <option value="Presente">Presente</option>
                <option value="Em avaliação">Em avaliação</option>
              </select>
            </label>

            <label className="field">
              <span>Disfunção esfincteriana</span>
              <select
                value={form.sphincterDysfunctionStatus}
                onChange={(event) => onUpdateForm('sphincterDysfunctionStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Ausente">Ausente</option>
                <option value="Suspeita">Suspeita</option>
                <option value="Presente">Presente</option>
                <option value="Em avaliação">Em avaliação</option>
              </select>
            </label>
          </div>
        </section>

        <section className="safety-cluster">
          <div className="safety-cluster-head">
            <p className="cluster-kicker">Riscos sistêmicos</p>
            <h4>Condições que elevam o risco</h4>
          </div>
          <div className="safety-grid">
            <label className="field">
              <span>Anticoagulante</span>
              <select
                value={form.anticoagulantStatus}
                onChange={(event) => onUpdateForm('anticoagulantStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Infecção</span>
              <select
                value={form.infectionStatus}
                onChange={(event) => onUpdateForm('infectionStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Ausente">Ausente</option>
                <option value="Suspeita">Suspeita</option>
                <option value="Confirmada">Confirmada</option>
              </select>
            </label>

            <label className="field">
              <span>Gestação</span>
              <select
                value={form.pregnancyStatus}
                onChange={(event) => onUpdateForm('pregnancyStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field grid-span-full">
              <span>Comorbidade relevante</span>
              <textarea
                rows={2}
                placeholder="Ex: insuficiência cardíaca, doença renal, diabetes"
                value={form.relevantComorbidity}
                onChange={(event) => onUpdateForm('relevantComorbidity', event.target.value)}
              />
            </label>

            <label className="field">
              <span>História oncológica ativa</span>
              <select
                value={form.activeCancerHistoryStatus}
                onChange={(event) => onUpdateForm('activeCancerHistoryStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Ausente">Ausente</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Imunossupressão relevante</span>
              <select
                value={form.relevantImmunosuppressionStatus}
                onChange={(event) => onUpdateForm('relevantImmunosuppressionStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Ausente">Ausente</option>
                <option value="Sim">Sim</option>
              </select>
            </label>
          </div>
        </section>

        <section className="safety-cluster">
          <div className="safety-cluster-head">
            <p className="cluster-kicker">Sinais locais</p>
            <h4>Sinais inflamatórios e infecciosos no sítio</h4>
          </div>
          <div className="safety-grid">
            <label className="field">
              <span>Febre atual</span>
              <select
                value={form.currentFeverStatus}
                onChange={(event) => onUpdateForm('currentFeverStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Calafrios atuais</span>
              <select
                value={form.currentChillsStatus}
                onChange={(event) => onUpdateForm('currentChillsStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Infecção local no sítio</span>
              <select
                value={form.localSiteInfectionStatus}
                onChange={(event) => onUpdateForm('localSiteInfectionStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Suspeita">Suspeita</option>
                <option value="Confirmada">Confirmada</option>
              </select>
            </label>

            <label className="field">
              <span>Secreção local</span>
              <select
                value={form.localSecretionStatus}
                onChange={(event) => onUpdateForm('localSecretionStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Hiperemia local</span>
              <select
                value={form.localHyperemiaStatus}
                onChange={(event) => onUpdateForm('localHyperemiaStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Edema local</span>
              <select
                value={form.localEdemaStatus}
                onChange={(event) => onUpdateForm('localEdemaStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Calor local</span>
              <select
                value={form.localHeatStatus}
                onChange={(event) => onUpdateForm('localHeatStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Dor local à palpação</span>
              <select
                value={form.localTendernessStatus}
                onChange={(event) => onUpdateForm('localTendernessStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Limitação funcional por dor local</span>
              <select
                value={form.localPainFunctionalLimitationStatus}
                onChange={(event) => onUpdateForm('localPainFunctionalLimitationStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Exposição recente a procedimento no local</span>
              <select
                value={form.recentLocalProcedureExposureStatus}
                onChange={(event) => onUpdateForm('recentLocalProcedureExposureStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field">
              <span>Trauma local recente</span>
              <select
                value={form.recentLocalTraumaStatus}
                onChange={(event) => onUpdateForm('recentLocalTraumaStatus', event.target.value)}
              >
                <option value="">Selecione</option>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </label>

            <label className="field grid-span-full">
              <span>Alergias</span>
              <textarea
                rows={2}
                placeholder="Medicações, materiais ou outros"
                value={form.allergies}
                onChange={(event) => onUpdateForm('allergies', event.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="safety-cluster">
          <div className="safety-cluster-head">
            <p className="cluster-kicker">Contexto complementar</p>
            <h4>Situações que requerem cautela extra</h4>
          </div>
          <div className="safety-grid">
            <label className="field grid-span-full">
              <span>Contexto de risco</span>
              <textarea
                rows={2}
                placeholder="Ex: imobilização prolongada, procedimento recente, estado geral comprometido"
                value={form.riskContext}
                onChange={(event) => onUpdateForm('riskContext', event.target.value)}
              />
            </label>

            <label className="field grid-span-full">
              <span>Déficit basal</span>
              <textarea
                rows={2}
                placeholder="Limitações prévias relevantes para o caso atual"
                value={form.baselineDeficit}
                onChange={(event) => onUpdateForm('baselineDeficit', event.target.value)}
              />
            </label>
          </div>
        </section>
      </div>
    </section>
  );
}

// Summary Section Component
function SummarySection({
  form,
  onUpdateForm,
}: {
  form: AttendanceForm;
  onUpdateForm: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
}) {
  return (
    <section id="attendance-stage-summary" className="form-section form-stage stage-summary field-span-2">
      <div className="form-stage-headline">
        <span className="form-stage-index">4</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Síntese</p>
          <h3>Síntese clínica</h3>
        </div>
      </div>

      <div className="summary-grid">
        <label className="field grid-span-full">
          <span>Hipótese principal</span>
          <textarea
            rows={3}
            placeholder="Ex: lombalgia de origem mecânica com componente nociceptivo, síndrome do piriforme"
            value={form.mainHypothesis}
            onChange={(event) => onUpdateForm('mainHypothesis', event.target.value)}
          />
        </label>

        <label className="field grid-span-full">
          <span>Síndrome ou região-alvo</span>
          <input
            type="text"
            placeholder="Ex: coluna lombar, ombro, joelho"
            value={form.syndromeOrTargetRegion}
            onChange={(event) => onUpdateForm('syndromeOrTargetRegion', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Caminho clínico inicial</span>
          <select
            value={form.initialClinicalPath}
            onChange={(event) => onUpdateForm('initialClinicalPath', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Conservador">Conservador</option>
            <option value="Procedimental">Procedimental</option>
            <option value="Misto">Misto</option>
          </select>
        </label>

        <label className="field grid-span-full">
          <span>Meta funcional</span>
          <textarea
            rows={3}
            placeholder="Ex: retorno ao trabalho, redução da dor em repouso, melhora da mobilidade"
            value={form.functionalGoal}
            onChange={(event) => onUpdateForm('functionalGoal', event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}

// Plan Section Component
function PlanSection({
  form,
  onUpdateForm,
  procedureBranchActive,
}: {
  form: AttendanceForm;
  onUpdateForm: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
  procedureBranchActive: boolean;
}) {
  return (
    <section id="attendance-stage-plan" className="form-section form-stage stage-plan field-span-2">
      <div className="form-stage-headline">
        <span className="form-stage-index">5</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Plano</p>
          <h3>Plano terapêutico</h3>
        </div>
      </div>

      <div className="plan-grid">
        <label className="field">
          <span>Ramo terapêutico</span>
          <select
            value={form.careBranch}
            onChange={(event) => onUpdateForm('careBranch', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Conservador">Conservador</option>
            <option value="Procedimental">Procedimental</option>
          </select>
        </label>

        <label className="field grid-span-full">
          <span>Conduta principal</span>
          <textarea
            rows={4}
            placeholder="Deixe em branco para usar o modelo padrão. Ou customize conforme necessário."
            value={form.conduct}
            onChange={(event) => onUpdateForm('conduct', event.target.value)}
          />
        </label>

        <label className="field grid-span-full">
          <span>Próximos passos</span>
          <textarea
            rows={3}
            placeholder="Ex: retorno, ajuste terapêutico, reavaliação, solicitação de exame"
            value={form.nextSteps}
            onChange={(event) => onUpdateForm('nextSteps', event.target.value)}
          />
        </label>

        {form.careBranch === 'Procedimental' && (
          <label className="field grid-span-full">
            <span>Fatores adicionais quando houver procedimento</span>
            <textarea
              rows={2}
              placeholder="Critérios, considerações especiais ou contraindicações"
              value={form.procedureAdditionalFactors}
              onChange={(event) => onUpdateForm('procedureAdditionalFactors', event.target.value)}
            />
          </label>
        )}
      </div>
    </section>
  );
}

// Procedure Section Component
function ProcedureSection({
  form,
  onUpdateForm,
}: {
  form: AttendanceForm;
  onUpdateForm: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
}) {
  return (
    <section id="attendance-stage-procedure" className="form-section form-stage stage-procedure field-span-2">
      <div className="form-stage-headline">
        <span className="form-stage-index">6</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Procedimento</p>
          <h3>Ramo procedimental</h3>
        </div>
      </div>

      <div className="procedure-grid">
        <label className="field">
          <span>Alvo do procedimento</span>
          <input
            type="text"
            placeholder="Ex: faceta lombar, epidural caudal, ponto gatilho"
            value={form.procedureTarget}
            onChange={(event) => onUpdateForm('procedureTarget', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Lateralidade</span>
          <select
            value={form.procedureSide}
            onChange={(event) => onUpdateForm('procedureSide', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Direita">Direita</option>
            <option value="Esquerda">Esquerda</option>
            <option value="Bilateral">Bilateral</option>
            <option value="Linha média">Linha média</option>
          </select>
        </label>

        <label className="field">
          <span>Checklist pré-procedimento</span>
          <select
            value={form.procedureChecklistStatus}
            onChange={(event) => onUpdateForm('procedureChecklistStatus', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Pendente">Pendente</option>
            <option value="Conferido">Conferido</option>
          </select>
        </label>

        <label className="field">
          <span>Técnica selecionada</span>
          <input
            type="text"
            placeholder="Ex: infiltração facetária, epidural interlaminar, gatilho"
            value={form.procedureTechnique}
            onChange={(event) => onUpdateForm('procedureTechnique', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Solução / diluição</span>
          <input
            type="text"
            placeholder="Ex: lidocaína 1% + dexametasona, SF 0,9% 5 ml"
            value={form.procedureSolutionDilution}
            onChange={(event) => onUpdateForm('procedureSolutionDilution', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Volume</span>
          <input
            type="text"
            placeholder="Ex: 3 ml, 5 ml, 10 ml"
            value={form.procedureVolume}
            onChange={(event) => onUpdateForm('procedureVolume', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Resposta imediata</span>
          <input
            type="text"
            placeholder="Ex: alívio parcial, melhora importante, sem resposta imediata"
            value={form.procedureImmediateResponse}
            onChange={(event) => onUpdateForm('procedureImmediateResponse', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Intercorrências</span>
          <input
            type="text"
            placeholder="Ex: sem intercorrências, vasovagal leve, dor transitória"
            value={form.procedureIntercurrences}
            onChange={(event) => onUpdateForm('procedureIntercurrences', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Documentação mínima procedimental</span>
          <select
            value={form.procedureMinimumDocumentationStatus}
            onChange={(event) => onUpdateForm('procedureMinimumDocumentationStatus', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Pendente">Pendente</option>
            <option value="Conferido">Conferido</option>
          </select>
        </label>
      </div>
    </section>
  );
}

// Closing Section Component
function ClosingSection({
  form,
  onUpdateForm,
  procedureBranchActive,
}: {
  form: AttendanceForm;
  onUpdateForm: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
  procedureBranchActive: boolean;
}) {
  return (
    <section id="attendance-stage-closing" className="form-section form-stage stage-closing field-span-2">
      <div className="form-stage-headline">
        <span className="form-stage-index">7</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Encerramento</p>
          <h3>Alta / encerramento</h3>
        </div>
      </div>

      <div className="closing-grid">
        {procedureBranchActive ? (
          <label className="field">
            <span>Checklist de alta procedimental</span>
            <select
              value={form.procedureDischargeChecklistStatus}
              onChange={(event) => onUpdateForm('procedureDischargeChecklistStatus', event.target.value)}
            >
              <option value="">Selecione</option>
              <option value="Pendente">Pendente</option>
              <option value="Conferido">Conferido</option>
            </select>
          </label>
        ) : null}

        <label className="field">
          <span>Registro mínimo da visita</span>
          <select
            value={form.visitMinimumRecordStatus}
            onChange={(event) => onUpdateForm('visitMinimumRecordStatus', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Pendente">Pendente</option>
            <option value="Conferido">Conferido</option>
          </select>
        </label>

        <label className="field">
          <span>Status final</span>
          <select
            value={form.finalStatus}
            onChange={(event) => onUpdateForm('finalStatus', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Alta com orientações">Alta com orientações</option>
            <option value="Em acompanhamento">Em acompanhamento</option>
            <option value="Retorno programado">Retorno programado</option>
            <option value="Encaminhado">Encaminhado</option>
          </select>
        </label>

        <label className="field">
          <span>Orientações</span>
          <textarea
            rows={3}
            placeholder="Ex: repouso relativo, sinais de alerta, retorno em X dias"
            value={form.dischargeGuidance}
            onChange={(event) => onUpdateForm('dischargeGuidance', event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}

// Timeline Section Component
function TimelineSection({
  form,
  onUpdateForm,
}: {
  form: AttendanceForm;
  onUpdateForm: <K extends keyof AttendanceForm>(field: K, value: AttendanceForm[K]) => void;
}) {
  return (
    <section id="attendance-stage-timeline" className="form-section form-stage stage-timeline field-span-2">
      <div className="form-stage-headline">
        <span className="form-stage-index">8</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Linha do tempo</p>
          <h3>Linha do tempo básica</h3>
        </div>
      </div>

      <div className="timeline-grid">
        <label className="field grid-span-full">
          <span>Resumo de evolução livre</span>
          <textarea
            rows={3}
            placeholder="Ex: melhora progressiva com ganho funcional parcial desde o último ajuste"
            value={form.evolutionSummary}
            onChange={(event) => onUpdateForm('evolutionSummary', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Data da última visita</span>
          <input
            type="date"
            value={form.previousVisitDate}
            onChange={(event) => onUpdateForm('previousVisitDate', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Intervalo desde a última visita</span>
          <select
            value={form.previousVisitInterval}
            onChange={(event) => onUpdateForm('previousVisitInterval', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Até 7 dias">Até 7 dias</option>
            <option value="8 a 30 dias">8 a 30 dias</option>
            <option value="1 a 3 meses">1 a 3 meses</option>
            <option value="Mais de 3 meses">Mais de 3 meses</option>
          </select>
        </label>

        <label className="field">
          <span>Sequência no acompanhamento</span>
          <select
            value={form.visitSequence}
            onChange={(event) => onUpdateForm('visitSequence', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Primeira visita">Primeira visita</option>
            <option value="2ª visita">2ª visita</option>
            <option value="3ª visita">3ª visita</option>
            <option value="4ª visita ou mais">4ª visita ou mais</option>
          </select>
        </label>

        <label className="field">
          <span>Comparação com visita anterior</span>
          <select
            value={form.previousVisitComparison}
            onChange={(event) => onUpdateForm('previousVisitComparison', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Primeira visita">Primeira visita</option>
            <option value="Melhorou">Melhorou</option>
            <option value="Sem mudança relevante">Sem mudança relevante</option>
            <option value="Piorou">Piorou</option>
          </select>
        </label>

        <label className="field">
          <span>Evolução global do quadro</span>
          <select
            value={form.caseEvolution}
            onChange={(event) => onUpdateForm('caseEvolution', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Favorável">Favorável</option>
            <option value="Estável">Estável</option>
            <option value="Desfavorável">Desfavorável</option>
          </select>
        </label>

        <label className="field">
          <span>Resposta ao plano anterior</span>
          <select
            value={form.priorPlanResponse}
            onChange={(event) => onUpdateForm('priorPlanResponse', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Boa resposta">Boa resposta</option>
            <option value="Resposta parcial">Resposta parcial</option>
            <option value="Sem resposta relevante">Sem resposta relevante</option>
            <option value="Intolerância ou piora">Intolerância ou piora</option>
          </select>
        </label>

        <label className="field">
          <span>Adesão ao plano anterior</span>
          <select
            value={form.priorPlanAdherence}
            onChange={(event) => onUpdateForm('priorPlanAdherence', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Adequada">Adequada</option>
            <option value="Parcial">Parcial</option>
            <option value="Baixa ou ausente">Baixa ou ausente</option>
            <option value="Não se aplica">Não se aplica</option>
          </select>
        </label>

        <label className="field">
          <span>Evolução da dor desde a última visita</span>
          <select
            value={form.painEvolutionSinceLastVisit}
            onChange={(event) => onUpdateForm('painEvolutionSinceLastVisit', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Dor menor">Dor menor</option>
            <option value="Dor estável">Dor estável</option>
            <option value="Dor maior">Dor maior</option>
          </select>
        </label>

        <label className="field">
          <span>Evolução funcional desde a última visita</span>
          <select
            value={form.functionalEvolutionSinceLastVisit}
            onChange={(event) => onUpdateForm('functionalEvolutionSinceLastVisit', event.target.value)}
          >
            <option value="">Selecione</option>
            <option value="Funciona melhor">Funciona melhor</option>
            <option value="Sem mudança funcional relevante">Sem mudança funcional relevante</option>
            <option value="Funciona pior">Funciona pior</option>
          </select>
        </label>
      </div>
    </section>
  );
}
