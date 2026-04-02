// ── CID-10 Database for Pain Clinic ──────────────────────────
// Curated list of ~100 most relevant CID-10 codes for pain clinic
// Organized by category for clinical relevance

export interface CID10Entry {
  code: string;
  description: string;
  category: string;
}

export const cid10Data: CID10Entry[] = [
  // ── DOR (Dor não classificada) ──────────────────────
  { code: 'R52.0', description: 'Dor aguda', category: 'Dor' },
  { code: 'R52.1', description: 'Dor crônica intratável', category: 'Dor' },
  { code: 'R52.2', description: 'Outra dor crônica', category: 'Dor' },
  { code: 'R52.9', description: 'Dor não especificada', category: 'Dor' },
  { code: 'G89.1', description: 'Dor aguda', category: 'Dor' },
  { code: 'G89.21', description: 'Dor crônica de origem não maligna', category: 'Dor' },
  { code: 'G89.29', description: 'Outra dor crônica', category: 'Dor' },
  { code: 'G89.4', description: 'Dor crônica (padrão antigo)', category: 'Dor' },

  // ── COLUNA LOMBAR ──────────────────────────────────
  { code: 'M54.4', description: 'Lumbago com ciática', category: 'Coluna Lombar' },
  { code: 'M54.5', description: 'Dor lombar baixa', category: 'Coluna Lombar' },
  { code: 'M54.6', description: 'Dor em torácia', category: 'Coluna' },
  { code: 'M54.16', description: 'Radiculopatia lombar', category: 'Coluna Lombar' },
  { code: 'M54.17', description: 'Radiculopatia lombossacra', category: 'Coluna Lombar' },
  { code: 'M47.816', description: 'Espondilose lombar com radiculopatia', category: 'Coluna Lombar' },
  { code: 'M47.817', description: 'Espondilose lombossacra com radiculopatia', category: 'Coluna Lombar' },
  { code: 'M51.16', description: 'Hérnia disco lombar com radiculopatia', category: 'Coluna Lombar' },
  { code: 'M51.17', description: 'Hérnia disco lombossacra com radiculopatia', category: 'Coluna Lombar' },
  { code: 'M48.06', description: 'Estenose espinhal lombar', category: 'Coluna Lombar' },
  { code: 'M53.2X6', description: 'Instabilidade espinhal lombar', category: 'Coluna Lombar' },
  { code: 'M53.3', description: 'Síndrome sacrococcígea', category: 'Coluna Lombar' },

  // ── COLUNA CERVICAL ────────────────────────────────
  { code: 'M54.2', description: 'Cervicalgia', category: 'Coluna Cervical' },
  { code: 'M54.12', description: 'Radiculopatia cervical', category: 'Coluna Cervical' },
  { code: 'M50.12', description: 'Hérnia disco cervical com radiculopatia', category: 'Coluna Cervical' },
  { code: 'M47.812', description: 'Espondilose cervical com radiculopatia', category: 'Coluna Cervical' },
  { code: 'M48.02', description: 'Estenose espinhal cervical', category: 'Coluna Cervical' },
  { code: 'M50.0', description: 'Cervicalgia relacionada a disco intervertebral', category: 'Coluna Cervical' },

  // ── ARTICULAÇÕES ──────────────────────────────────
  { code: 'M17.9', description: 'Gonartrose não especificada', category: 'Articular' },
  { code: 'M17.11', description: 'Gonartrose primária unilateral', category: 'Articular' },
  { code: 'M16.9', description: 'Coxartrose não especificada', category: 'Articular' },
  { code: 'M16.11', description: 'Coxartrose primária unilateral', category: 'Articular' },
  { code: 'M19.011', description: 'Osteoartrite primária ombro', category: 'Articular' },
  { code: 'M25.5', description: 'Dor articular', category: 'Articular' },

  // ── OMBRO ──────────────────────────────────────────
  { code: 'M75.10', description: 'Síndrome do manguito rotador', category: 'Ombro' },
  { code: 'M75.4', description: 'Síndrome do impacto do ombro', category: 'Ombro' },
  { code: 'M75.40', description: 'Síndrome do impacto ombro não especificado', category: 'Ombro' },
  { code: 'M75.41', description: 'Síndrome do impacto ombro direito', category: 'Ombro' },
  { code: 'M75.42', description: 'Síndrome do impacto ombro esquerdo', category: 'Ombro' },
  { code: 'M75.0', description: 'Capsulite adesiva (ombro congelado)', category: 'Ombro' },
  { code: 'M75.2', description: 'Bicipite tendinite', category: 'Ombro' },
  { code: 'M75.3', description: 'Tendinite e tenossinovite calcárea ombro', category: 'Ombro' },

  // ── JOELHO ─────────────────────────────────────────
  { code: 'M76.5', description: 'Tendinite patelar', category: 'Joelho' },
  { code: 'M25.56', description: 'Dor articular joelho', category: 'Joelho' },
  { code: 'M76.4', description: 'Síndrome de fricção banda iliotibial', category: 'Joelho' },

  // ── COTOVELO ───────────────────────────────────────
  { code: 'M77.10', description: 'Epicondilite lateral (cotovelo de tenista)', category: 'Cotovelo' },
  { code: 'M77.00', description: 'Epicondilite medial (cotovelo de golfista)', category: 'Cotovelo' },
  { code: 'M77.2', description: 'Entesopatia do cotovelo não especificada', category: 'Cotovelo' },

  // ── PUNHO E MÃO ────────────────────────────────────
  { code: 'M65.4', description: 'Tenossinovite de De Quervain', category: 'Mão e Punho' },
  { code: 'G56.0', description: 'Síndrome do túnel do carpo', category: 'Mão e Punho' },
  { code: 'M79.3', description: 'Mialgia mão e punho', category: 'Mão e Punho' },
  { code: 'M25.51', description: 'Dor articular mão', category: 'Mão e Punho' },
  { code: 'M19.041', description: 'Osteoartrite primária mão', category: 'Mão e Punho' },

  // ── QUADRIL E SACROÍLÍACA ──────────────────────────
  { code: 'M46.1', description: 'Sacroileíte', category: 'Quadril' },
  { code: 'M25.55', description: 'Dor articular quadril', category: 'Quadril' },
  { code: 'M76.0', description: 'Síndrome da banda iliotibial', category: 'Quadril' },

  // ── PÉ E TORNOZELO ─────────────────────────────────
  { code: 'M72.2', description: 'Fibromatose plantar', category: 'Pé e Tornozelo' },
  { code: 'M77.3', description: 'Calcanhite (esporão de calcâneo)', category: 'Pé e Tornozelo' },
  { code: 'M76.6', description: 'Tendinite aquiliana', category: 'Pé e Tornozelo' },
  { code: 'M25.57', description: 'Dor articular tornozelo/pé', category: 'Pé e Tornozelo' },
  { code: 'G57.0', description: 'Síndrome do túnel do tarso', category: 'Pé e Tornozelo' },

  // ── NEUROPÁTICA ────────────────────────────────────
  { code: 'G50.0', description: 'Neuralgia do trigêmeo', category: 'Neuropática' },
  { code: 'G51.11', description: 'Neuralgia pós-herpética (oftálmica)', category: 'Neuropática' },
  { code: 'G53.0', description: 'Neuralgia pós-herpética', category: 'Neuropática' },
  { code: 'B02.29', description: 'Herpes zóster com complicações SNC', category: 'Neuropática' },
  { code: 'G60.9', description: 'Neuropatia hereditária idiopática', category: 'Neuropática' },
  { code: 'G62.9', description: 'Polineuropatia não especificada', category: 'Neuropática' },
  { code: 'G62.0', description: 'Polineuropatia alcoólica', category: 'Neuropática' },
  { code: 'G63.2', description: 'Neuropatia diabética', category: 'Neuropática' },
  { code: 'G57.10', description: 'Meralgia parestésica', category: 'Neuropática' },
  { code: 'G56.4', description: 'Síndrome do canal de Guyon', category: 'Neuropática' },
  { code: 'G56.3', description: 'Síndrome do nervo radial', category: 'Neuropática' },
  { code: 'G56.2', description: 'Síndrome do nervo ulnar', category: 'Neuropática' },
  { code: 'G56.8', description: 'Outras mononeuropatias membro superior', category: 'Neuropática' },

  // ── SÍNDROME DO DESCONFORTO REGIONAL COMPLEXO (CRPS) ──
  { code: 'G90.50', description: 'CRPS tipo I não especificado', category: 'Neuropática' },
  { code: 'G90.51', description: 'CRPS tipo I membro superior', category: 'Neuropática' },
  { code: 'G90.52', description: 'CRPS tipo I membro inferior', category: 'Neuropática' },
  { code: 'G90.59', description: 'CRPS tipo I outra localização', category: 'Neuropática' },
  { code: 'G90.60', description: 'CRPS tipo II não especificado', category: 'Neuropática' },
  { code: 'G90.61', description: 'CRPS tipo II membro superior', category: 'Neuropática' },
  { code: 'G90.62', description: 'CRPS tipo II membro inferior', category: 'Neuropática' },

  // ── CEFALEIA ───────────────────────────────────────
  { code: 'G43.909', description: 'Migrânea sem aura não especificada', category: 'Cefaleia' },
  { code: 'G43.1', description: 'Migrânea com aura', category: 'Cefaleia' },
  { code: 'G43.A0', description: 'Migrânea crônica sem aura', category: 'Cefaleia' },
  { code: 'G44.0', description: 'Cefaleia em salvas', category: 'Cefaleia' },
  { code: 'G44.209', description: 'Cefaleia tensional episódica', category: 'Cefaleia' },
  { code: 'G44.229', description: 'Cefaleia tensional crônica', category: 'Cefaleia' },
  { code: 'G44.51', description: 'Hemicrania contínua', category: 'Cefaleia' },
  { code: 'G44.52', description: 'Hemicrania paroxística', category: 'Cefaleia' },
  { code: 'G44.41', description: 'Cefaleia por uso excessivo de medicamentos', category: 'Cefaleia' },
  { code: 'G93.1', description: 'Anoxia cerebral', category: 'Cefaleia' },

  // ── FIBROMIALGIA E NOCIPLÁSTICA ────────────────────
  { code: 'M79.7', description: 'Fibromialgia', category: 'Nociplástica' },
  { code: 'M79.1', description: 'Mialgia', category: 'Nociplástica' },
  { code: 'M79.3', description: 'Paniculite não especificada', category: 'Nociplástica' },
  { code: 'R06.02', description: 'Dispneia ao repouso (associado síndrome nociplástica)', category: 'Nociplástica' },

  // ── DOR PÓS-OPERATÓRIA ────────────────────────────
  { code: 'G89.18', description: 'Dor pós-procedimento aguda', category: 'Pós-operatória' },
  { code: 'G89.28', description: 'Dor pós-procedimento crônica', category: 'Pós-operatória' },
  { code: 'M96.1', description: 'Síndrome pós-laminectomia', category: 'Pós-operatória' },

  // ── DOR ONCOLÓGICA ─────────────────────────────────
  { code: 'G89.3', description: 'Dor neoplásica', category: 'Oncológica' },

  // ── MUSCULAR ───────────────────────────────────────
  { code: 'M62.838', description: 'Espasmo muscular', category: 'Muscular' },
  { code: 'M79.11', description: 'Mialgia ombro', category: 'Muscular' },
  { code: 'M79.12', description: 'Mialgia braço', category: 'Muscular' },
  { code: 'M79.14', description: 'Mialgia mão', category: 'Muscular' },
  { code: 'M79.13', description: 'Mialgia antebraço', category: 'Muscular' },
  { code: 'M79.2', description: 'Neuralgia e neurite não especificada', category: 'Muscular' },

  // ── OUTROS ─────────────────────────────────────────
  { code: 'M79.0', description: 'Reumatismo não especificado', category: 'Outros' },
  { code: 'M79.6', description: 'Tendinite e tenossinovite não especificada', category: 'Outros' },
  { code: 'M79.8', description: 'Outra afecção especificada dos tecidos moles', category: 'Outros' },
  { code: 'F41.1', description: 'Transtorno de ansiedade generalizado (associado à dor)', category: 'Outros' },
  { code: 'F32.9', description: 'Episódio depressivo não especificado (associado à dor)', category: 'Outros' },
];
