// "Investment vs Redemption" chart.
//
// Title row: title · Type | Sub-Operation · Bar / Line icons · Open Full View.
// Controls row (24px between sets, 8px between buttons, buttons ≥ 32px):
//   Date Range 1Y / 3Y / 5Y / Inception / calendar (custom From–To months)
//   Graph View By M / 3M (Q) / 6M (HY) / Y (picked automatically from the span until the analyst chooses)
//   Inv vs Red / Investment / Redemption
//   Transaction Types (filter panel)
// Plot: 320px tall (fills the screen in full view). Legend centred below.
// View by Type: investment and redemption side by side. View by Sub-Operation: stacked by sub-operation
// (redemption hatched); with one series selected, one bar per sub-operation side by side.
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  GROUPS, INVESTMENT_COLOR, RANGES, REDEMPTION_COLOR, SERIES, buildChartModel, monthCount, tickLabel, toMonthValue, tooltipAnchor,
  type ChartKind, type ChartState, type GroupKey, type RangeKey, type SeriesMode, type ViewBy,
} from '../utils/chartModel';
import { lakh } from '@/shared/utils/format';
import { ChartTooltip, LegendItem, Segmented, SubOpFilterBanner, type TooltipRow } from '@/shared/components/ui';
import { ExpandIcon, FilterIcon } from '@/shared/components/icons';
import TransactionTypeFilter from './TransactionTypeFilter';
import type { ChartData, SubOperation, TypeSelection } from '../types';

const PLOT_H = 320;
const FULL_VIEW_CHROME = 300; // title, controls and legend in full view

const BarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 20V11M10 20V5M15 20v-7M20 20V8" /></svg>
);
const LineIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 17l5-6 4 3 4-7 5 5" /><path d="M3 21h18" /></svg>
);
const CalendarIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);

const hatch = (c: string) => `repeating-linear-gradient(135deg,${c} 0 3px,#fff 3px 5px)`;

export interface InvestmentRedemptionChartProps {
  chart: ChartData;
  subOperations: SubOperation[];
  selectedSubOps: string[];
  /** "MF and SIF" (banner text) */
  subOpLabel: string;
  onClearSubOps: () => void;
  selectedTypes: TypeSelection;
  onTypesChange: (next: TypeSelection) => void;
}

