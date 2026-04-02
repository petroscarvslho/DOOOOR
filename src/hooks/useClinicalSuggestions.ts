import { useMemo, useState, useEffect } from 'react';
import type { AttendanceForm } from '../types';
import type { Protocol } from '../data/protocolos';
import type { Dose } from '../data/doses';
import type { Bloqueio } from '../data/bloqueios';
import type { ClinicalInstrument } from '../data/instrumentos';
import type { Referencia } from '../data/referencia';

// ── Lazy-load clinical data ────────────────────────────────

interface ClinicalData {
  protocolos: Protocol[];
  doses: Dose[];
  bloqueios: Bloqueio[];
  instrumentos: ClinicalInstrument[];
  referencia: Referencia[];
}

// Module-level cache — data loads once, shared across all hook instances
let cachedData: ClinicalData | null = null;
let loadPromise: Promise<ClinicalData> | null = null;

function loadClinicalData(): Promise<ClinicalData> {
  if (cachedData) return Promise.resolve(cachedData);
  if (loadPromise) return loadPromise;
  loadPromise = Promise.all([
    import('../data/protocolos'),
    import('../data/doses'),
    import('../data/bloqueios'),
    import('../data/instrumentos'),
    import('../data/referencia'),
  ]).then(([p, d, b, i, r]) => {
    cachedData = {
      protocolos: p.protocolosData,
      doses: d.dosesData,
      bloqueios: b.bloqueiosData,
      instrumentos: i.instrumentosData,
      referencia: r.referenciaData,
    };
    return cachedData;
  });
  return loadPromise;
}


// ── Types ──────────────────────────────────────────────────

export type SuggestionType = 'protocolo' | 'dose' | 'bloqueio' | 'instrumento' | 'redFlag' | 'referencia';

export interface ClinicalSuggestion {
  type: SuggestionType;
  id: string;
  title: string;
  reason: string; // why it was suggested
  detail?: string; // one-line summary
  priority: number; // 0 = highest
}

// ── Keyword extraction ─────────────────────────────────────

const STOPWORDS = new Set([
  'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas',
  'com', 'sem', 'por', 'para', 'que', 'não', 'sim', 'ou', 'um', 'uma',
  'ao', 'os', 'as', 'se', 'mais', 'muito', 'sua', 'seu', 'ele', 'ela',
  'ser', 'ter', 'foi', 'são', 'tem', 'está', 'há', 'já', 'ano', 'anos',
  'mês', 'meses', 'dia', 'dias', 'paciente', 'dor', 'crônica', 'aguda',
]);

function extractKeywords(text: string): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents for matching
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3 && !STOPWORDS.has(w));
}

function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function matchScore(keywords: string[], targetText: string): number {
  if (keywords.length === 0) return 0;
  const normalized = normalizeForSearch(targetText);
  let hits = 0;
  for (const kw of keywords) {
    if (normalized.includes(kw)) hits++;
  }
  return hits;
}

// ── Clinical context aliases ───────────────────────────────
// Maps common clinical terms to broader search terms

