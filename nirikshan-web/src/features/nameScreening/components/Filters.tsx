// Quick filter dropdowns + "Filter" dialog with every group, and the "Filtered by" chip row.
import { useState } from 'react';
import { CheckBox } from '@/shared/components/ui';
import { Modal } from '@/shared/components/Modal';
import { FILTER_LABEL, filterChips, optionsOf, toggleValue } from '../logic/filters';
import type { FilterKey, FilterRecord, FilterState } from '../types';

export interface FilterBarProps {
  records: FilterRecord[];
  value: FilterState;
  onChange: (f: FilterState) => void;
  quick: FilterKey[];
  groups: FilterKey[];
  /** Placed before the quick filters (e.g. a name search). */
  lead?: React.ReactNode;
}

export function FilterBar({ records, value, onChange, quick, groups, lead }: FilterBarProps) {
  const [openKey, setOpenKey] = useState<FilterKey | null>(null);
  const [draft, setDraft] = useState<FilterState | null>(null);
  const chips = filterChips(value);
  return (
    <>
      <div className="ns-fbar">
        {lead}
        {quick.map((k) => {
          const a = value[k] || [], open = openKey === k;
          return (
            <div key={k} className="ns-q">
              <span className="ns-q-l">{FILTER_LABEL[k]}</span>
              <button type="button" className={'ns-q-btn' + (a.length ? ' on' : '')} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpenKey(open ? null : k)}>
                <span className="ns-q-v">{a.length === 0 ? 'All' : a.length === 1 ? a[0] : a.length + ' selected'}</span>
                <span aria-hidden="true" className="ns-q-car">▼</span>
              </button>
              {open && (
                <>
                  <div className="ns-q-scrim" onClick={() => setOpenKey(null)} />
                  <div className="popover ns-q-pop" role="listbox" aria-multiselectable="true">
                    {optionsOf(records, k).map((o) => {
                      const on = a.indexOf(o.v) >= 0;
                      return (
                        <button key={o.v} type="button" role="option" aria-selected={on} className="ns-q-opt" onClick={() => onChange(toggleValue(value, k, o.v))}>
                          <CheckBox on={on} /><span style={{ flex: 1 }}>{o.v}</span><span className="ns-meta">{o.n}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
        <span style={{ flex: 1 }} />
        <button type="button" className="btn" style={{ minHeight: 40 }} onClick={() => { setOpenKey(null); setDraft({ ...value }); }}>
          <FilterGlyph />{chips.length ? 'Filter (' + chips.length + ')' : 'Filter'}
        </button>
      </div>
      {chips.length > 0 && (
        <div className="filter-banner">
          <span style={{ color: '#5c6e89' }}>Filtered by:</span>
          {chips.map((c) => (
            <span key={c.k + c.v} className="ns-fchip">{c.l}
              <button type="button" aria-label={'Remove ' + c.l} onClick={() => onChange(toggleValue(value, c.k, c.v))}>×</button>
            </span>
          ))}
          <button type="button" className="lnk" onClick={() => onChange({})}>Clear All</button>
        </div>
      )}
      <Modal open={!!draft} title="Filter" subtitle="Narrow the list by any World-Check field" width={880} onClose={() => setDraft(null)}
        footer={<>
          <button type="button" className="btn" onClick={() => setDraft({})}>Clear All</button>
          <button type="button" className="btn btnp" onClick={() => { onChange(draft || {}); setDraft(null); }}>Apply</button>
        </>}>
        <div className="ns-mega">
          {groups.map((k) => {
            const opts = optionsOf(records, k);
            if (!opts.length || !draft) return null;
            return (
              <fieldset key={k} className="ns-mega-g">
                <legend>{FILTER_LABEL[k]}</legend>
                {opts.map((o) => {
                  const on = (draft[k] || []).indexOf(o.v) >= 0;
                  return (
                    <button key={o.v} type="button" role="checkbox" aria-checked={on} className="ns-q-opt" onClick={() => setDraft(toggleValue(draft, k, o.v))}>
                      <CheckBox on={on} /><span style={{ flex: 1 }}>{o.v}</span><span className="ns-meta">{o.n}</span>
                    </button>
                  );
                })}
              </fieldset>
            );
          })}
        </div>
      </Modal>
    </>
  );
}

const FilterGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
);