export default function InvestmentRedemptionChart({
  chart, subOperations, selectedSubOps, subOpLabel, onClearSubOps, selectedTypes, onTypesChange,
}: InvestmentRedemptionChartProps) {
  const [state, setState] = useState<ChartState>({ range: '1Y', customFrom: null, customTo: null, group: null, mode: 'both', viewBy: 'type', kind: 'bar' });
  const [typesOpen, setTypesOpen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const [vh, setVh] = useState(() => (typeof window === 'undefined' ? 900 : window.innerHeight));
  const patch = useCallback((p: Partial<ChartState>) => { setState((s) => ({ ...s, ...p })); setHover(null); }, []);

  useEffect(() => {
    if (!full) return undefined;
    const onResize = () => setVh(window.innerHeight);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('resize', onResize); document.removeEventListener('keydown', onKey); };
  }, [full]);

  const model = useMemo(
    () => buildChartModel({ chart, subOperations, selectedSubOps, selectedTypes, state }),
    [chart, subOperations, selectedSubOps, selectedTypes, state],
  );
  const N = monthCount(chart);
  const plotH = full ? Math.max(PLOT_H, vh - FULL_VIEW_CHROME) : PLOT_H;
  const nb = model.buckets.length;
  const isLine = state.kind === 'line';
  const bySub = state.viewBy === 'sub';
  const stacksPerBucket = Math.max(1, model.buckets[0]?.stacks.length ?? 1);
  const barW = Math.max(3, Math.min(16, Math.floor(640 / (nb * stacksPerBucket)) - 2));
  const colGap = nb > 40 ? 1 : nb > 20 ? 2 : 4;
  const labelEvery = Math.ceil(nb / 12);
  const nAll = chart.transactionTypes.investment.length + chart.transactionTypes.redemption.length;
  const nOn = model.selectedInvestmentTypes + model.selectedRedemptionTypes;
  const groupUnit = GROUPS.find((g) => g.key === model.group)!.unit;
  const autoNote = state.group ? 'Picked by You' : 'Picked automatically for ' + (model.span >= 24 ? Math.round(model.span / 12) + ' years' : model.span + ' months');

  const tooltipRows = (i: number): TooltipRow[] => {
    const b = model.buckets[i];
    return bySub
      ? [
        ...(model.showInvestment ? [{ label: 'Investment', value: lakh(b.investment), heading: true }, ...b.invBySubOp.map((p) => ({ label: p.code, value: lakh(p.value), color: p.color }))] : []),
        ...(model.showRedemption ? [{ label: 'Redemption', value: lakh(b.redemption), heading: true }, ...b.redBySubOp.map((p) => ({ label: p.code, value: lakh(p.value), color: p.color, striped: true }))] : []),
      ]
      : [
        ...(model.showInvestment ? [{ label: 'Investment', value: lakh(b.investment), color: INVESTMENT_COLOR }] : []),
        ...(model.showRedemption ? [{ label: 'Redemption', value: lakh(b.redemption), color: REDEMPTION_COLOR }] : []),
      ];
  };

  const linePath = (values: number[]) =>
    'M' + values.map((v, j) => (((j + 0.5) / nb) * 1000).toFixed(1) + ' ' + (plotH - (v / model.scaleTop) * plotH).toFixed(1)).join(' L');

  const wrapStyle: CSSProperties = full
    ? { position: 'fixed', inset: 0, zIndex: 30, background: '#fff', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 16, overflow: 'auto' }
    : { display: 'contents' };

  return (
    <section className="card" aria-label="Investment vs Redemption">
      <div style={wrapStyle}>
        {/* title row */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 16px' }}>
          <h3 className="h3">{model.title}</h3>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Segmented<ViewBy> spaced ariaLabel="View by" value={state.viewBy} onChange={(viewBy) => patch({ viewBy })}
              options={[{ key: 'type', label: 'Type' }, { key: 'sub', label: 'Sub-Operation' }]} />
            <Segmented<ChartKind> spaced ariaLabel="Chart type" value={state.kind} onChange={(kind) => patch({ kind })}
              options={[{ key: 'bar', label: <BarIcon />, title: 'Bar chart' }, { key: 'line', label: <LineIcon />, title: 'Line chart' }]} />
            {full
              ? <button type="button" className="btn" onClick={() => setFull(false)}>✕ Exit Full View</button>
              : <button type="button" className="icon-btn" aria-label="Open Full View" title="Open Full View" onClick={() => { setFull(true); setTypesOpen(false); setHover(null); }}><ExpandIcon /></button>}
          </div>
        </div>

        {/* controls row */}
        <div style={{ display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px 24px', position: 'relative' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="lbl">Date Range</span>
            <Segmented<RangeKey> spaced ariaLabel="Date range" value={state.range}
              onChange={(range) => patch({ range, group: null })}
              options={RANGES.map((r) => ({ key: r.key, title: r.title, label: r.key === 'custom' ? <CalendarIcon /> : r.label }))} />
          </div>
          {state.range === 'custom' ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              {(['From', 'To'] as const).map((which) => (
                <label key={which} className="lbl" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {which}
                  <input type="month" className="inp" style={{ height: 36 }}
                    value={toMonthValue(which === 'From' ? model.from : model.to)} min={toMonthValue(0)} max={toMonthValue(N - 1)}
                    onChange={(e) => patch(which === 'From' ? { customFrom: e.target.value, group: null } : { customTo: e.target.value, group: null })} />
                </label>
              ))}
            </div>
          ) : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }} title={autoNote}>
            <span className="lbl">Graph View By</span>
            <Segmented<GroupKey> spaced ariaLabel="Graph view by" value={model.group}
              onChange={(g) => patch({ group: g === model.autoGroupKey ? null : g })}
              options={GROUPS.map((g) => ({ key: g.key, label: g.label }))} />
          </div>
          <Segmented<SeriesMode> spaced ariaLabel="Series" value={state.mode} onChange={(mode) => patch({ mode })}
            options={SERIES.map((s) => ({ key: s.key, label: s.label, title: s.title }))} />
          <button type="button" className="btn" style={{ minHeight: 40, padding: '0 10px', gap: 8, borderColor: '#e5e8eb', color: '#0a192f' }}
            aria-expanded={typesOpen} title={'Transaction Types: ' + (nOn === nAll ? 'All (' + nAll + ')' : nOn + ' of ' + nAll)}
            onClick={() => setTypesOpen((o) => !o)}>
            <FilterIcon />Transaction Types
            {nOn !== nAll ? <span className="count-dot">{nOn}</span> : null}
            <span style={{ fontSize: 12 }}>▾</span>
          </button>
          {typesOpen ? (
            <TransactionTypeFilter types={chart.transactionTypes} selected={selectedTypes} onChange={onTypesChange}
              note="Not plotted: TOCOB, TICOB (change of broker, non-financial)." onDone={() => setTypesOpen(false)} />
          ) : null}
        </div>

        {selectedSubOps.length ? <SubOpFilterBanner label={subOpLabel} onClear={onClearSubOps} /> : null}

        {/* plot */}
        <div style={{ border: '1px solid #eef0f2', borderRadius: 16, padding: '20px 16px 12px', display: 'flex' }}>
          <div aria-hidden="true" style={{ position: 'relative', width: 64, flex: 'none', height: plotH }}>
            {model.ticks.map((v) => (
              <span key={v} style={{ position: 'absolute', right: 8, top: (1 - v / model.scaleTop) * plotH - 8, fontSize: 12, fontWeight: 600, color: '#5c6e89', whiteSpace: 'nowrap' }}>{tickLabel(v)}</span>
            ))}
          </div>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ position: 'relative', height: plotH, display: 'flex', alignItems: 'flex-end', gap: colGap }}>
              {model.ticks.map((v) => (
                <div key={v} aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: (1 - v / model.scaleTop) * plotH, borderTop: v === 0 ? '1px solid #c9d0da' : '1px dashed #dfe3e8' }} />
              ))}
              {isLine ? (
                <svg aria-hidden="true" viewBox={`0 0 1000 ${plotH}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: plotH, zIndex: 1, pointerEvents: 'none' }}>
                  {model.series.map((s, i) => (
                    <path key={i} d={linePath(s.values)} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke" strokeDasharray={s.dashed ? '6 5' : undefined} />
                  ))}
                </svg>
              ) : null}
              {model.buckets.map((b, j) => (
                <div key={b.index} aria-label={b.fullLabel} onMouseEnter={() => setHover(j)} onMouseLeave={() => setHover(null)}
                  style={{ flex: '1 1 0', minWidth: 0, height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: model.grouped ? 1 : 3, position: 'relative', borderRadius: '6px 6px 0 0', background: hover === j ? '#fff8f6' : undefined }}>
                  {hover === j ? <ChartTooltip title={b.fullLabel} rows={tooltipRows(j)} anchor={tooltipAnchor(j, nb)} /> : null}
                  {isLine ? null : b.stacks.map((st, si) => {
                    const tot = st.reduce((a, p) => a + p.value, 0);
                    return (
                      <div key={si} style={{ position: 'relative', zIndex: 1, width: barW, display: 'flex', flexDirection: 'column-reverse', borderRadius: barW > 6 ? '4px 4px 0 0' : '2px 2px 0 0', overflow: 'hidden', height: (tot / model.scaleTop) * plotH, transition: 'height .3s' }}>
                        {st.filter((p) => p.value > 0).map((p, pi) => (
                          <div key={pi} style={{ flex: `${p.value.toFixed(3)} 0 0`, minHeight: 1, background: p.striped ? hatch(p.color) : p.color, boxShadow: p.striped ? `inset 0 0 0 1.5px ${p.color}` : undefined }} />
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: colGap }}>
              {model.buckets.map((b, j) => (
                <div key={b.index} style={{ flex: '1 1 0', minWidth: 0, textAlign: 'center', fontSize: 12, color: '#5c6e89', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'visible' }}>
                  {j % labelEvery === 0 ? b.label : ''}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* legend, centred below the chart */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '8px 16px' }}>
          {!bySub ? (
            <>
              {model.showInvestment ? <LegendItem color={INVESTMENT_COLOR} label="Investment" /> : null}
              {model.showRedemption ? <LegendItem color={REDEMPTION_COLOR} label="Redemption" /> : null}
            </>
          ) : (
            <>
              {model.visibleSubOps.map((o) => <LegendItem key={o.code} color={o.color} label={o.code} />)}
              {model.showInvestment ? <span className="legend-sep"><LegendItem color="#5c6e89" label={isLine ? 'Investment (solid)' : 'Investment'} muted /></span> : null}
              {model.showRedemption ? <LegendItem color="#5c6e89" striped={!isLine} label={isLine ? 'Redemption (dashed)' : 'Redemption'} muted /> : null}
            </>
          )}
          <span className="legend-note">{nb} {groupUnit} · Investment {lakh(model.totals.investment)} · Redemption {lakh(model.totals.redemption)}</span>
        </div>
      </div>
    </section>
  );
}
