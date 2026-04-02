import { memo, useEffect, useState } from 'react';
import type { AttendanceForm } from '../../types';
import type { ExameFisicoTemplate } from '../../data/exameFisico';
import { ExamGuidePanel } from '../ExamGuidePanel';

interface Props {
  form: AttendanceForm;
  updateForm: <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => void;
  updateScaleField: (field: 'painScore' | 'pegPainAverage' | 'pegEnjoyment' | 'pegGeneralActivity', value: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onFormChange?: () => void;
}

/* ── Chip selector (inline radio-like) ── */
function ChipSelect({ label, value, options, onChange, hints }: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  hints?: Record<string, string>;
}) {
  return (
    <div className="field chip-select-field">
      <span>{label}</span>
      <div className="chip-group">
        {options.map(opt => (
          <button
            key={opt}
            type="button"
            className={`chip ${value === opt ? 'chip-active' : ''}`}
            onClick={() => onChange(value === opt ? '' : opt)}
            title={hints?.[opt]}
          >
            {opt}
          </button>
        ))}
      </div>
      {value && hints?.[value] && (
        <p className="chip-hint">{hints[value]}</p>
      )}
    </div>
  );
}

export const PainStage = memo(function PainStage({ form, updateForm, updateScaleField, collapsed, onToggleCollapse, onFormChange }: Props) {
  const [examTemplates, setExamTemplates] = useState<ExameFisicoTemplate[]>([]);

  useEffect(() => {
    import('../../data/exameFisico').then(mod => setExamTemplates(mod.exameFisicoTemplates));
  }, []);

  const handleChange = <K extends keyof AttendanceForm>(key: K, value: AttendanceForm[K]) => {
    updateForm(key, value);
    onFormChange?.();
  };

  const handleScaleChange = (field: 'painScore' | 'pegPainAverage' | 'pegEnjoyment' | 'pegGeneralActivity', value: string) => {
    const numValue = parseInt(value, 10);
    const clampedValue = isNaN(numValue) ? '' : Math.max(0, Math.min(10, numValue)).toString();
    updateScaleField(field, clampedValue);
    onFormChange?.();
  };

  return (
    <section id="attendance-stage-pain" className="form-section form-stage stage-pain field-span-2">
      <button
        className="form-stage-headline stage-header-toggle cursor-pointer"
        onClick={onToggleCollapse}
        type="button"
        aria-expanded={!collapsed}
        aria-controls="stage-content-1"
      >
        <span className="form-stage-index">2</span>
        <div className="form-section-head form-section-head-copy">
          <p className="form-section-kicker">Dor atual</p>
          <h3>Dor e impacto funcional</h3>
        </div>
        <span className={`stage-collapse-indicator ${collapsed ? 'collapsed' : ''}`}>▼</span>
      </button>

      {!collapsed && (
        <div id="stage-content-1" className="pain-flow">

          {/* ── Queixa principal ── */}
          <label className="field field-required">
            <span>Queixa principal <abbr className="required-mark" title="Obrigatório">*</abbr></span>
            <input
              type="text"
              aria-required="true"
              placeholder="Ex: lombalgia com irradiação para membro inferior"
              value={form.chiefComplaint}
              onChange={(e) => handleChange('chiefComplaint', e.target.value)}
              required
            />
          </label>

          {/* ── Localização ── */}
          <label className="field">
            <span>Localização principal</span>
            <input
              type="text"
              placeholder="Ex: lombar, cervical, joelho direito"
              value={form.painPrimaryLocation}
              onChange={(e) => handleChange('painPrimaryLocation', e.target.value)}
            />
          </label>

          {/* ── Duração (chips) ── */}
          <ChipSelect
            label="Duração da dor"
            value={form.painDuration}
            options={['Horas a dias', 'Até 6 semanas', '6 a 12 semanas', 'Mais de 3 meses']}
            onChange={(v) => handleChange('painDuration', v)}
            hints={{
              'Horas a dias': 'Episódio agudo isolado — comum em dor pós-trauma recente, cólica, cefaleia episódica',
              'Até 6 semanas': 'Fase aguda — maioria resolve com tratamento adequado; avaliar causa e tratar precocemente',
              '6 a 12 semanas': 'Fase subaguda — janela crítica para prevenir cronificação; considerar abordagem multimodal',
              'Mais de 3 meses': 'Dor crônica (IASP) — provável sensibilização central; avaliar componentes psicossociais e funcionais',
            }}
          />

          {/* ── Classificação temporal (chips) ── */}
          <ChipSelect
            label="Classificação temporal"
            value={form.painTemporalClassification}
            options={['Aguda', 'Subaguda', 'Crônica', 'Agudização de dor crônica']}
            onChange={(v) => handleChange('painTemporalClassification', v)}
            hints={{
              'Aguda': '< 6 semanas — dor recente, geralmente com causa identificável e boa resposta ao tratamento',
              'Subaguda': '6–12 semanas — fase de transição; risco de cronificação se não tratada adequadamente',
              'Crônica': '> 3 meses — dor persistente, frequentemente com sensibilização central e impacto funcional',
              'Agudização de dor crônica': 'Piora aguda sobre quadro crônico prévio — investigar novo fator desencadeante',
            }}
          />

          {/* ── NRS + PEG (compactos, lado a lado) ── */}
          <div className="pain-scales-row">
            <div className="pain-nrs-block">
              <div className="field score-field score-field-nrs">
                <label>
                  <span>NRS</span>
                  <input type="number" min="0" max="10" step="1" placeholder="0–10"
                    value={form.painScore}
                    onChange={(e) => handleScaleChange('painScore', e.target.value)}
                  />
                </label>
                <small className="scale-hint">"Qual a intensidade da dor agora?"</small>
                <small className="field-hint">Escala 0–10</small>
              </div>
            </div>

            <fieldset className="pain-peg-group">
              <legend className="peg-legend">PEG <span className="peg-legend-sub">— impacto na última semana</span></legend>
              <div className="pain-peg-fields">
                <div className="field score-field">
                  <label>
                    <span>Dor média</span>
                    <input type="number" min="0" max="10" step="1" placeholder="0–10"
                      value={form.pegPainAverage}
                      onChange={(e) => handleScaleChange('pegPainAverage', e.target.value)}
                    />
                  </label>
                  <small className="scale-hint">"Dor média na semana?"</small>
                  <small className="field-hint">Escala 0–10</small>
                </div>
                <div className="field score-field">
                  <label>
                    <span>Prazer</span>
                    <input type="number" min="0" max="10" step="1" placeholder="0–10"
                      value={form.pegEnjoyment}
                      onChange={(e) => handleScaleChange('pegEnjoyment', e.target.value)}
                    />
                  </label>
                  <small className="scale-hint">"Interferiu no prazer?"</small>
                  <small className="field-hint">Escala 0–10</small>
                </div>
                <div className="field score-field">
                  <label>
                    <span>Atividades</span>
                    <input type="number" min="0" max="10" step="1" placeholder="0–10"
                      value={form.pegGeneralActivity}
                      onChange={(e) => handleScaleChange('pegGeneralActivity', e.target.value)}
                    />
                  </label>
                  <small className="scale-hint">"Interferiu nas atividades?"</small>
                  <small className="field-hint">Escala 0–10</small>
                </div>
              </div>
              {(() => {
                const vals = [form.pegPainAverage, form.pegEnjoyment, form.pegGeneralActivity];
                const filled = vals.filter(v => v !== '');
                if (filled.length === 3) {
                  const avg = filled.reduce((s, v) => s + parseFloat(v), 0) / 3;
                  return <div className="peg-score-result">PEG: <strong>{avg.toFixed(1)}</strong>/10</div>;
                }
                if (filled.length > 0) {
                  return <div className="peg-score-result peg-score-partial">Preencha os 3 para o PEG</div>;
                }
                return null;
              })()}
            </fieldset>
          </div>

          {/* ── Separador: Características ── */}
          <div className="pain-divider"><span>Características</span></div>

          <label className="field">
            <span>Fatores de piora / alívio</span>
            <input type="text"
              placeholder="Ex: piora ao sentar, melhora com repouso"
              value={form.painTriggerRelief}
              onChange={(e) => handleChange('painTriggerRelief', e.target.value)}
            />
          </label>

          <div className="pain-two-col">
            <label className="field">
              <span>Caráter da dor</span>
              <input type="text"
                placeholder="Ex: queimação, pontada, choque"
                value={form.painCharacter}
                onChange={(e) => handleChange('painCharacter', e.target.value)}
              />
            </label>
            <label className="field">
              <span>Irradiação</span>
              <input type="text"
                placeholder="Ex: glúteo, perna esquerda"
                value={form.painRadiation}
                onChange={(e) => handleChange('painRadiation', e.target.value)}
              />
            </label>
          </div>

          {/* ── Padrão temporal (chips) ── */}
          <ChipSelect
            label="Padrão temporal"
            value={form.painPattern}
            options={['Contínua', 'Intermitente', 'Em crises', 'Flutuante']}
            onChange={(v) => handleChange('painPattern', v)}
            hints={{
              'Contínua': 'Dor constante, sem períodos livres — presente o tempo todo, mesmo que varie de intensidade',
              'Intermitente': 'Episódios de dor com intervalos livres claros — vai e volta ao longo do dia/semana',
              'Em crises': 'Ataques intensos e distintos, com início e fim bem marcados (ex: enxaqueca, neuralgia do trigêmeo)',
              'Flutuante': 'Sempre presente, mas a intensidade varia muito ao longo do dia sem padrão previsível',
            }}
          />

          {/* ── Início do quadro (chips) ── */}
          <ChipSelect
            label="Início do quadro"
            value={form.painOnset}
            options={['Súbito', 'Progressivo', 'Após esforço ou trauma', 'Após procedimento ou cirurgia']}
            onChange={(v) => handleChange('painOnset', v)}
            hints={{
              'Súbito': 'Início agudo e bem definido — sugere evento vascular, trauma, ruptura ou compressão aguda',
              'Progressivo': 'Instalação gradual, piora ao longo de semanas/meses — comum em processos degenerativos e inflamatórios crônicos',
              'Após esforço ou trauma': 'Relação temporal clara com evento mecânico — importante para correlação causal e classificação',
              'Após procedimento ou cirurgia': 'Dor persistente após intervenção — considerar dor crônica pós-cirúrgica (critério IASP: ≥3 meses)',
            }}
          />

          <label className="field">
            <span>História clínica</span>
            <textarea
              rows={3}
              maxLength={2000}
              placeholder="Ex: paciente refere dor lombar há 3 meses com início progressivo, piora ao flexionar e ao sentar prolongado, parcial melhora com repouso e anti-inflamatório"
              value={form.currentHistory}
              onChange={(e) => handleChange('currentHistory', e.target.value)}
            />
          </label>

          {/* ── Separador: Exame físico ── */}
          <div className="pain-divider"><span>Exame físico</span></div>

          <div className="pain-exam-row">
            <fieldset className="field segmented-field">
              <legend>Modo</legend>
              <div className="segmented-control" role="group">
                <button
                  className={form.examMode === 'normal' ? 'segment active' : 'segment'}
                  type="button"
                  onClick={() => {
                    handleChange('examMode', 'normal');
                    if (form.examRegion) {
                      const tpl = examTemplates.find(t => t.id === form.examRegion);
                      if (tpl) handleChange('examDetails', tpl.normal);
                    }
                  }}
                  aria-pressed={form.examMode === 'normal'}
                >Normal</button>
                <button
                  className={form.examMode === 'alterado' ? 'segment active' : 'segment'}
                  type="button"
                  onClick={() => {
                    handleChange('examMode', 'alterado');
                    if (form.examRegion) {
                      const tpl = examTemplates.find(t => t.id === form.examRegion);
                      if (tpl) handleChange('examDetails', tpl.alterado);
                    }
                  }}
                  aria-pressed={form.examMode === 'alterado'}
                >Alterado</button>
              </div>
            </fieldset>

            <label className="field">
              <span>Região</span>
              <select
                value={form.examRegion}
                onChange={(e) => {
                  const regionId = e.target.value;
                  handleChange('examRegion', regionId);
                  if (regionId) {
                    const tpl = examTemplates.find(t => t.id === regionId);
                    if (tpl) {
                      handleChange('examDetails', form.examMode === 'normal' ? tpl.normal : tpl.alterado);
                    }
                  }
                }}
              >
                <option value="">Geral (template padrão)</option>
                {examTemplates.map(tpl => (
                  <option key={tpl.id} value={tpl.id}>{tpl.label} — {tpl.regiao}</option>
                ))}
              </select>
            </label>
          </div>

          {form.examRegion && (
            <ExamGuidePanel regionId={form.examRegion} />
          )}

          <label className="field">
            <span>Detalhes do exame físico</span>
            <textarea
              rows={5}
              maxLength={4000}
              placeholder="Template auto-preenchido conforme região. Edite livremente."
              value={form.examDetails}
              onChange={(e) => handleChange('examDetails', e.target.value)}
            />
          </label>

        </div>
      )}
    </section>
  );
});
