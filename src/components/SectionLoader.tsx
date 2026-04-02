interface SectionLoaderProps {
  label?: string;
}

export function SectionLoader({ label = 'Carregando...' }: SectionLoaderProps) {
  return (
    <div className="section-loader" role="status" aria-live="polite">
      <div className="section-loader-spinner" aria-hidden="true">
        <div className="section-loader-dot" />
        <div className="section-loader-dot" />
        <div className="section-loader-dot" />
      </div>
      <span className="section-loader-label">{label}</span>
    </div>
  );
}
