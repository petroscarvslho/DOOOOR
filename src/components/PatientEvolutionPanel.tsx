import { useState, useMemo } from 'react';
import type { SavedAttendance } from '../types';

interface PatientEvolutionPanelProps {
  historyItems: SavedAttendance[];
  patientName: string;
}

/* ── Helpers ─────────────────────────────────────────────── */

function parseScore(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function formatDateShort(dateStr: string): string {
  if (!dateStr) return '?';
  const parts = dateStr.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
  return dateStr;
}

function formatDateFull(dateStr: string): string {
  if (!dateStr) return '?';
  const parts = dateStr.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dateStr;
}

/** Build treatment summary from a saved attendance */
function extractTreatment(entry: SavedAttendance): string | null {
  const parts: string[] = [];
  const f = entry.form;

  if (f.careBranch) parts.push(f.careBranch);
  if (f.conduct?.trim()) {
    const short = f.conduct.trim().length > 80
      ? f.conduct.trim().slice(0, 80) + '…'
      : f.conduct.trim();
    parts.push(short);
  }
  if (f.procedureTarget?.trim()) parts.push(`Alvo: ${f.procedureTarget.trim()}`);
  if (f.procedureTechnique?.trim()) {
    const short = f.procedureTechnique.trim().length > 60
      ? f.procedureTechnique.trim().slice(0, 60) + '…'
      : f.procedureTechnique.trim();
    parts.push(short);
  }

  return parts.length > 0 ? parts.join(' · ') : null;
}

type ResponseLevel = 'melhora' | 'estavel' | 'piora' | 'sem-dados';

function classifyResponse(prev: number | null, current: number | null): ResponseLevel {
  if (prev === null || current === null) return 'sem-dados';
  const diff = current - prev;
  if (diff <= -2) return 'melhora';
  if (diff >= 2) return 'piora';
  return 'estavel';
}

/* ── SVG Mini Chart ──────────────────────────────────────── */

interface ChartPoint {
  date: string;
  nrs: number | null;
  pegAvg: number | null;
}

function MiniLineChart({ points }: { points: ChartPoint[] }) {
  const W = 320;
  const H = 140;
  const PAD_LEFT = 30;
  const PAD_RIGHT = 16;
  const PAD_TOP = 16;
  const PAD_BOTTOM = 28;

  const chartW = W - PAD_LEFT - PAD_RIGHT;
  const chartH = H - PAD_TOP - PAD_BOTTOM;

  const nrsPoints = points
    .map((p, i) => ({ i, v: p.nrs }))
    .filter((p): p is { i: number; v: number } => p.v !== null);

  const pegPoints = points
    .map((p, i) => ({ i, v: p.pegAvg }))
    .filter((p): p is { i: number; v: number } => p.v !== null);

  const maxX = Math.max(points.length - 1, 1);

  function x(idx: number) { return PAD_LEFT + (idx / maxX) * chartW; }
  function y(val: number) { return PAD_TOP + ((10 - val) / 10) * chartH; }

  function buildPath(pts: { i: number; v: number }[]): string {
    return pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="evolution-chart-svg"
      preserveAspectRatio="xMidYMid meet"
      aria-label="Gráfico de evolução NRS/PEG"
    >
      {/* Y-axis grid */}
      {[0, 2, 4, 6, 8, 10].map(v => (
        <g key={v}>
          <line
            x1={PAD_LEFT} y1={y(v)} x2={W - PAD_RIGHT} y2={y(v)}
            className="chart-grid-line"
          />
          <text x={PAD_LEFT - 6} y={y(v) + 4} className="chart-axis-label" textAnchor="end">
            {v}
          </text>
        </g>
      ))}

      {/* X-axis labels */}
      {points.map((p, i) => (
        <text key={i} x={x(i)} y={H - 4} className="chart-axis-label" textAnchor="middle">
          {formatDateShort(p.date)}
        </text>
      ))}

      {/* NRS line */}
      {nrsPoints.length > 1 && (
        <path d={buildPath(nrsPoints)} className="chart-line-nrs" fill="none" />
      )}
      {nrsPoints.map(p => (
        <circle key={`nrs-${p.i}`} cx={x(p.i)} cy={y(p.v)} r={4} className="chart-dot-nrs">
          <title>NRS: {p.v} — {formatDateShort(points[p.i].date)}</title>
        </circle>
      ))}

      {/* PEG line */}
      {pegPoints.length > 1 && (
        <path d={buildPath(pegPoints)} className="chart-line-peg" fill="none" />
      )}
      {pegPoints.map(p => (
        <circle key={`peg-${p.i}`} cx={x(p.i)} cy={y(p.v)} r={3.5} className="chart-dot-peg">
          <title>PEG: {p.v.toFixed(1)} — {formatDateShort(points[p.i].date)}</title>
        </circle>
      ))}

      {/* Single point labels */}
      {nrsPoints.length === 1 && (
        <text x={x(nrsPoints[0].i) + 8} y={y(nrsPoints[0].v) + 4} className="chart-point-label chart-label-nrs">
          NRS {nrsPoints[0].v}
        </text>
      )}
      {pegPoints.length === 1 && (
        <text x={x(pegPoints[0].i) + 8} y={y(pegPoints[0].v) + 4} className="chart-point-label chart-label-peg">
          PEG {pegPoints[0].v.toFixed(1)}
        </text>
      )}
    </svg>
  );
}

/* ── Main Component ──────────────────────────────────────── */

export function PatientEvolutionPanel({ historyItems, patientName }: PatientEvolutionPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'chart' | 'treatments'>('chart');

  // Sort by date ascending (oldest first) for the chart
  const sortedEntries = useMemo(() => {
    return [...historyItems].sort((a, b) => {
      const da = a.appointmentDate || a.savedAt;
      const db = b.appointmentDate || b.savedAt;
      return da.localeCompare(db);
    });
  }, [historyItems]);

  // Chart data points
  const chartPoints: ChartPoint[] = useMemo(() => {
    return sortedEntries.map(e => {
      const nrs = parseScore(e.form.painScore);
      const peg1 = parseScore(e.form.pegPainAverage);
      const peg2 = parseScore(e.form.pegEnjoyment);
      const peg3 = parseScore(e.form.pegGeneralActivity);
      let pegAvg: number | null = null;
      const pegValues = [peg1, peg2, peg3].filter((v): v is number => v !== null);
      if (pegValues.length > 0) {
        pegAvg = pegValues.reduce((a, b) => a + b, 0) / pegValues.length;
      }
      return {
        date: e.appointmentDate || e.savedAt.slice(0, 10),
        nrs,
        pegAvg,
      };
    });
  }, [sortedEntries]);

  // Treatment timeline (newest first for readability)
  const treatments = useMemo(() => {
    return [...historyItems]
      .sort((a, b) => {
        const da = a.appointmentDate || a.savedAt;
        const db = b.appointmentDate || b.savedAt;
        return db.localeCompare(da);
      })
      .map((entry, _idx, arr) => {
        const nrs = parseScore(entry.form.painScore);
        const prevEntry = _idx < arr.length - 1 ? arr[_idx + 1] : null;
        const prevNrs = prevEntry ? parseScore(prevEntry.form.painScore) : null;
        const response = classifyResponse(prevNrs, nrs);
        const treatment = extractTreatment(entry);
        return {
          id: entry.id,
          date: entry.appointmentDate || entry.savedAt.slice(0, 10),
          nrs,
          hypothesis: entry.form.mainHypothesis?.trim() || null,
          complaint: entry.chiefComplaint?.trim() || null,
          treatment,
          response,
          instruments: entry.form.instrumentScores ?? null,
        };
      });
  }, [historyItems]);

  const hasChartData = chartPoints.some(p => p.nrs !== null || p.pegAvg !== null);
  const hasTreatments = treatments.some(t => t.treatment !== null);

  // Nothing to show
  if (historyItems.length === 0) return null;

  const responseLabels: Record<ResponseLevel, string> = {
    'melhora': '↓ Melhora',
    'estavel': '→ Estável',
    'piora': '↑ Piora',
    'sem-dados': '—',
  };

  return (
    <div className="evolution-panel">
      <button
        type="button"
        className="evolution-panel-header"
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
      >
        <div className="evolution-panel-title">
          <span className="evolution-icon" aria-hidden="true">📊</span>
          <span>Evolução de {patientName || 'Paciente'}</span>
          <span className="evolution-count">{historyItems.length} consulta{historyItems.length !== 1 ? 's' : ''}</span>
        </div>
        <span className={`collapse-arrow ${collapsed ? '' : 'open'}`} aria-hidden="true">▸</span>
      </button>

      {!collapsed && (
        <div className="evolution-panel-content">
          {/* Tabs */}
          <div className="evolution-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              className={`evolution-tab ${activeTab === 'chart' ? 'active' : ''}`}
              onClick={() => setActiveTab('chart')}
              aria-selected={activeTab === 'chart'}
            >
              Gráfico
            </button>
            <button
              type="button"
              role="tab"
              className={`evolution-tab ${activeTab === 'treatments' ? 'active' : ''}`}
              onClick={() => setActiveTab('treatments')}
              aria-selected={activeTab === 'treatments'}
            >
              Tratamentos
            </button>
          </div>

          {/* Chart tab */}
          {activeTab === 'chart' && (
            <div className="evolution-chart-wrapper" role="tabpanel">
              {hasChartData ? (
                <>
                  <MiniLineChart points={chartPoints} />
                  <div className="chart-legend">
                    <span className="chart-legend-item legend-nrs">
                      <span className="legend-dot nrs" aria-hidden="true" />
                      NRS (dor)
                    </span>
                    <span className="chart-legend-item legend-peg">
                      <span className="legend-dot peg" aria-hidden="true" />
                      PEG (média)
                    </span>
                  </div>
                </>
              ) : (
                <p className="evolution-empty">Nenhum score NRS/PEG registrado nas consultas anteriores.</p>
              )}
            </div>
          )}

          {/* Treatments tab */}
          {activeTab === 'treatments' && (
            <div className="evolution-treatments" role="tabpanel">
              {hasTreatments || treatments.length > 0 ? (
                <div className="treatment-timeline">
                  {treatments.map(t => (
                    <div key={t.id} className={`treatment-entry treatment-${t.response}`}>
                      <div className="treatment-date-col">
                        <span className="treatment-date">{formatDateFull(t.date)}</span>
                        {t.nrs !== null && (
                          <span className="treatment-nrs">NRS {t.nrs}</span>
                        )}
                        <span className={`treatment-response response-${t.response}`}>
                          {responseLabels[t.response]}
                        </span>
                      </div>
                      <div className="treatment-line-col" aria-hidden="true">
                        <span className={`treatment-dot response-dot-${t.response}`} />
                      </div>
                      <div className="treatment-detail-col">
                        {t.hypothesis && (
                          <span className="treatment-hypothesis">{t.hypothesis}</span>
                        )}
                        {t.complaint && !t.hypothesis && (
                          <span className="treatment-complaint">{t.complaint}</span>
                        )}
                        {t.treatment ? (
                          <span className="treatment-conduct">{t.treatment}</span>
                        ) : (
                          <span className="treatment-conduct treatment-empty">Sem conduta registrada</span>
                        )}
                        {t.instruments && Object.keys(t.instruments).length > 0 && (
                          <span className="treatment-instruments">
                            {Object.entries(t.instruments).map(([_k, v]) =>
                              `${v.label}: ${v.score}/${v.max}`
                            ).join(' · ')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="evolution-empty">Nenhum tratamento registrado.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
