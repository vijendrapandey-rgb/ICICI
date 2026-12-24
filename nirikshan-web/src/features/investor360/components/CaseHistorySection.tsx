// "Case / alert history": All / Open / Closed, expandable remark per case, follows the sub-operation filter.
import type { InvestorCase } from '../types';
import { useState } from 'react';
import { EyeIcon } from '@/shared/components/icons';
import { RiskChip, Segmented, SubOpFilterBanner } from '@/shared/components/ui';

/**
 * @param cases           data.cases
 * @param selectedSubOps  string[]
 * @param subOpLabel      banner text
 * @param onClearSubOps   () => void
 * @param onOpenCase      (case) => void
 * @param onViewAll       () => void
 */
export interface CaseHistorySectionProps {
  cases: InvestorCase[];
  selectedSubOps: string[];
  subOpLabel: string;
  onClearSubOps: () => void;
  onOpenCase?: (c: InvestorCase) => void;
  onViewAll?: () => void;
}

export default function CaseHistorySection({ cases, selectedSubOps, subOpLabel, onClearSubOps, onOpenCase, onViewAll }: CaseHistorySectionProps) {
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const inScope = cases.filter((c) => !selectedSubOps.length || selectedSubOps.includes(c.subOperation));
  const active = inScope.filter((c) => c.isOpen).length;
  const rows = inScope.filter((c) => tab === 'all' || (tab === 'open') === c.isOpen);
  const pageBtn = { minHeight: 32, minWidth: 32, padding: 0, borderColor: '#e5e8eb', color: '#0a192f' };

  return (
    <>
      <div className="eb">Case / Alert History</div>
      <div className="card">
        {selectedSubOps.length ? <SubOpFilterBanner label={subOpLabel} onClear={onClearSubOps} /> : null}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h3 className="h3">Case History</h3><span className="badge">{inScope.length}</span>
          {active > 0 ? (
            <button onClick={() => setTab('open')} title="Show open cases"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: '1px solid #f5c2c0', background: '#fff2f2', color: '#b3261e', borderRadius: 999, padding: '3px 10px', fontSize: 13, fontWeight: 800 }}>
              ● {active} active case{active > 1 ? 's' : ''}
            </button>
          ) : null}
          <div style={{ flex: 1 }} />
          <Segmented ariaLabel="Case status" value={tab} onChange={setTab} options={[{ key: 'all', label: 'All' }, { key: 'open', label: 'Open' }, { key: 'closed', label: 'Closed' }]} />
          <button className="btn" onClick={onViewAll}>View All Cases</button>
        </div>
        <div style={{ overflowX: 'auto', border: '1px solid #eef0f2', borderRadius: 12 }}>
          <table className="tbl">
            <thead><tr><th>Case / Alert ID</th><th>Alert</th><th>Risk · Sub-op</th><th>Case status</th><th>Created · Closed</th><th>Remarks</th></tr></thead>
            <tbody>
              {rows.map((c) => {
                const op = !!open[c.id];
                return [
                  <tr key={c.id}>
                    <td>
                      <a href="#" style={{ fontWeight: 800, color: '#0a192f' }} onClick={(e) => { e.preventDefault(); onOpenCase && onOpenCase(c); }}>{c.id}</a>
                      <div style={{ fontSize: 12, color: '#5c6e89' }}>{c.alertId}</div>
                    </td>
                    <td><div style={{ fontWeight: 800 }}>{c.code}</div><div style={{ fontSize: 12, color: '#5c6e89' }}>{c.description}</div></td>
                    <td><RiskChip risk={c.risk} /><div style={{ marginTop: 6, fontWeight: 800 }}>{c.subOperation}</div></td>
                    <td>
                      <span style={{ display: 'inline-block', fontSize: 13, fontWeight: 700, padding: '3px 8px', borderRadius: 6, ...(c.isOpen ? { background: '#eef1fc', color: '#4f6dd0' } : { background: '#f5f5f5', color: '#0a192f' }) }}>{c.status}</span>
                    </td>
                    <td><div style={{ whiteSpace: 'nowrap' }}>{c.created}</div><div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600, marginTop: 2 }}>Closed: {c.closed}</div></td>
                    <td>
                      <button onClick={() => setOpen({ ...open, [c.id]: !op })} aria-expanded={op} aria-label={'View remark for ' + c.id}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, border: '1px solid #e5e8eb', background: '#fff', borderRadius: 8, padding: '5px 10px', fontSize: 13, fontWeight: 700, color: '#0a192f' }}>
                        <EyeIcon size={16} color="currentColor" />{op ? 'Hide' : 'View'}
                      </button>
                    </td>
                  </tr>,
                  op ? (
                    <tr key={c.id + '-remark'}>
                      <td colSpan={6} style={{ background: '#fff8f6', borderTop: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: '#dc6009', textTransform: 'uppercase', letterSpacing: '.04em' }}>{c.isOpen ? 'Analyst remark' : 'Case remark'}</div>
                        <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{c.remark}</div>
                      </td>
                    </tr>
                  ) : null,
                ];
              })}
            </tbody>
          </table>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 14, fontWeight: 700 }}>
          <span>Showing {rows.length} of {inScope.length} cases</span>
          <div style={{ flex: 1 }} />
          <button className="btn" style={{ ...pageBtn, color: '#5c6e89' }} aria-label="Previous page">‹</button>
          <button className="btn btnp" style={{ minHeight: 32, minWidth: 32, padding: 0 }}>1</button>
          <button className="btn" style={pageBtn}>2</button>
          <button className="btn" style={pageBtn}>3</button>
          <button className="btn" style={{ minHeight: 32, minWidth: 32, padding: 0 }} aria-label="Next page">›</button>
        </div>
      </div>
    </>
  );
}
