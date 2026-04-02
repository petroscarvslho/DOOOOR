import { type Templates } from '../types';

interface TemplatesCardProps {
  templates: Templates;
  onUpdateTemplate: <K extends keyof Templates>(field: K, value: Templates[K]) => void;
}

export function TemplatesCard({ templates, onUpdateTemplate }: TemplatesCardProps) {
  return (
    <article className="card support-card">
      <div className="card-header">
        <div>
          <p className="card-kicker">Modelos</p>
          <h2>Textos editáveis</h2>
          <p className="card-meta">Exame, conduta e carimbo.</p>
        </div>
        <span className="pill subtle">Salvos localmente</span>
      </div>


      <div className="stacked-fields template-list">
        <label className="field template-field template-utility-field">
          <span className="template-label">Exame físico normal</span>
          <textarea
            rows={4}
            maxLength={2000}
            placeholder="Texto padrão para exame físico sem alterações"
            value={templates.normalExam}
            onChange={(event) => onUpdateTemplate('normalExam', event.target.value)}
            aria-label="Template de exame físico normal"
          />
          <small className="textarea-char-count">{templates.normalExam.length}/2000</small>
        </label>

        <label className="field template-field template-utility-field">
          <span className="template-label">Exame físico alterado</span>
          <textarea
            rows={4}
            maxLength={2000}
            placeholder="Texto padrão para exame físico com achados alterados"
            value={templates.alteredExam}
            onChange={(event) => onUpdateTemplate('alteredExam', event.target.value)}
            aria-label="Template de exame físico alterado"
          />
          <small className="textarea-char-count">{templates.alteredExam.length}/2000</small>
        </label>

        <label className="field template-field template-utility-field">
          <span className="template-label">Conduta padrão</span>
          <textarea
            rows={4}
            maxLength={2000}
            placeholder="Conduta padrão quando o campo não for preenchido"
            value={templates.defaultConduct}
            onChange={(event) => onUpdateTemplate('defaultConduct', event.target.value)}
            aria-label="Template de conduta padrão"
          />
          <small className="textarea-char-count">{templates.defaultConduct.length}/2000</small>
        </label>

        <label className="field template-field template-utility-field">
          <span className="template-label">Carimbo</span>
          <textarea
            rows={5}
            maxLength={2000}
            placeholder="Assinatura/carimbo do profissional"
            value={templates.stamp}
            onChange={(event) => onUpdateTemplate('stamp', event.target.value)}
            aria-label="Template de carimbo/assinatura"
          />
          <small className="textarea-char-count">{templates.stamp.length}/2000</small>
        </label>
      </div>
    </article>
  );
}

export default TemplatesCard;
