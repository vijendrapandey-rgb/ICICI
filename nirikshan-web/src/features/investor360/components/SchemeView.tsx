// Tab 2 of the holdings card: one row per scheme across folios; expand for its transactions. 10 schemes per page.
import { useState } from 'react';
import { ChevronRight, SchemeIcon, SearchIcon } from '@/shared/components/icons';
import { returnColor } from '@/shared/utils/format';
import { Pagination, paginate } from '@/shared/components/Pagination';
import type { SchemeHolding } from '../utils/holdings';

export const Stat = ({ label, value, width, color }: { label: string; value: string; width: number; color?: string }) => (
  <div style={{ width, textAlign: 'right' }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: '#5c6e89' }}>{label}</div>
    <div style={{ fontSize: 14, fontWeight: color ? 800 : 700, color }}>{value}</div>
  </div>
);

const meta = { fontSize: 12, color: '#5c6e89', fontWeight: 600, marginTop: 2 } as const;

export interface SchemeViewProps {
  schemes: SchemeHolding[];
  /** { [schemeName]: true } rows expanded at first. */
  defaultOpen?: Record<string, boolean>;
}

export default function SchemeView({ schemes, defaultOpen = {} }: SchemeViewProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>(defaultOpen);
  const [page, setPage] = useState(1);
  const q = query.trim().toLowerCase();
  const list = schemes.filter((s) => !q || (s.scheme + s.amc).toLowerCase().includes(q));
  const slice = paginate(list, page, 10);

  return (
    <>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #e5e8eb', borderRadius: 10, padding: '0 12px', height: 40, maxWidth: 440 }}>
        <SearchIcon />
        <input aria-label="Search schemes" placeholder="Search schemes by name or AMC..." value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }} style={{ border: 0, outline: 'none', fontSize: 14, width: '100%' }} />
      </label>
      {slice.rows.map((s) => {
        const op = !!open[s.scheme];
        return (
          <div key={s.scheme} style={{ border: `1px solid ${op ? '#f3b27a' : '#eef0f2'}`, borderRadius: 16, overflow: 'hidden' }}>
            <button type="button" onClick={() => setOpen({ ...open, [s.scheme]: !op })} aria-expanded={op}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', border: 0, background: '#fff', textAlign: 'left', flexWrap: 'wrap' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f5f6fa', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><SchemeIcon /></div>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800 }}>{s.scheme}</div>
                <div style={{ fontSize: 13, color: '#5c6e89', fontWeight: 500, marginTop: 2 }}>{s.subtitle}</div>
              </div>
              <Stat label="INVESTED" value={s.invested} width={120} />
              <Stat label="CURRENT" value={s.current} width={120} />
              <Stat label="RETURNS" value={s.returns} width={90} color={returnColor(s.returns)} />
              <ChevronRight open={op} />
            </button>
            {op ? (
              <div style={{ background: '#f8fafc', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid #eef0f2' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700 }}>
                  Transactions <span className="badge" style={{ background: '#dc6009', color: '#fff' }}>{s.transactions.length}</span>
                </div>
                <div style={{ overflowX: 'auto', border: '1px solid #eef0f2', borderRadius: 12, background: '#fff' }}>
                  <table className="tbl">
                    <thead><tr><th>Date · Transaction Type</th><th>Folio · Bank Account</th><th>Broker</th><th style={{ textAlign: 'right' }}>Units · Price / Unit</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
                    <tbody>
                      {s.transactions.map((h) => (
                        <tr key={h.id}>
                          <td><div style={{ whiteSpace: 'nowrap' }}>{h.dateLabel}</div><div style={{ marginTop: 4 }}><span className="tag">{h.type}</span></div></td>
                          <td>{h.folio}<div style={meta}>{h.bank}</div></td>
                          <td>{h.broker}</td>
                          <td style={{ textAlign: 'right' }}>{h.units}<div style={meta}>@ {h.navLabel}</div></td>
                          <td style={{ textAlign: 'right', fontWeight: 800 }}>{h.amountLabel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
      {!list.length ? <div className="empty">No schemes match “{query}”</div> : null}
      <Pagination slice={slice} onPage={setPage} unit="schemes" ariaLabel="Scheme pages" />
    </>
  );
}