const CLINICAL_ALIASES: Record<string, string[]> = {
  // Regions → related terms
  'lombar': ['coluna', 'lombalgia', 'lombociatalgia', 'faceta', 'radiculopatia', 'hernia', 'sacroiliaca'],
  'cervical': ['cervicalgia', 'coluna', 'faceta', 'radiculopatia', 'mielopatia'],
  'ombro': ['manguito', 'subacromial', 'impingement', 'rotador', 'bursite', 'supraespinoso', 'tendinite'],
  'joelho': ['osteoartrite', 'gonartrose', 'articular', 'viscossuplementacao', 'menisco'],
  'cabeca': ['cefaleia', 'enxaqueca', 'migranea', 'salvas', 'tensional', 'occipital'],
  'cefaleia': ['enxaqueca', 'migranea', 'salvas', 'tensional', 'triptano', 'profilaxia', 'occipital'],
  'enxaqueca': ['cefaleia', 'migranea', 'triptano', 'profilaxia', 'aura'],
  'sacroiliaca': ['lombar', 'laslett', 'gluteo', 'pelvica', 'sacro'],
  'cotovelo': ['epicondilite', 'lateral', 'medial', 'tendinite', 'tendinopatia'],
  'punho': ['tunel', 'carpal', 'mediano', 'tendinite'],
  'occipital': ['cefaleia', 'cervical', 'neuralgia', 'arnold'],

  // Conditions → related terms
  'neuropatica': ['neuropatia', 'dn4', 'pregabalina', 'gabapentina', 'duloxetina', 'amitriptilina'],
  'neuropatia': ['neuropatica', 'dn4', 'pregabalina', 'gabapentina', 'duloxetina'],
  'fibromialgia': ['nociplastica', 'central', 'csi', 'duloxetina', 'pregabalina', 'exercicio'],
  'miofascial': ['trigger', 'gatilho', 'muscular', 'tensional', 'ponto'],
  'trigger': ['miofascial', 'gatilho', 'ponto', 'muscular'],
  'radiculopatia': ['ciatica', 'hernia', 'epidural', 'transforaminal', 'lasegue'],
  'hernia': ['disco', 'radiculopatia', 'ciatica', 'epidural'],
  'artrite': ['articular', 'reumatoide', 'osteoartrite', 'inflamatorio'],
  'osteoartrite': ['artrose', 'degenerativo', 'articular', 'joelho', 'quadril'],
  'tendinite': ['tendinopatia', 'tendao', 'ombro', 'cotovelo', 'punho'],
  'crps': ['complexa', 'budapest', 'sudeck', 'algodistrofia'],
  'oncologica': ['cancer', 'oncologico', 'opioide', 'metadona', 'paliativo'],
  'posherpetica': ['herpes', 'zoster', 'neuralgia', 'neuropatica'],
  'trigeminal': ['neuralgia', 'facial', 'carbamazepina', 'trigemeo'],

  // Procedures
  'bloqueio': ['procedimento', 'procedimental', 'infiltracao', 'agulha', 'guiado'],
  'infiltracao': ['bloqueio', 'procedimento', 'injecao', 'articular'],
  'procedimental': ['bloqueio', 'infiltracao', 'procedimento', 'tecnica'],
};

function expandKeywords(keywords: string[]): string[] {
  const expanded = new Set(keywords);
  for (const kw of keywords) {
    const aliases = CLINICAL_ALIASES[kw];
    if (aliases) {
      for (const alias of aliases) {
        expanded.add(alias);
      }
    }
  }
  return Array.from(expanded);
}

// ── Main hook ──────────────────────────────────────────────

