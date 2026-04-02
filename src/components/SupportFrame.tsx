import { memo, type ReactNode } from 'react';

interface SupportFrameProps {
  children: ReactNode;
}

export const SupportFrame = memo(function SupportFrame({ children }: SupportFrameProps) {
  return (
    <section className="section-stack">
      {children}
    </section>
  );
});
