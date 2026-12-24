// Small Name Screening building blocks: type tags, match % with its rule popover, pills, outcome pills.
import { useState, type ReactNode } from 'react';
import { MATCH_ICON, MATCH_TEXT, SUGGESTION, WC_TYPES } from '../data/constants';
import type { MatchParam, MatchState, Suggestion, WcType } from '../types';

export function TypeTags({ types }: { types: WcType[] }) {
  return (
    <span className="ns-kd">
      {types.map((k) => (
        <span key={k} className={'ns-kd-t' + (k === 'S' ? ' s' : '')} title={WC_TYPES[k]}>{k}</span>
      ))}
    </span>
  );
}

export const Pill = ({ color, bg, children }: { color: string; bg: string; children: ReactNode }) => (
  <span className="ns-pill" style={{ color, background: bg }}>{children}</span>
);

export const SuggestionTag = ({ cat, children }: { cat: Suggestion; children: ReactNode }) => (
  <span className="ns-sugg" style={{ color: SUGGESTION[cat][0], background: SUGGESTION[cat][1] }}>{children}</span>
);

export function MatchChip({ field, state }: { field: string; state: MatchState }) {
  const st = state === 'x' ? 'y' : state; // exact identifiers read as Matches inside the rule popover
  return (
    <span className="ns-mc" data-s={st} title={MATCH_TEXT[st] + ': ' + field}>
      <span className="ns-mc-f">{field}</span>
      <span>{MATCH_ICON[st]} {MATCH_TEXT[st]}</span>
    </span>
  );
}

/** Match % with an "i" button; hover or focus shows the matching rule and each parameter's result. */
export function MatchInfo({ pct, rule, params, extra, label }: { pct: string; rule: string; params: MatchParam[]; extra?: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="ns-mi" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <span className="ns-mi-pct">{pct}</span>
      <button type="button" className="ns-mi-btn" aria-label={label ?? 'Matching rule and parameters'} aria-expanded={open}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>i</button>
      {open && (
        <span className="ns-mi-pop" role="tooltip">
          <span className="ns-mi-h">Matching Rule</span>
          <span className="ns-mi-rule">{rule}</span>
          <span className="ns-mi-h">Parameters</span>
          {params.map(([f, s]) => <MatchChip key={f} field={f} state={s} />)}
          {extra}
        </span>
      )}
    </span>
  );
}

/** Two-line cell: value, then 12px meta line. */
export const Two = ({ a, b, bColor }: { a: ReactNode; b?: ReactNode; bColor?: string }) => (
  <>
    <div className="ns-v">{a}</div>
    {b != null && b !== '' ? <div className="ns-meta" style={bColor ? { color: bColor } : undefined}>{b}</div> : null}
  </>
);

export function SearchField({ label, value, onChange, placeholder, width = 260 }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; width?: number }) {
  return (
    <label className="fld" style={{ width }}>
      <span>{label}</span>
      <span className="search-inp">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5c6e89" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input className="inp" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      </span>
    </label>
  );
}

export function SelectField<V extends string>({ label, value, onChange, options, width = 200 }: { label: string; value: V; onChange: (v: V) => void; options: [V, string][]; width?: number }) {
  return (
    <label className="fld" style={{ width }}>
      <span>{label}</span>
      <select className="inp" value={value} onChange={(e) => onChange(e.target.value as V)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

export function Tabs<K extends string>({ tabs, value, onChange }: { tabs: { k: K; l: string; n?: number }[]; value: K; onChange: (k: K) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.k} type="button" role="tab" aria-selected={value === t.k} className={'tab' + (value === t.k ? ' on' : '')} onClick={() => onChange(t.k)}>
          {t.l}{t.n != null && <span className="tab-count">{t.n.toLocaleString('en-IN')}</span>}
        </button>
      ))}
    </div>
  );
}

export const DownloadIcon16 = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
  </svg>
);
export const ChevronSmall = ({ open, closedDeg = 0, openDeg = 180 }: { open: boolean; closedDeg?: number; openDeg?: number }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"
    style={{ transition: 'transform .15s', transform: 'rotate(' + (open ? openDeg : closedDeg) + 'deg)' }}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);
