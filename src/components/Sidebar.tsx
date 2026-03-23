import { type SectionKey, shellSections } from '../types';

interface SidebarProps {
  tone: 'core' | 'support';
  activeSection: SectionKey;
  onSetActiveSection: (section: SectionKey) => void;
}

export function Sidebar({ tone, activeSection, onSetActiveSection }: SidebarProps) {
  const primaryShellSections = shellSections.filter((section) => section.group === 'core');
  const supportShellSections = shellSections.filter((section) => section.group === 'support');

  return (
    <aside className={`card shell-sidebar shell-sidebar-${tone} shell-sidebar-compact`}>
      <nav className="sidebar-nav" aria-label="Núcleo clínico">
        {primaryShellSections.map((section) => (
          <button
            key={section.key}
            className={activeSection === section.key ? 'sidebar-link active' : 'sidebar-link'}
            type="button"
            onClick={() => onSetActiveSection(section.key)}
          >
            <span className="sidebar-link-title">{section.label}</span>
          </button>
        ))}
      </nav>

      <hr className="sidebar-divider" />

      <nav className="sidebar-nav" aria-label="Apoio local">
        {supportShellSections.map((section) => (
          <button
            key={section.key}
            className={
              activeSection === section.key ? 'sidebar-link sidebar-link-support active' : 'sidebar-link sidebar-link-support'
            }
            type="button"
            onClick={() => onSetActiveSection(section.key)}
          >
            <span className="sidebar-link-title">{section.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
