import { useState, useRef, useCallback } from 'react';
import { type AttendanceForm, type SavedAttendance, type SectionKey } from '../types';
import {
  ContextStage,
  PainStage,
  SafetyStage,
  SynthesisStage,
  PlanStage,
  ProcedureStage,
  ClosingStage,
} from './stages';
import { ClinicalPathwayPanel } from './ClinicalPathwayPanel';
import { PatientEvolutionPanel } from './PatientEvolutionPanel';
import { AIChatPanel } from './AIChatPanel';
import { AISettingsModal, loadAIConfig, type AIConfig } from './AISettingsModal';
import { useClinicalSuggestions } from '../hooks/useClinicalSuggestions';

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
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onNavigate?: (section: SectionKey, searchTerm?: string) => void;
  historyItems?: SavedAttendance[];
  onScoreChange?: (instrumentId: string, score: number, max: number, label: string) => void;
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
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onNavigate,
  historyItems = [],
  onScoreChange,
}: AttendanceSectionProps) {
  const procedureBranchActive = form.careBranch === 'Procedimental';
  const suggestions = useClinicalSuggestions(form);
  const [showPreview, setShowPreview] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [aiConfig, setAIConfig] = useState<AIConfig>(loadAIConfig);
  const [showSaved, setShowSaved] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>('');
  const [collapsedStages, setCollapsedStages] = useState<Set<number>>(new Set());

  function getStageProgress() {
    const base = [
      { label: 'Contexto', filled: Boolean(form.patientName.trim()) },
      { label: 'Dor', filled: Boolean(form.chiefComplaint.trim() || form.painScore) },
      { label: 'Segurança', filled: Boolean(form.redFlags.trim() || form.allergies.trim()) },
      { label: 'Síntese', filled: Boolean(form.mainHypothesis.trim()) },
      { label: 'Plano', filled: Boolean(form.careBranch || form.conduct.trim()) },
    ];
    if (procedureBranchActive) {
      base.push({
        label: 'Procedimento',
        filled: Boolean(form.procedureTarget.trim() || form.procedureTechnique.trim()),
      });
    }
    base.push({ label: 'Fechamento', filled: Boolean(form.finalStatus || form.dischargeGuidance.trim()) });
    return base;
  }

  function toggleStageCollapse(stageIndex: number) {
    setCollapsedStages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stageIndex)) {
        newSet.delete(stageIndex);
      } else {
        newSet.add(stageIndex);
      }
      return newSet;
    });
  }

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const handleFormChange = useCallback(() => {
    setShowSaved(true);
    setLastSaved(new Date().toLocaleTimeString('pt-BR'));
    // Clear previous timer to avoid stale closures / memory leaks
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(() => setShowSaved(false), 2000);
  }, []);

  function scrollToStage(index: number) {
    const stageIds = [
      'attendance-stage-context',
      'attendance-stage-pain',
      'attendance-stage-safety',
      'attendance-stage-summary',
      'attendance-stage-plan',
      ...(procedureBranchActive ? ['attendance-stage-procedure'] : []),
      'attendance-stage-closing',
    ];
    const el = document.getElementById(stageIds[index]);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const stages = getStageProgress();
  const filledCount = stages.filter(s => s.filled).length;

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
              className={`ghost-button action-bar-btn ai-chat-toggle ${showAIChat ? 'active' : ''}`}
              onClick={() => setShowAIChat(!showAIChat)}
              aria-label={showAIChat ? 'Fechar assistente IA' : 'Abrir assistente IA'}
              title="Assistente IA"
            >
              🤖 IA
            </button>
            <button
              type="button"
              className={showPreview ? 'ghost-button action-bar-btn active' : 'ghost-button action-bar-btn'}
              onClick={() => { if (!showPreview) onRefreshPreview(); setShowPreview(!showPreview); }}
              aria-label={showPreview ? 'Voltar para formulário' : 'Ver texto clínico'}
            >
              {showPreview ? 'Formulário' : 'Ver texto'}
            </button>
            <button
              type="button"
              className="ghost-button action-bar-btn"
              onClick={onUndo}
              disabled={!canUndo}
              title="Desfazer (Cmd/Ctrl+Z)"
              aria-label="Desfazer (Cmd/Ctrl+Z)"
            >
              ↩ Desfazer
            </button>
            <button
              type="button"
              className="ghost-button action-bar-btn"
              onClick={onRedo}
              disabled={!canRedo}
              title="Refazer (Cmd/Ctrl+Shift+Z)"
              aria-label="Refazer (Cmd/Ctrl+Shift+Z)"
            >
              ↪ Refazer
            </button>
            <button type="button" className="ghost-button action-bar-btn" onClick={onCopy} aria-label="Copiar texto clínico">
              {copyFeedback || 'Copiar'}
            </button>
            <button
              type="button"
              className="ghost-button action-bar-btn"
              onClick={() => { onRefreshPreview(); setTimeout(() => window.print(), 100); }}
              title="Imprimir (Cmd/Ctrl+P)"
              aria-label="Imprimir prontuário"
            >
              🖨 Imprimir
            </button>
            <button
              type="button"
              className="primary-button action-bar-btn"
              onClick={onSaveHistory}
              disabled={!form.patientName.trim()}
              aria-label="Salvar atendimento"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>

      {/* Preview mode */}
      {showPreview ? (
        <article className="card preview-full-card" role="main">
          <div className="preview-full-header">
            <h2>Texto do atendimento</h2>
            <div className="preview-full-actions">
              <button type="button" className="ghost-button action-bar-btn" onClick={onRefreshPreview} aria-label="Atualizar texto clínico">
                Atualizar
              </button>
              <button
                type="button"
                className="ghost-button caution-button action-bar-btn"
                onClick={onStartNewAttendance}
                aria-label="Iniciar novo atendimento"
              >
                Novo atendimento
              </button>
            </div>
          </div>
          {statusMessage ? <p className="status-note" role="status" aria-live="polite">{statusMessage}</p> : null}
          <textarea
            className="final-textarea"
            rows={28}
            value={finalText}
            onChange={(event) => onSetFinalText(event.target.value)}
            placeholder="Preencha o formulário para gerar o texto clínico..."
            aria-label="Texto clínico do atendimento"
          />
        </article>
      ) : (
      <>
            <div className="form-progress">
        <div className="form-progress-bar" role="progressbar" aria-label="Progresso de preenchimento do atendimento" aria-valuenow={filledCount} aria-valuemin={0} aria-valuemax={stages.length}>
          {stages.map((stage, i) => (
            <button
              key={i}
              className={`form-progress-step ${stage.filled ? 'filled' : ''}`}
              onClick={() => scrollToStage(i)}
              aria-label={`${stage.label}${stage.filled ? ' (preenchido)' : ''}`}
              type="button"
            >
              <div className="form-progress-dot" aria-hidden="true" />
              <span className="form-progress-label">{stage.label}</span>
            </button>
          ))}
        </div>
        <span className="form-progress-count" aria-live="polite">{filledCount}/{stages.length}</span>
        {showSaved && <span className="auto-save-indicator" role="status" aria-live="polite">Salvo automaticamente às {lastSaved}</span>}
      </div>

      {form.patientName.trim() && (
        <div className="patient-context-bar" role="status">
          <span className="ctx-name">{form.patientName.trim()}</span>
          {form.painScore && <span className="ctx-chip ctx-nrs">NRS {form.painScore}</span>}
          {form.allergies?.trim() && <span className="ctx-chip ctx-allergy">Alergias: {form.allergies.trim().slice(0, 40)}</span>}
          {form.mainHypothesis?.trim() && <span className="ctx-chip ctx-hypothesis">{form.mainHypothesis.trim().slice(0, 50)}</span>}
          {form.careBranch && <span className="ctx-chip ctx-branch">{form.careBranch}</span>}
        </div>
      )}

      <article className="card main-form-card" role="main">
        <div className="form-grid form-grid-stages">
          {historyItems.length > 0 && form.patientName.trim() && (
            <PatientEvolutionPanel
              historyItems={historyItems}
              patientName={form.patientName.trim()}
            />
          )}

          <ContextStage
            form={form}
            updateForm={onUpdateForm}
            collapsed={collapsedStages.has(0)}
            onToggleCollapse={() => {
              toggleStageCollapse(0);
              handleFormChange();
            }}
            onFormChange={handleFormChange}
          />

          <PainStage
            form={form}
            updateForm={onUpdateForm}
            updateScaleField={onUpdateScaleField}
            collapsed={collapsedStages.has(1)}
            onToggleCollapse={() => {
              toggleStageCollapse(1);
              handleFormChange();
            }}
            onFormChange={handleFormChange}
          />

          <SafetyStage
            form={form}
            updateForm={onUpdateForm}
            collapsed={collapsedStages.has(2)}
            onToggleCollapse={() => {
              toggleStageCollapse(2);
              handleFormChange();
            }}
            onFormChange={handleFormChange}
          />

          <SynthesisStage
            form={form}
            updateForm={onUpdateForm}
            collapsed={collapsedStages.has(3)}
            onToggleCollapse={() => {
              toggleStageCollapse(3);
              handleFormChange();
            }}
            onFormChange={handleFormChange}
          />

          <ClinicalPathwayPanel
            suggestions={suggestions}
            onNavigate={onNavigate}
            diagnosis={form.diagnosis}
            form={form}
            onApplyToForm={onUpdateForm}
            onScoreChange={onScoreChange}
          />

          <PlanStage
            form={form}
            updateForm={onUpdateForm}
            collapsed={collapsedStages.has(4)}
            onToggleCollapse={() => {
              toggleStageCollapse(4);
              handleFormChange();
            }}
            onFormChange={handleFormChange}
          />

          {procedureBranchActive && (
            <ProcedureStage
              form={form}
              updateForm={onUpdateForm}
              collapsed={collapsedStages.has(5)}
              onToggleCollapse={() => {
                toggleStageCollapse(5);
                handleFormChange();
              }}
              onFormChange={handleFormChange}
            />
          )}

          <ClosingStage
            form={form}
            updateForm={onUpdateForm}
            procedureBranchActive={procedureBranchActive}
            collapsed={collapsedStages.has(6)}
            onToggleCollapse={() => {
              toggleStageCollapse(6);
              handleFormChange();
            }}
            onFormChange={handleFormChange}
          />

            <label className="field field-span-2">
              <span>Observações</span>
              <textarea
                rows={3}
                placeholder="Orientações adicionais, retorno, observações livres"
                value={form.notes}
                onChange={(event) => { onUpdateForm('notes', event.target.value); handleFormChange(); }}
                aria-label="Observações adicionais do atendimento"
              />
              <div className="textarea-char-count">{form.notes.length} caracteres</div>
            </label>
          </div>
        </article>
      </>
      )}

      {/* AI Chat Panel */}
      <AIChatPanel
        form={form}
        historyItems={historyItems}
        isOpen={showAIChat}
        onClose={() => setShowAIChat(false)}
        onOpenSettings={() => { setShowAIChat(false); setShowAISettings(true); }}
      />

      {/* AI Settings Modal */}
      <AISettingsModal
        isOpen={showAISettings}
        onClose={() => setShowAISettings(false)}
        onSave={(cfg) => { setAIConfig(cfg); setShowAISettings(false); setShowAIChat(true); }}
        initialConfig={aiConfig}
      />
    </section>
  );
}
