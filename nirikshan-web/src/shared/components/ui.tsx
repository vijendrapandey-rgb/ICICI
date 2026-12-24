// Small shared UI pieces used by several features.
import type { CSSProperties, ReactNode } from 'react';
import { FilterIcon } from './icons';

export interface SegmentOption<K extends string = string> {
  key: K;
  label: ReactNode;
  /** Tooltip and accessible name when the label is short or an icon. */
  title?: string;
}

/** Segmented control. Buttons are at least 32px and 8px apart (design rule). */
export function Segmented<K extends string>({
  options, value, onChange, ariaLabel, buttonStyle, spaced = false,
}: {
  options: SegmentOption<K>[];
  value: K;
  onChange: (key: K) => void;
  ariaLabel: string;
  buttonStyle?: CSSProperties;
  /** true → 8px gap between buttons (used by the chart controls). */
  spaced?: boolean;
}) {
  return (
    <div className={'seg' + (spaced ? ' seg8' : '')} role="group" aria-label={ariaLabel}>
      {options.map((o) => (
        <button key={o.key} type="button" className={'segb' + (value === o.key ? ' on' : '')} aria-pressed={value === o.key}
          title={o.title} aria-label={o.title} style={buttonStyle} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface KeyValueRow {
  label: string;
  value: ReactNode;
  [extra: string]: unknown;
}

/** Label / value rows in a bordered group (the prototype's .grp + .kv). */
export function KeyValueGroup<R extends KeyValueRow>({
  rows, columns, renderAction,
}: {
  rows: R[];
  columns?: string;
  renderAction?: (row: R) => ReactNode;
}) {
  return (
    <div className="grp">
      {rows.map((r, i) => (
        <div className="kv" key={i} style={columns ? { gridTemplateColumns: columns } : undefined}>
          <span className="k">{r.label}</span>
          <span>{r.value}</span>
          {renderAction ? renderAction(r) : columns ? null : <span />}
        </div>
      ))}
    </div>
  );
}

/** "● High" risk chip */
export const RiskChip = ({ risk, style, children }: { risk: string; style?: CSSProperties; children?: ReactNode }) => (
  <span className={'chip ' + risk.split(' ')[0]} style={style}>{children || '● ' + risk}</span>
);

/** Banner shown on sections when a sub-operation filter is active. */
export function SubOpFilterBanner({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <div role="status" className="filter-banner">
      <FilterIcon color="#dc6009" />
      <span>Showing <b>{label}</b> data only, as selected in Investment by Sub-Operation.</span>
      <button type="button" className="lnk" style={{ fontSize: 13 }} onClick={onClear}>Show All Sub-Operations</button>
    </div>
  );
}

export interface TooltipRow {
  label: string;
  value: string;
  color?: string | null;
  striped?: boolean;
  heading?: boolean;
}

/** Light tooltip used by the charts. */
export function ChartTooltip({ title, rows, anchor }: { title: string; rows: TooltipRow[]; anchor: CSSProperties }) {
  return (
    <div role="tooltip" className="chart-tip" style={anchor}>
      <div style={{ fontSize: 14, fontWeight: 800, color: '#0a192f', marginBottom: 2 }}>{title}</div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, ...(r.heading ? { fontWeight: 800, color: '#0a192f', marginTop: 4 } : { fontWeight: 600, color: '#5c6e89' }) }}>
          {r.color ? <LegendSwatch color={r.color} striped={r.striped} /> : null}
          <span style={{ flex: 1 }}>{r.label}</span>
          <b style={{ color: '#0a192f', fontWeight: 800 }}>{r.value}</b>
        </div>
      ))}
    </div>
  );
}

/** 10×10 colour square; striped = redemption. */
export const LegendSwatch = ({ color, striped }: { color: string; striped?: boolean }) => (
  <i style={{ width: 10, height: 10, borderRadius: 3, flex: 'none', display: 'inline-block',
    ...(striped ? { background: `repeating-linear-gradient(135deg,${color} 0 2px,#fff 2px 4px)`, boxShadow: `inset 0 0 0 1.5px ${color}` } : { background: color }) }} />
);

export const LegendItem = ({ color, striped, label, muted }: { color: string; striped?: boolean; label: string; muted?: boolean }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: muted ? '#5c6e89' : undefined }}>
    <LegendSwatch color={color} striped={striped} />{label}
  </span>
);

/** Checkbox mark (design system): 20×20 for dialogs, dropdowns and filters; size={24} in table rows. Radius 4. */
export const CheckBox = ({ on, size = 20 }: { on: boolean; size?: 20 | 24 }) => (
  <span aria-hidden="true" style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: 4, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size > 20 ? 14 : 12, fontWeight: 900, lineHeight: 1,
    color: on ? '#fff' : 'transparent', ...(on ? { background: 'linear-gradient(90deg,#be2a2a,#ef7f1a)', border: 0 } : { background: '#fff', border: '1px solid #5c6e89' }) }}>✓</span>
);

/** Radio mark (design system): 20×20, 1px slate ring; selected = 1.5px orange ring + 8px dot. */
export const RadioMark = ({ on }: { on: boolean }) => (
  <span aria-hidden="true" style={{ width: 20, height: 20, boxSizing: 'border-box', borderRadius: '50%', flex: 'none', display: 'inline-block',
    background: on ? 'radial-gradient(circle,#e77817 0 4px,#fff 4.5px)' : '#fff', border: on ? '1.5px solid #e77817' : '1px solid #5c6e89' }} />
);

/** Pill for statuses and flags. tone picks the colour pair. */
export type Tone = 'green' | 'red' | 'amber' | 'blue' | 'grey' | 'orange';
const TONES: Record<Tone, [string, string]> = {
  green: ['#1e7a4c', '#edf4f1'], red: ['#b3261e', '#fdecea'], amber: ['#8a5a00', '#fff4d6'],
  blue: ['#073b78', '#e8eef7'], grey: ['#5c6e89', '#f0f2f5'], orange: ['#dc6009', '#fff4ea'],
};
export const StatusPill = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className="pill" style={{ color: TONES[tone][0], background: TONES[tone][1] }}>{children}</span>
);

/** Dark toast at the bottom centre. */
export const Toast = ({ message }: { message: string | null }) =>
  message ? <div role="status" className="toast">{message}</div> : null;