export function useClinicalSuggestions(form: AttendanceForm): ClinicalSuggestion[] {
  const [data, setData] = useState<ClinicalData | null>(cachedData);

  useEffect(() => {
    if (!data) {
      loadClinicalData().then(loaded => setData(loaded));
    }
  }, [data]);

  return useMemo(() => {
    if (!data) return [];

    // Collect all relevant text from form
    const inputTexts = [
      form.chiefComplaint,
      form.mainHypothesis,
      form.syndromeOrTargetRegion,
      form.painPrimaryLocation,
      form.currentHistory,
      form.painCharacter,
      form.painRadiation,
      form.evolutionSummary,
    ].join(' ');

    const rawKeywords = extractKeywords(inputTexts);
    if (rawKeywords.length === 0) return [];

    const keywords = expandKeywords(rawKeywords);
    const suggestions: ClinicalSuggestion[] = [];

    // ── Match Protocols ──
    for (const proto of data.protocolos) {
      const searchable = [proto.titulo, proto.objetivo, proto.quandoUsar].join(' ');
      const score = matchScore(keywords, searchable);
      if (score >= 2) {
        suggestions.push({
          type: 'protocolo',
          id: proto.id,
          title: proto.titulo,
          reason: `Relacionado à hipótese clínica`,
          detail: proto.objetivo.length > 80 ? proto.objetivo.slice(0, 80) + '…' : proto.objetivo,
          priority: Math.max(0, 10 - score),
        });
      }
    }

    // ── Match Medications ──
    for (const dose of data.doses.filter(d => d && d.nome)) {
      const searchable = [dose.nome, dose.classe, dose.usos].join(' ');
      const score = matchScore(keywords, searchable);
      if (score >= 2) {
        suggestions.push({
          type: 'dose',
          id: dose.id,
          title: `${dose.nome} (${dose.classe})`,
          reason: dose.usos.length > 60 ? dose.usos.slice(0, 60) + '…' : dose.usos,
          detail: dose.doseResumo,
          priority: Math.max(0, 10 - score),
        });
      }
    }

    // ── Match Bloqueios ──
    if (form.careBranch === 'Procedimental' || inputTexts.toLowerCase().includes('bloqueio') || inputTexts.toLowerCase().includes('infiltra')) {
      for (const bloq of data.bloqueios) {
        const searchable = [bloq.titulo, bloq.regiao, bloq.indicacao].join(' ');
        const score = matchScore(keywords, searchable);
        if (score >= 2) {
          suggestions.push({
            type: 'bloqueio',
            id: bloq.id,
            title: bloq.titulo,
            reason: bloq.indicacao.length > 60 ? bloq.indicacao.slice(0, 60) + '…' : bloq.indicacao,
            detail: `${bloq.solucao} — ${bloq.volume}`,
            priority: Math.max(0, 10 - score),
          });
        }
      }
    }

    // ── Match Instruments ──
    for (const inst of data.instrumentos) {
      const searchable = [inst.nome, inst.nomeCompleto, inst.objetivo, inst.quandoAplicar].join(' ');
      const score = matchScore(keywords, searchable);
      if (score >= 2) {
        // Check if already scored
        const alreadyScored = form.instrumentScores?.[inst.id];
        suggestions.push({
          type: 'instrumento',
          id: inst.id,
          title: `${inst.nome}${alreadyScored ? ` (${alreadyScored.score}/${alreadyScored.max})` : ''}`,
          reason: inst.quandoAplicar.length > 60 ? inst.quandoAplicar.slice(0, 60) + '…' : inst.quandoAplicar,
          detail: alreadyScored ? 'Já aplicado' : 'Considerar aplicar',
          priority: alreadyScored ? 8 : Math.max(0, 10 - score),
        });
      }
    }

    // ── Match Red Flags ──
    const redFlagRefs = data.referencia.filter(r => r.categoria === 'redFlag');
    for (const ref of redFlagRefs) {
      const searchable = [ref.titulo, ...ref.itens].join(' ');
      const score = matchScore(keywords, searchable);
      if (score >= 2) {
        suggestions.push({
          type: 'redFlag',
          id: ref.id,
          title: ref.titulo,
          reason: ref.alertaDestaque || 'Verificar red flags relevantes',
          priority: 0, // red flags ALWAYS highest priority — safety first
        });
      }
    }

    // ── Always suggest DN4 if neuropathic suspicion ──
    const hasNeuropathicHint = keywords.some(k =>
      ['neuropat', 'queimacao', 'choque', 'formigamento', 'parestesia', 'dn4', 'lancinante'].some(n => k.includes(n))
    );
    if (hasNeuropathicHint) {
      const dn4Existing = suggestions.find(s => s.id === 'dn4');
      if (dn4Existing) {
        // DN4 already in suggestions from keyword matching — boost its priority to ensure it stays in top 12
        dn4Existing.priority = 1;
      } else {
        // DN4 not yet in suggestions — add it
        const dn4Scored = form.instrumentScores?.['dn4'];
        suggestions.push({
          type: 'instrumento',
          id: 'dn4',
          title: `DN4${dn4Scored ? ` (${dn4Scored.score}/${dn4Scored.max})` : ''}`,
          reason: 'Suspeita de componente neuropático detectada',
          detail: dn4Scored ? 'Já aplicado' : 'Aplicar DN4 para confirmar',
          priority: 1,
        });
      }
    }

    // ── Always suggest PHQ-9 if mood/psychological hints ──
    const hasPsychHint = keywords.some(k =>
      ['depressao', 'ansiedade', 'catastrofiz', 'humor', 'sono', 'insonia', 'psicossocial', 'phq'].some(n => k.includes(n))
    );
    if (hasPsychHint && !suggestions.some(s => s.id === 'phq9')) {
      const phq9Scored = form.instrumentScores?.['phq9'];
      suggestions.push({
        type: 'instrumento',
        id: 'phq9',
        title: `PHQ-9${phq9Scored ? ` (${phq9Scored.score}/${phq9Scored.max})` : ''}`,
        reason: 'Indicadores psicossociais detectados',
        detail: phq9Scored ? 'Já aplicado' : 'Rastrear depressão',
        priority: 2,
      });
    }

    // Sort by priority (lower = more important), then limit
    suggestions.sort((a, b) => a.priority - b.priority);

    // Deduplicate by id+type
    const seen = new Set<string>();
    const unique = suggestions.filter(s => {
      const key = `${s.type}:${s.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Cap at 12 suggestions max to stay discrete
    return unique.slice(0, 12);
  }, [
    data,
    form.chiefComplaint,
    form.mainHypothesis,
    form.syndromeOrTargetRegion,
    form.painPrimaryLocation,
    form.currentHistory,
    form.painCharacter,
    form.painRadiation,
    form.evolutionSummary,
    form.careBranch,
    form.instrumentScores,
  ]);
}
