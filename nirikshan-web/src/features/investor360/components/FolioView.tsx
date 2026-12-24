// Tab 3 of the holdings card: folio → scheme line → transactions (two levels of accordion). 10 folios per page.
import { useState } from 'react';
import { ChevronRight, FolioIcon } from '@/shared/components/icons';
import { returnColor } from '@/shared/utils/format';
import { Pagination, paginate } from '@/shared/components/Pagination';
import { Stat } from './SchemeView';
import type { FolioHolding } from '../utils/holdings';
import type { PlanColors } from '../types';

const meta = { fontSize: 12, color: '#5c6e89', fontWeight: 600, marginTop: 2 } as const;

export interface FolioViewProps {
  folios: FolioHolding[];
  planColors: PlanColors;
  /** { [folioNo]: true } */
  defaultOpenFolios?: Record<string, boolean>;
  /** { [lineId]: true }, lineId = folioNo#index */
  defaultOpenLines?: Record<string, boolean>;
}

export default function FolioView({ folios, planColors, defaultOpenFolios = {}, defaultOpenLines = {} }: FolioViewProps) {
  const [openF, setOpenF] = useState<Record<string, boolean>>(defaultOpenFolios);
  const [openL, setOpenL] = useState<Record<string, boolean>>(defaultOpenLines);
  const [page, setPage] = useState(1);
  const slice = paginate(folios, page, 10);

  return (
    <>
      {slice.rows.map((f) => {
        const op = !!openF[f.folio];
        return (
          <div key={f.folio} style={{ border: `1px solid ${op ? '#f3b27a' : '#eef0f2'}`, borderRadius: 16, overflow: 'hidden' }}>
            <button type="button" onClick={() => setOpenF({ ...openF, [f.folio]: !op })} aria-expanded={op}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', border: 0, background: '#fff', textAlign: 'left', flexWrap: 'wrap' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#fff8f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><FolioIcon /></div>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800 }}>Folio {f.folio}</div>
                <div style={{ fontSize: 13, color: '#5c6e89', fontWeight: 500, marginTop: 2 }}>{f.amc} · Folio created {f.created} · {f.lineCount}</div>
              </div>
              <Stat label="INVESTED" value={f.invested} width={120} />
              <Stat label="CURRENT" value={f.current} width={120} />
              <Stat label="RETURNS" value={f.returns} width={90} color={returnColor(f.returns)} />
              <ChevronRight open={op} />
            </button>
            {op ? (
              <div style={{ background: '#f8fafc', padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8, borderTop: '1px solid #eef0f2' }}>
                {f.lines.map((ln) => {
                  const lo = !!openL[ln.id];
                  const pc = planColors[ln.plan as keyof PlanColors] || planColors.SWP;
                  return (
                    <div key={ln.id} style={{ background: '#fff', border: '1px solid #eef0f2', borderRadius: 12, overflow: 'hidden' }}>
                      <button type="button" onClick={() => setOpenL({ ...openL, [ln.id]: !lo })} aria-expanded={lo}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', border: 0, background: '#fff', textAlign: 'left', flexWrap: 'wrap' }}>
                        <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 14, fontWeight: 800 }}>{ln.scheme}</span>
                            <span style={{ fontSize: 12, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: pc.bg, color: pc.fg }}>{ln.plan}</span>
                            {ln.alsoIn ? <span className="pm">{ln.alsoIn}</span> : null}
                          </div>
                          <div style={{ fontSize: 13, color: '#5c6e89', fontWeight: 600, marginTop: 3 }}>Investment started {ln.started} · {ln.txCount}</div>
                        </div>
                        <Stat label="INVESTED" value={ln.invested} width={110} />
                        <Stat label="CURRENT" value={ln.current} width={110} />
                        <Stat label="RETURNS" value={ln.returns} width={80} color={returnColor(ln.returns)} />
                        <ChevronRight open={lo} size={18} />
                      </button>
                      {lo ? (
                        <div style={{ overflowX: 'auto', borderTop: '1px solid #eef0f2' }}>
                          <table className="tbl">
                            <thead><tr><th>Date · Transaction Type</th><th>Bank Account · Broker</th><th style={{ textAlign: 'right' }}>Units · Price / Unit</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
                            <tbody>
                              {ln.transactions.map((h) => (
                                <tr key={h.id}>
                                  <td><div style={{ whiteSpace: 'nowrap' }}>{h.dateLabel}</div><div style={{ marginTop: 4 }}><span className="tag">{h.type}</span></div></td>
                                  <td>{h.bank}<div style={meta}>{h.broker}</div></td>
                                  <td style={{ textAlign: 'right' }}>{h.units}<div style={meta}>@ {h.navLabel}</div></td>
                                  <td style={{ textAlign: 'right', fontWeight: 800 }}>{h.amountLabel}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      })}
      <Pagination slice={slice} onPage={setPage} unit="folios" ariaLabel="Folio pages" />
    </>
  );
}
