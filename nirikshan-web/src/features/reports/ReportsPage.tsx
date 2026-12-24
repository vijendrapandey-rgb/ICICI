// Reports: MIS (each transaction as it stands) and History MIS (the rework trail for every case), with Excel download
// and the investor history PDF. Used mainly for audit and look-back reviews.
import { Fragment, useState } from 'react';
import { CheckBox, Segmented } from '@/shared/components/ui';
import { Modal } from '@/shared/components/Modal';
import { TRANSACTIONS } from './data/reportsData';
import {
  EMPTY_FILTERS, MORE_FILTERS, REPORT_TYPES, SUB_COLORS, applyFilters, dfmt, downloadCsv, excelRows, historyLabel, inr, reportLabel, splitBank, statusColors,
  type Filters, type MoreFilterKey,
} from './logic/reports';
import { MisHistoryDrawer } from './components/MisHistoryDrawer';
import { HistoryPdf } from './components/HistoryPdf';
import { DownloadArrow, ReworkIcon, SlidersIcon } from './components/icons';
import type { ReportMode, ReportType } from './types';
import './styles/reports.css';

export interface ReportsPageProps {
  /** Open Investor 360 for a PAN (investor name and PAN links). */
  onOpenInvestor360?: (pan: string) => void;
  /** Shown in the PDF header as the person who generated it. */
  userLabel?: string;
}

