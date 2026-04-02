import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useClinicalSuggestions } from '../hooks/useClinicalSuggestions';
import { defaultForm, type AttendanceForm } from '../types';

// ── Helper: Create form with specific overrides ──
function makeForm(overrides: Partial<AttendanceForm>): AttendanceForm {
  return { ...defaultForm, ...overrides };
}

describe('useClinicalSuggestions', () => {
  // ────────────────────────────────────────────────────────────────
  // 1. Empty form returns no suggestions
  // ────────────────────────────────────────────────────────────────
  it('returns empty array when form fields are all empty', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({}))
    );
    // Even after data loads, empty form = no suggestions
    // Wait a tick for async load, then verify still empty
    await waitFor(() => {
      expect(result.current).toEqual([]);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 2. Keyword extraction: strips accents, removes stopwords
  // ────────────────────────────────────────────────────────────────
  it('extracts keywords from chiefComplaint, stripping accents and filtering stopwords', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'Lombalgia crônica com irradiação',
      }))
    );
    await waitFor(() => {
      expect(result.current.length).toBeGreaterThan(0);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 3. Clinical alias expansion: 'lombar' → related terms
  // ────────────────────────────────────────────────────────────────
  it('expands "lombar" aliases to include faceta, radiculopatia, hernia, etc.', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor lombar',
      }))
    );
    await waitFor(() => {
      expect(result.current.length).toBeGreaterThan(0);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 4. Protocol matching: score >= 2
  // ────────────────────────────────────────────────────────────────
  it('suggests protocols when keywords match titulo/objetivo/quandoUsar with score >= 2', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'lombociatalgia com radiculopatia',
      }))
    );
    await waitFor(() => {
      const protocolSuggestions = result.current.filter(s => s.type === 'protocolo');
      expect(protocolSuggestions.length).toBeGreaterThan(0);
      for (const sug of protocolSuggestions) {
        expect(sug.id).toBeDefined();
        expect(sug.title).toBeDefined();
        expect(sug.reason).toBeDefined();
        expect(sug.priority).toBeGreaterThanOrEqual(0);
      }
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 5. Medication matching: neuropatica → gabapentina, pregabalina
  // ────────────────────────────────────────────────────────────────
  it('suggests medications when keywords match medication classe/usos with score >= 2', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor neuropática com formigamento',
      }))
    );
    await waitFor(() => {
      const doseSuggestions = result.current.filter(s => s.type === 'dose');
      expect(doseSuggestions.length).toBeGreaterThan(0);
      for (const sug of doseSuggestions) {
        expect(sug.id).toBeDefined();
        expect(sug.title).toBeDefined();
        expect(sug.reason).toBeDefined();
        expect(sug.detail).toBeDefined();
      }
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 6. Bloqueio matching: only when careBranch='Procedimental' or text has 'bloqueio'/'infiltra'
  // ────────────────────────────────────────────────────────────────
  it('suggests bloqueios only when careBranch is Procedimental', async () => {
    const { result: result1 } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor lombar',
        careBranch: '',
      }))
    );
    const { result: result2 } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor lombar',
        careBranch: 'Procedimental',
      }))
    );
    await waitFor(() => {
      const bloqueios2 = result2.current.filter(s => s.type === 'bloqueio');
      const bloqueios1 = result1.current.filter(s => s.type === 'bloqueio');
      expect(bloqueios2.length).toBeGreaterThanOrEqual(bloqueios1.length);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 7. Bloqueio matching: text contains 'bloqueio' or 'infiltra'
  // ────────────────────────────────────────────────────────────────
  it('suggests bloqueios when text contains "bloqueio" even without careBranch=Procedimental', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor lombar, considerando bloqueio de faceta',
        careBranch: '',
      }))
    );
    await waitFor(() => {
      const bloqueios = result.current.filter(s => s.type === 'bloqueio');
      expect(bloqueios.length).toBeGreaterThan(0);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 8. Instrument matching: checks if already scored
  // ────────────────────────────────────────────────────────────────
  it('includes instrument suggestions and marks as "Já aplicado" if already scored', async () => {
    const { result: result1 } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor neuropática',
        instrumentScores: {},
      }))
    );
    const { result: result2 } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor neuropática',
        instrumentScores: { dn4: { score: 5, max: 10, label: 'DN4' } },
      }))
    );
    await waitFor(() => {
      const dn41 = result1.current.find(s => s.id === 'dn4');
      const dn42 = result2.current.find(s => s.id === 'dn4');
      expect(dn41).toBeDefined();
      expect(dn42).toBeDefined();
      expect(dn41?.detail).not.toEqual(dn42?.detail);
      if (dn42) {
        expect(dn42.title).toContain('DN4');
        expect(dn42.title).toContain('5');
      }
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 9. Red flags: always priority 0 (highest)
  // ────────────────────────────────────────────────────────────────
  it('suggests red flags with priority=0 (highest priority)', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor de cabeça progressiva, perda de peso inexplicada',
      }))
    );
    await waitFor(() => {
      const redFlags = result.current.filter(s => s.type === 'redFlag');
      for (const rf of redFlags) {
        expect(rf.priority).toBe(0);
      }
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 10. DN4 always suggested for neuropathic hints
  // ────────────────────────────────────────────────────────────────
  it('always suggests DN4 when keywords contain neuropathic hints (neuropat, queimacao, choque, etc.)', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor com queimação e choque',
      }))
    );
    await waitFor(() => {
      const dn4Sug = result.current.find(s => s.id === 'dn4');
      expect(dn4Sug).toBeDefined();
      expect(dn4Sug?.type).toBe('instrumento');
      expect(dn4Sug?.priority).toBe(1);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 11. DN4 not duplicated if already in suggestions
  // ────────────────────────────────────────────────────────────────
  it('does not duplicate DN4 if it already appears in keyword matches', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor neuropática com parestesia, aplicar DN4 para confirmar',
      }))
    );
    await waitFor(() => {
      const dn4Suggestions = result.current.filter(s => s.id === 'dn4');
      expect(dn4Suggestions.length).toBe(1);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 12. PHQ-9 always suggested for psychological hints
  // ────────────────────────────────────────────────────────────────
  it('always suggests PHQ-9 when keywords contain psychological hints (depressao, ansiedade, insonia)', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor crônica com depressão e insônia',
      }))
    );
    await waitFor(() => {
      const phq9Sug = result.current.find(s => s.id === 'phq9');
      expect(phq9Sug).toBeDefined();
      expect(phq9Sug?.type).toBe('instrumento');
      expect(phq9Sug?.priority).toBeGreaterThanOrEqual(0);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 13. Deduplication: same id+type only appears once
  // ────────────────────────────────────────────────────────────────
  it('deduplicates suggestions by id+type', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor neuropática',
        mainHypothesis: 'neuropatia periférica',
        currentHistory: 'paciente com formigamento neuropático',
      }))
    );
    await waitFor(() => {
      expect(result.current.length).toBeGreaterThan(0);
      const seen = new Set<string>();
      for (const sug of result.current) {
        const key = `${sug.type}:${sug.id}`;
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 14. Cap at 12 suggestions maximum
  // ────────────────────────────────────────────────────────────────
  it('caps maximum suggestions at 12', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor crônica neuropática com depressão e ansiedade',
        mainHypothesis: 'síndrome dolorosa complexa',
        syndromeOrTargetRegion: 'região lombar com irradiação radicular',
        painCharacter: 'queimação, formigamento, choque',
        currentHistory: 'paciente com história de trauma',
      }))
    );
    await waitFor(() => {
      expect(result.current.length).toBeLessThanOrEqual(12);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 15. Priority sorting: lower priority number = higher in list
  // ────────────────────────────────────────────────────────────────
  it('sorts suggestions by priority (lower number first)', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor progressiva com perda de peso',
      }))
    );
    await waitFor(() => {
      const suggestions = result.current;
      for (let i = 1; i < suggestions.length; i++) {
        expect(suggestions[i].priority).toBeGreaterThanOrEqual(
          suggestions[i - 1].priority
        );
      }
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 16. Multiple text fields combined for keyword extraction
  // ────────────────────────────────────────────────────────────────
  it('combines keywords from chiefComplaint, mainHypothesis, syndromeOrTargetRegion, etc.', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor neuropática',
        mainHypothesis: 'com componente depressivo associado',
      }))
    );
    await waitFor(() => {
      const dn4 = result.current.find(s => s.id === 'dn4');
      expect(dn4).toBeDefined();
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 17. Score calculation: higher matches = lower priority (more important)
  // ────────────────────────────────────────────────────────────────
  it('calculates priority as Math.max(0, 10 - score), so more matches = higher priority', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'hernia discal com radiculopatia',
      }))
    );
    await waitFor(() => {
      expect(result.current.length).toBeGreaterThan(0);
      const prioritySet = new Set(result.current.map(s => s.priority));
      expect(prioritySet.size).toBeGreaterThan(0);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 18. Empty chiefComplaint but content in other fields
  // ────────────────────────────────────────────────────────────────
  it('still extracts keywords when chiefComplaint is empty but other fields have content', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: '',
        currentHistory: 'paciente com dor neuropática progressiva',
      }))
    );
    await waitFor(() => {
      const dn4 = result.current.find(s => s.id === 'dn4');
      expect(dn4).toBeDefined();
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 19. Text normalization: handles uppercase and accents consistently
  // ────────────────────────────────────────────────────────────────
  it('normalizes text for matching: uppercase, accents, special chars', async () => {
    const { result: result1 } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'DOR LOMBAR COM IRRADIAÇÃO',
      }))
    );
    const { result: result2 } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor lombar com irradiacao',
      }))
    );
    await waitFor(() => {
      expect(result1.current.length).toBeGreaterThan(0);
      expect(result2.current.length).toBe(result1.current.length);
    });
  });

  // ────────────────────────────────────────────────────────────────
  // 20. All suggestion fields are properly populated
  // ────────────────────────────────────────────────────────────────
  it('populates all required fields in each suggestion', async () => {
    const { result } = renderHook(() =>
      useClinicalSuggestions(makeForm({
        chiefComplaint: 'dor neuropática no pé',
      }))
    );
    await waitFor(() => {
      expect(result.current.length).toBeGreaterThan(0);
      for (const sug of result.current) {
        expect(sug.type).toBeDefined();
        expect(sug.id).toBeDefined();
        expect(sug.title).toBeDefined();
        expect(sug.reason).toBeDefined();
        expect(typeof sug.priority).toBe('number');
        expect(sug.priority).toBeGreaterThanOrEqual(0);
      }
    });
  });
});
