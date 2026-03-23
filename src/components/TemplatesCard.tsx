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
          <p className="card-meta">Ajuste exame, conduta e carimbo sem mexer em código.</p>
        </div>
        <span className="pill subtle">Salvos localmente</span>
      </div>

      <p className="history-copy support-copy">
        Textos base usados no atendimento atual e na impressão final.
      </p>

      <p className="support-surface-note">Edite apenas o que sustenta a saída do caso. Estes textos apoiam o fechamento, mas não conduzem o atendimento.</p>

      <div className="stacked-fields template-list">
        <label className="field template-field template-utility-field">
          <span>Exame físico normal</span>
          <textarea
            rows={4}
            value={templates.normalExam}
            onChange={(event) => onUpdateTemplate('normalExam', event.target.value)}
          />
        </label>

        <label className="field template-field template-utility-field">
          <span>Exame físico alterado</span>
          <textarea
            rows={4}
            value={templates.alteredExam}
            onChange={(event) => onUpdateTemplate('alteredExam', event.target.value)}
          />
        </label>

        <label className="field template-field template-utility-field">
          <span>Conduta padrão</span>
          <textarea
            rows={4}
            value={templates.defaultConduct}
            onChange={(event) => onUpdateTemplate('defaultConduct', event.target.value)}
          />
        </label>

        <label className="field template-field template-utility-field">
          <span>Carimbo</span>
          <textarea
            rows={5}
            value={templates.stamp}
            onChange={(event) => onUpdateTemplate('stamp', event.target.value)}
          />
        </label>
      </div>
    </article>
  );
}
