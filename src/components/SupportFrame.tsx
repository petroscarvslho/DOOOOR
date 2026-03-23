import { type ReactNode } from 'react';

interface SupportFrameProps {
  title: string;
  copy: string;
  signal: string;
  content: ReactNode;
}

export function SupportFrame({ title, copy, signal, content }: SupportFrameProps) {
  return (
    <section className="section-stack section-stack-support">
      <article className="support-context-panel" aria-label="Contexto de apoio local">
        <div>
          <p className="support-context-kicker">Apoio local</p>
          <h2>{title}</h2>
          <p className="support-context-copy">{copy}</p>
        </div>
        <span className="support-context-pill">{signal}</span>
      </article>
      {content}
    </section>
  );
}
