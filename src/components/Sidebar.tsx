import { memo, useEffect, useRef } from 'react';
import { type SectionKey, shellSections } from '../types';

interface SidebarProps {
  tone: 'core' | 'support';
  activeSection: SectionKey;
  historyCount: number;
  patientsCount: number;
  instrumentosCount: number;
  onSetActiveSection: (section: SectionKey) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar = memo(function Sidebar({ tone, activeSection, historyCount, patientsCount, instrumentosCount, onSetActiveSection, isOpen = false, onClose }: SidebarProps) {
  const primaryShellSections = shellSections.filter((section) => section.group === 'core');
  const supportShellSections = shellSections.filter((section) => section.group === 'support');
  const sidebarRef = useRef<HTMLElement>(null);
  const focusableElementsRef = useRef<HTMLButtonElement[]>([]);

  // Focus trap and keyboard navigation
  useEffect(() => {
    if (!isOpen || !sidebarRef.current) return;

    // Collect all focusable elements in sidebar
    const focusableElements = sidebarRef.current.querySelectorAll(
      'button, [href], [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;
    focusableElementsRef.current = Array.from(focusableElements).filter(el => el.offsetParent !== null) as HTMLButtonElement[];

    // Focus first element when sidebar opens
    if (focusableElementsRef.current.length > 0) {
      focusableElementsRef.current[0].focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
        return;
      }

      if (e.key === 'Tab' && focusableElementsRef.current.length > 0) {
        const currentIndex = focusableElementsRef.current.indexOf(document.activeElement as HTMLButtonElement);

        if (e.shiftKey) {
          // Shift+Tab on first element wraps to last
          if (currentIndex <= 0) {
            e.preventDefault();
            focusableElementsRef.current[focusableElementsRef.current.length - 1].focus();
          }
        } else {
          // Tab on last element wraps to first
          if (currentIndex === focusableElementsRef.current.length - 1) {
            e.preventDefault();
            focusableElementsRef.current[0].focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} role="presentation" />}
      <aside
        ref={sidebarRef}
        className={`card shell-sidebar shell-sidebar-${tone} shell-sidebar-compact ${isOpen ? 'sidebar-open' : ''}`}
        role="dialog"
        aria-modal={isOpen}
        aria-label="Menu de navegação"
      >
      <button
        className="sidebar-close-btn"
        onClick={onClose}
        type="button"
        aria-label="Fechar menu"
        title="Fechar"
      >
        ✕
      </button>
      <nav className="sidebar-nav" aria-label="Núcleo clínico" role="menu">
        {primaryShellSections.map((section) => (
          <button
            key={section.key}
            className={activeSection === section.key ? 'sidebar-link active' : 'sidebar-link'}
            type="button"
            onClick={() => {
              onSetActiveSection(section.key);
              if (isOpen && onClose) onClose();
            }}
            aria-current={activeSection === section.key ? 'page' : undefined}
          >
            <span className="sidebar-link-icon" aria-hidden="true">{section.icon}</span>
            <span className="sidebar-link-title">{section.label}</span>
            {section.key === 'instrumentos' && instrumentosCount > 0 && (
              <span className="sidebar-link-badge">{instrumentosCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-separator">
        <span className="sidebar-separator-label">Apoio</span>
      </div>

      <nav className="sidebar-nav" aria-label="Apoio local" role="menu">
        {supportShellSections.map((section) => (
          <button
            key={section.key}
            className={
              activeSection === section.key ? 'sidebar-link sidebar-link-support active' : 'sidebar-link sidebar-link-support'
            }
            type="button"
            onClick={() => {
              onSetActiveSection(section.key);
              if (isOpen && onClose) onClose();
            }}
            aria-current={activeSection === section.key ? 'page' : undefined}
          >
            <span className="sidebar-link-icon" aria-hidden="true">{section.icon}</span>
            <span className="sidebar-link-title">{section.label}</span>
            {section.key === 'historico' && historyCount > 0 && (
              <span className="sidebar-link-badge">{historyCount}</span>
            )}
            {section.key === 'pacientes' && patientsCount > 0 && (
              <span className="sidebar-link-badge">{patientsCount}</span>
            )}
          </button>
        ))}
      </nav>
    </aside>
    </>
  );
});
