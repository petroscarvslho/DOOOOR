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
      {content}
    </section>
  );
}
