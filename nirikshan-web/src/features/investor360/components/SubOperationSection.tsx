// "Investment by sub-operation": share bar + one tile per sub-operation.
// Clicking a tile toggles it in the page-wide sub-operation filter (charts, holdings and cases all follow it).
import type { SubOperation } from '../types';
import { forwardRef } from 'react';
import { joinList, lakh } from '@/shared/utils/format';

/**
 * @param subOperations   data.subOperations
 * @param investorName    used in the empty-tile message
 * @param selected        string[] selected codes ([] = all)
 * @param onToggle        (code) => void
 * @param onClear         () => void
 * ref                    forwarded to the card; the page watches it to pin the header
 */
export interface SubOperationSectionProps {
  subOperations: SubOperation[];
  investorName: string;
  selected: string[];
  onToggle: (code: string) => void;
  onClear: () => void;
}

const SubOperationSection = forwardRef<HTMLDivElement, SubOperationSectionProps>(function SubOperationSection({ subOperations, investorName, selected, onToggle, onClear }, ref) {
  const total = subOperations.reduce((a, o) => a + o.invested, 0);
  const all = selected.length === 0;
  const activeCount = subOperations.filter((o) => o.invested > 0).length;

  return (
    <div className="card" style={{ gap: 16 }} ref={ref}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <h3 className="h3">Investment by Sub-Operation</h3>
        <span className="sub">Since inception · {lakh(total)} invested across {activeCount} of {subOperations.length} sub-operations</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#5c6e89' }}>{all ? 'Select one or more to filter the page' : 'Filtering the page by ' + joinList(selected)}</span>
        {!all ? <button className="lnk" style={{ fontSize: 13 }} onClick={onClear}>Show All</button> : null}
      </div>

      <div aria-hidden="true" style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: '#eef0f2' }}>
        {subOperations.map((o) => <div key={o.code} style={{ width: ((o.invested / total) * 100).toFixed(2) + '%', background: o.color }} />)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(168px,1fr))', gap: 16 }}>
        {subOperations.map((o) => {
          const on = selected.includes(o.code), zero = o.invested === 0;
          const ret = o.current + o.redeemed - o.invested;
          const pct = ((o.invested / total) * 100).toFixed(0) + '% of total';
          const tileStyle = zero
            ? { cursor: 'default', border: '1px dashed #c9d0da', background: '#fafbfc', padding: 16 }
            : on
              ? { cursor: 'pointer', border: '2px solid #e77817', background: '#fff8f6', padding: 15 }
              : { cursor: 'pointer', border: '1px solid #eef0f2', background: '#fff', padding: 16, ...(!all ? { opacity: 0.5, filter: 'grayscale(.85)' } : {}) };
          return (
            <button key={o.code} onClick={() => !zero && onToggle(o.code)} aria-pressed={on}
              aria-label={zero ? `${o.code} ${o.name}: no investment yet` : `${o.code} ${o.name}${on ? ', selected' : ''}. Filter the page by ${o.code}`}
              style={{ textAlign: 'left', font: 'inherit', color: 'inherit', borderRadius: 16, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'stretch', transition: 'border-color .15s,background .15s,opacity .15s,filter .15s', ...tileStyle }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, width: '100%' }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: o.color, background: o.tint }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d={o.iconPath} fill="currentColor" /></svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>{o.code}</div>
                  <div style={{ fontSize: 13, color: '#5c6e89', fontWeight: 600 }}>{o.name}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flexWrap: 'wrap', width: '100%' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#5c6e89' }}>Invested</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#0a192f' }}>{zero ? '₹0' : lakh(o.invested)}</div>
                </div>
                {!zero ? <span style={{ fontSize: 12, fontWeight: 800, padding: '3px 8px', borderRadius: 999, background: o.tint, color: o.color }}>{pct}</span> : null}
              </div>
              {zero ? (
                <div style={{ fontSize: 13, fontWeight: 700, color: '#5c6e89', background: '#f2f4f7', borderRadius: 10, padding: '10px 12px', lineHeight: 1.4 }}>{investorName} is yet to invest in {o.code}.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', fontSize: 13, fontWeight: 600, color: '#5c6e89' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><span>Current</span><b style={{ color: '#0a192f' }}>{lakh(o.current)}</b></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><span>Redeemed</span><b style={{ color: '#0a192f' }}>{lakh(o.redeemed)}</b></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><span>Return</span><b style={{ color: ret >= 0 ? '#1e7a4c' : '#b3261e' }}>{(ret >= 0 ? '+ ' : '− ') + lakh(Math.abs(ret))}</b></div>
                </div>
              )}
              <div style={{ fontSize: 12, fontWeight: 700, color: '#5c6e89', borderTop: '1px solid #eef0f2', paddingTop: 8, width: '100%' }}>{o.meta}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

export default SubOperationSection;