export function ReportsPage({ onOpenInvestor360, userLabel = 'P**** S***** (Maker)' }: ReportsPageProps) {
  const [mode, setMode] = useState<ReportMode>('data');
  const [f, setF] = useState<Filters>(EMPTY_FILTERS);
  const [typesOpen, setTypesOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [alertOpen, setAlertOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<string | null>(null);
  const [pdf, setPdf] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const hist = mode === 'hist';
  const rows = applyFilters(f);
  const anySel = rows.some((r) => sel[r.id]);
  const dlList = anySel ? rows.filter((r) => sel[r.id]) : rows;
  const allOn = rows.length > 0 && rows.every((r) => sel[r.id]);
  const totA = rows.reduce((a, r) => a + r.alerts.length, 0);
  const more = (k: MoreFilterKey) => f.more[k] ?? [];
  const moreCount = MORE_FILTERS.reduce((a, [, k]) => a + more(k).length, 0);
  const open360 = (pan: string) => onOpenInvestor360?.(pan);

  const toggleType = (k: ReportType) => setF({ ...f, types: f.types.includes(k) ? f.types.filter((x) => x !== k) : f.types.concat(k) });
  const toggleMore = (k: MoreFilterKey, v: string) => setF({ ...f, more: { ...f.more, [k]: more(k).includes(v) ? more(k).filter((x) => x !== v) : more(k).concat(v) } });
  const chips: { l: string; x: () => void }[] = [
    ...f.types.map((k) => ({ l: reportLabel(k), x: () => toggleType(k) })),
    ...(f.q.trim() ? [{ l: 'Investor: ' + f.q, x: () => setF({ ...f, q: '' }) }] : []),
    ...(f.from ? [{ l: 'From ' + dfmt(f.from), x: () => setF({ ...f, from: '' }) }] : []),
    ...(f.to ? [{ l: 'To ' + dfmt(f.to), x: () => setF({ ...f, to: '' }) }] : []),
    ...MORE_FILTERS.flatMap(([l, k]) => more(k).map((v) => ({ l: l + ': ' + v, x: () => toggleMore(k, v) }))),
  ];
  const typesLabel = f.types.length ? (f.types.length === 1 ? reportLabel(f.types[0]) : f.types.length + ' Reports Selected') : 'All Reports';
  const download = () => {
    const name = 'Nirikshan_' + (hist ? 'History_MIS' : 'MIS') + (anySel ? '_selected' : '') + '_' + dfmt(new Date().toISOString().slice(0, 10)).replace(/ /g, '-') + '.csv';
    downloadCsv(dlList, mode, name);
    setToast(name + ' · ' + excelRows(dlList, mode) + ' rows (' + (hist ? 'one per alert per history step' : 'one per alert') + ')');
  };
  const drTxn = hist ? TRANSACTIONS.find((r) => r.id === drawer) ?? null : null;

  return (
    <div className="rp">
      <div className="rp-body">
        <div>
          <h1 className="rp-h1">Reports</h1>
          <p className="sub" style={{ marginTop: 6 }}>Pick a report and filters, check the rows here, then download the Excel. Used mainly for audit and look-back reviews.</p>
        </div>

        <div className="card" style={{ gap: 0, padding: 0 }}>
          <div className="rp-filters">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="rp-lbl">Report Format</span>
                <Segmented ariaLabel="Report format" value={mode} onChange={(m) => { setMode(m); setDrawer(null); }} options={[{ key: 'data', label: 'MIS' }, { key: 'hist', label: 'History MIS' }]} buttonStyle={{ minHeight: 34, padding: '0 16px' }} />
              </div>
              <div className="rp-help">
                {hist
                  ? 'History MIS adds the rework trail for every case: who sent it back, when, their remarks and what changed. Transactions without rework show no history. Excel: one row per alert per history step.'
                  : 'MIS shows each transaction as it stands now, with no history. One row per transaction here; the Excel has one row per alert, including its case status.'}
              </div>
            </div>
            <div className="rp-grid">
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="rp-lbl">Report</span>
                <button type="button" className="rp-select" aria-expanded={typesOpen} onClick={() => setTypesOpen(!typesOpen)}>
                  <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{typesLabel}</span><span style={{ fontSize: 12 }}>▾</span>
                </button>
                {typesOpen && (
                  <>
                    <div className="rp-scrim" onClick={() => setTypesOpen(false)} />
                    <div role="group" aria-label="Report types" className="rp-pop">
                      {REPORT_TYPES.map(([k, l]) => {
                        const on = f.types.includes(k);
                        return (
                          <button key={k} type="button" aria-pressed={on} className="rp-opt" onClick={() => toggleType(k)}>
                            <CheckBox on={on} /><span style={{ flex: 1 }}>{l}</span><span className="rp-meta">{TRANSACTIONS.filter((r) => r.type === k).length}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="rp-lbl">Investor (PAN or Name)</span>
                <span className="rp-search">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5c6e89" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  <input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="e.g. ABCP*****R" />
                </span>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className="rp-lbl">Transaction Date From</span><input className="inp" type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className="rp-lbl">Transaction Date To</span><input className="inp" type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btnp" style={{ minHeight: 40 }} onClick={() => { setMoreOpen(true); setTypesOpen(false); setAlertOpen(null); }}>
                  <SlidersIcon />Filter{moreCount > 0 && <span className="rp-count">{moreCount}</span>}
                </button>
              </div>
            </div>
            {chips.length > 0 && (
              <div className="rp-chips">
                <span className="rp-lbl">Filtered by:</span>
                {chips.map((c) => <span key={c.l} className="rp-chip">{c.l}<button type="button" aria-label={'Remove ' + c.l} onClick={c.x}>×</button></span>)}
                <button type="button" className="lnk" style={{ fontSize: 13 }} onClick={() => setF(EMPTY_FILTERS)}>Clear All</button>
              </div>
            )}
          </div>

          <div className="rp-summary">
            <div style={{ flex: 1, minWidth: 260 }}>
              {hist ? 'History MIS' : 'MIS'} <span className="rp-sum-t">· {rows.length} transactions · {totA} alerts{hist ? ' · ' + rows.filter((r) => r.rounds.length).length + ' with rework history' : ''} · Excel will have {excelRows(rows, mode)} rows</span>
              {anySel && <><span className="rp-sel-t">{dlList.length} of {rows.length} selected</span><button type="button" className="lnk" style={{ fontSize: 13, marginLeft: 8 }} onClick={() => setSel({})}>Clear Selection</button></>}
            </div>
            <button type="button" className="btn btnp" style={{ minHeight: 40 }} onClick={download}><DownloadArrow />{anySel ? 'Download Selected (' + dlList.length + ')' : 'Download Excel'}</button>
          </div>
          {toast && (
            <div role="status" className="rp-toast">✓ Downloaded {toast}<span style={{ flex: 1 }} /><button type="button" aria-label="Dismiss" onClick={() => setToast(null)}>✕</button></div>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table className="tbl rp-tbl">
              <thead>
                <tr>
                  <th style={{ width: 44, paddingRight: 0 }}>
                    <button type="button" className="rp-cb" role="checkbox" aria-checked={allOn} aria-label="Select All Rows"
                      onClick={() => { const o = { ...sel }; rows.forEach((r) => { o[r.id] = !allOn; }); setSel(o); }}><CheckBox on={allOn} size={24} /></button>
                  </th>
                  <th>Investor</th><th>Transaction</th><th>Status</th><th>Alerts</th><th>Report · Sub-Op</th><th>Scheme · Folio · Broker</th><th>Bank Name &amp; Account No.</th>
                  {hist && <th>MIS History</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const on = !!sel[r.id], st = statusColors(r.status), sc = SUB_COLORS[r.sub], bk = splitBank(r.bank), ho = drawer === r.id && hist;
                  return (
                    <Fragment key={r.id}>
                      <tr style={{ background: ho ? '#fff8f6' : i % 2 ? '#fafbfc' : undefined }}>
                        <td style={{ paddingRight: 0 }}>
                          <button type="button" className="rp-cb" role="checkbox" aria-checked={on} aria-label={'Select ' + r.inv + ' ' + dfmt(r.iso)} onClick={() => setSel({ ...sel, [r.id]: !on })}><CheckBox on={on} size={24} /></button>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: '#0a192f' }}>{r.inv}</div>
                          <button type="button" className="rp-pan" title="Open Investor 360" onClick={() => open360(r.pan)}>PAN: {r.pan}</button>
                        </td>
                        <td><div style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{inr(r.amt)}</div><div className="rp-meta">{dfmt(r.iso)} · {r.kind}</div></td>
                        <td>
                          <span className="rp-status" style={{ color: st[0], background: st[1] }}>{r.status}</span>
                          {/Under review|watchlist ·/i.test(r.status) && <div className="rp-live">In Progress</div>}
                        </td>
                        <td style={{ position: 'relative' }}>
                          <button type="button" className="rp-alerts" aria-expanded={alertOpen === r.id} aria-label={r.alerts.length + ' alerts on this transaction. Show alert codes'} onClick={() => setAlertOpen(alertOpen === r.id ? null : r.id)}>
                            {r.alerts.length} {r.alerts.length === 1 ? 'Alert' : 'Alerts'} ▾
                          </button>
                          {alertOpen === r.id && (
                            <>
                              <div className="rp-scrim" onClick={() => setAlertOpen(null)} />
                              <div role="dialog" aria-label="Alerts on this transaction" className="rp-alert-pop">
                                <div style={{ display: 'flex', alignItems: 'center' }}><b style={{ fontSize: 14 }}>{r.alerts.length} {r.alerts.length === 1 ? 'Alert' : 'Alerts'} · Same Transaction</b><span style={{ flex: 1 }} />
                                  <button type="button" aria-label="Close" className="rp-x" onClick={() => setAlertOpen(null)}>✕</button></div>
                                <div className="rp-meta" style={{ marginTop: -4 }}>One row here, {r.alerts.length} rows in the Excel (one per alert).</div>
                                {r.alerts.map((a) => (
                                  <div key={a[2]} className="rp-alert-it"><span className="rp-code">{a[0]}</span><div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 700 }}>{a[1]}</div><div className="rp-meta">{a[2]} · {a[3]}</div></div></div>
                                ))}
                              </div>
                            </>
                          )}
                        </td>
                        <td><div className="rp-meta" style={{ fontWeight: 700 }}>{reportLabel(r.type)}</div><span className="rp-sub" style={{ color: sc[0], background: sc[1], borderColor: sc[0] + '33' }}>{r.sub}</span></td>
                        <td><div style={{ fontWeight: 700 }}>{r.scheme}</div><div className="rp-meta">Folio {r.folio} · {r.broker}</div></td>
                        <td><div style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{bk.acct}</div><div className="rp-meta">{bk.name}</div></td>
                        {hist && (
                          <td>
                            {r.rounds.length ? (
                              <button type="button" className="rp-hist" aria-expanded={ho} onClick={() => { setDrawer(r.id); setAlertOpen(null); }}>
                                <ReworkIcon size={15} color="#dc6009" />{historyLabel(r)}<span aria-hidden="true">▾</span>
                              </button>
                            ) : <span className="rp-none">No Rework</span>}
                          </td>
                        )}
                      </tr>
                    </Fragment>
                  );
                })}
                {!rows.length && (
                  <tr><td colSpan={9} className="rp-empty">No transactions match these filters. <button type="button" className="lnk" onClick={() => setF(EMPTY_FILTERS)}>Clear All Filters</button></td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="rp-foot"><span>Showing {rows.length} of {TRANSACTIONS.length} transactions</span></div>
        </div>
      </div>

      <Modal open={moreOpen} title="More Filters" onClose={() => setMoreOpen(false)} width={720}
        footer={<><button type="button" className="btn" onClick={() => setF({ ...f, more: {} })}>Clear All</button><button type="button" className="btn btnp" onClick={() => setMoreOpen(false)}>Apply</button></>}>
        <div className="rp-more-grid">
          {MORE_FILTERS.map(([l, k, opts]) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <b style={{ fontSize: 14 }}>{l}</b>
              {opts.map((v) => {
                const on = more(k).includes(v);
                return <button key={v} type="button" aria-pressed={on} className="rp-opt" onClick={() => toggleMore(k, v)}><CheckBox on={on} />{v}</button>;
              })}
            </div>
          ))}
        </div>
      </Modal>

      <MisHistoryDrawer txn={drTxn} onClose={() => setDrawer(null)} onOpen360={open360} onDownloadPdf={(pan) => setPdf(pan)} />
      <HistoryPdf pan={pdf} onClose={() => setPdf(null)} generatedBy={userLabel} />
    </div>
  );
}
