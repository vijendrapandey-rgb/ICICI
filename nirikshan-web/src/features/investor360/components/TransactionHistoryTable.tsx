// Tab 1 of the holdings card: every transaction since inception, with a From / To date filter. 10 per page.
import { useState } from 'react';
import { Pagination, paginate } from '@/shared/components/Pagination';
import type { LedgerRow } from '../utils/holdings';

export interface TransactionHistoryTableProps {
  /** Formatted ledger rows (utils/holdings buildLedger), newest first. */
  ledger: LedgerRow[];
  onExport: (rows: LedgerRow[]) => void;
}

const meta = { fontSize: 12, color: '#5c6e89', fontWeight: 600, marginTop: 2 } as const;

export default function TransactionHistoryTable({ ledger, onExport }: TransactionHistoryTableProps) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const rows = ledger.filter((t) => (!from || t.date >= from) && (!to || t.date <= to));
  const slice = paginate(rows, page, 10);

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <label className="lbl" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>From<input type="date" className="inp" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} /></label>
        <label className="lbl" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>To<input type="date" className="inp" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} /></label>
        <button type="button" className="lnk" style={{ marginBottom: 10 }} onClick={() => { setFrom(''); setTo(''); setPage(1); }}>Clear Dates</button>
        <div style={{ flex: 1 }} />
        <button type="button" className="btn" onClick={() => onExport(rows)}>Export</button>
      </div>
      <div style={{ overflowX: 'auto', border: '1px solid #eef0f2', borderRadius: 12 }}>
        <table className="tbl">
          <thead><tr><th>Date · Txn ID</th><th>Transaction Type</th><th>Scheme · Folio</th><th>Broker · Mode</th><th style={{ textAlign: 'right' }}>Units</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
          <tbody>
            {slice.rows.map((t) => (
              <tr key={t.id}>
                <td style={{ whiteSpace: 'nowrap' }}>{t.dateLabel}<div style={meta}>{t.id}</div></td>
                <td><span className="tag">{t.type}</span></td>
                <td>{t.scheme}<div style={meta}>Folio {t.folio}</div></td>
                <td>{t.broker}<div style={meta}>{t.mode}</div></td>
                <td style={{ textAlign: 'right' }}>{t.units}</td>
                <td style={{ textAlign: 'right', fontWeight: 800, color: t.amount < 0 ? '#b3261e' : '#0a192f' }}>{t.amountLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <div className="empty">No transactions in this date range.</div> : null}
      </div>
      <Pagination slice={slice} onPage={setPage} unit="transactions" ariaLabel="Transaction pages"
        summarySuffix={from || to ? 'in this date range' : 'since inception'} />
    </>
  );
}
