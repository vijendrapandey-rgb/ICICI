// Sub-pages with a sticky header: Screening History, Name Screening Data Sync (full history), Resolution Reviews.
import { useState } from 'react';
import { Pagination, paginate } from '@/shared/components/Pagination';
import { SubHeader } from '@/shared/components/SubHeader';
import { PEOPLE, daysAgoLabel, isoOf } from '../data/constants';
import { HISTORY } from '../data/bulkJob';
import { ALL_RUNS } from '../data/sync';
import { useNs } from '../logic/store';
import { DownloadIcon16, Pill, SearchField, SelectField, Tabs } from '../components/bits';
import { REVIEW_TABS, ReviewsTable, useReviewAct } from './LandingPage';
import type { ReviewStatus } from '../types';

const DlBtn = ({ onClick }: { onClick: () => void }) => <button type="button" className="btn" style={{ minHeight: 40 }} onClick={onClick}><DownloadIcon16 />Download Excel</button>;

// ---------------------------------------------------------------- Screening History
export function HistoryPage() {
  const { go, toast } = useNs();
  const [t, setT] = useState<'all' | 'single' | 'bulk'>('all');
  const [period, setPeriod] = useState<'7' | '30' | '90' | 'all'>('30');
  const [by, setBy] = useState('all');
  const [q, setQ] = useState('');
  const qq = q.trim().toLowerCase();
  const pass = (r: (typeof HISTORY)[number], ignoreType = false) =>
    (ignoreType || t === 'all' || r.type.toLowerCase() === t) && (period === 'all' || r.daysAgo <= +period) && (by === 'all' || r.by === by)
    && (!qq || r.id.toLowerCase().indexOf(qq) >= 0 || r.n.toLowerCase().indexOf(qq) >= 0);
  const rows = HISTORY.filter((r) => pass(r));
  const chips = [
    period !== '30' && { l: 'Period: ' + (period === 'all' ? 'All Time' : 'Last ' + period + ' days'), x: () => setPeriod('30') },
    by !== 'all' && { l: 'Screened By: ' + by, x: () => setBy('all') },
    qq && { l: 'Search: ' + q.trim(), x: () => setQ('') },
  ].filter(Boolean) as { l: string; x: () => void }[];
  const clearAll = () => { setPeriod('30'); setBy('all'); setQ(''); setT('all'); };
  const open = (r: (typeof HISTORY)[number]) => (r.opens === 'hits' ? go('hits', { rec: null }) : r.opens === 'job' ? go('job') : toast(r.id + ' opens in the full version.'));
  return (
    <>
      <SubHeader title="Screening History" description="Single name searches and bulk Excel uploads, newest first" onBack={() => go('landing')}
        actions={<DlBtn onClick={() => toast('Downloaded ' + rows.length + ' screenings as Excel.')} />} />
      <div className="ns-body">
        <section className="card">
          <Tabs value={t} onChange={setT} tabs={([['all', 'All'], ['single', 'Single'], ['bulk', 'Bulk']] as const).map(([k, l]) => ({ k, l, n: HISTORY.filter((r) => pass(r, true) && (k === 'all' || r.type.toLowerCase() === k)).length }))} />
          <div className="ns-controls">
            <SearchField label="Search" value={q} onChange={setQ} placeholder="Name, file name or screening ID" width={300} />
            <SelectField label="Period" value={period} onChange={setPeriod} options={[['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['all', 'All Time']]} />
            <SelectField label="Screened By" value={by} onChange={setBy} options={([['all', 'Anyone']] as [string, string][]).concat(PEOPLE.map((p) => [p, p]))} />
          </div>
          {chips.length > 0 && (
            <div className="filter-banner">
              <span style={{ color: '#5c6e89' }}>Filtered by:</span>
              {chips.map((c) => <span key={c.l} className="ns-fchip">{c.l}<button type="button" aria-label={'Remove ' + c.l} onClick={c.x}>×</button></span>)}
              <button type="button" className="lnk" onClick={clearAll}>Clear All</button>
            </div>
          )}
          <div className="ns-tbl-wrap">
            <table className="tbl ns-tbl">
              <thead><tr><th style={{ width: 56 }}><span className="sr-only">Type</span></th><th>Screened Name or File</th><th>Screening ID</th><th>Result</th><th>Screened By</th><th>Date and Time</th><th>Action</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><span className={'ns-ticon' + (r.type === 'Bulk' ? ' bulk' : '')} aria-label={r.type}>{r.type === 'Bulk' ? 'XLS' : 'ID'}</span></td>
                    <td><div className="ns-v">{r.n}</div><div className="ns-meta">{r.type} screening</div></td>
                    <td>{r.id}</td>
                    <td>
                      <div className="ns-v">{r.type === 'Bulk' ? r.result.toLocaleString('en-IN') + ' names' : r.result + ' hit' + (r.result === 1 ? '' : 's')}</div>
                      <div className="ns-meta" style={{ color: r.exact ? '#1e7a4c' : undefined }}>
                        {r.type === 'Bulk' ? r.exact + ' exact · ' + r.multiple + ' multiple hits · ' + (r.result - r.exact - r.multiple).toLocaleString('en-IN') + ' no match' : r.result === 0 ? 'No Match' : r.exact ? 'Exact Match (PAN)' : 'No Exact Match'}
                      </div>
                    </td>
                    <td>{r.by}</td>
                    <td><div className="ns-v">{daysAgoLabel(r.daysAgo)}</div><div className="ns-meta">{r.time}</div></td>
                    <td><button type="button" className="lnk" onClick={() => open(r)}>Open</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!rows.length && <div className="empty">No screenings match these filters. <button type="button" className="lnk" onClick={clearAll}>Clear All</button></div>}
          <div className="pager-sum">{rows.length ? 'Showing ' + rows.length + ' of ' + rows.length + ' screenings' : 'No screenings'}</div>
        </section>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Name Screening Data Sync (full history, 10 per page)
export function SyncHistoryPage({ onOpenSyncFile }: { onOpenSyncFile: (runIndex: number) => void }) {
  const { go, toast } = useNs();
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [st, setSt] = useState<'all' | 'ok' | 'fail'>('all');
  const [page, setPage] = useState(1);
  const qq = q.trim().toLowerCase();
  const all = ALL_RUNS.map((r, k) => ({ r, k })).filter(({ r }) =>
    (!qq || r[1].toLowerCase().indexOf(qq) >= 0 || r[0].toLowerCase().indexOf(qq) >= 0) && (!from || isoOf(r[0]) >= from) && (!to || isoOf(r[0]) <= to) && (st === 'all' || (st === 'ok') === (r[2] === 'ok')));
  const slice = paginate(all, page, 10);
  const hasF = !!(qq || from || to || st !== 'all');
  const reset = (fn: () => void) => { fn(); setPage(1); };
  const clear = () => reset(() => { setQ(''); setFrom(''); setTo(''); setSt('all'); });
  return (
    <>
      <SubHeader title="Name Screening Data Sync" description="Every World-Check delta run (11:30 and 23:30), newest first" onBack={() => go('landing')}
        actions={<DlBtn onClick={() => toast('Downloaded ' + all.length + ' sync runs as Excel.')} />} />
      <div className="ns-body">
        <section className="card">
          <div className="ns-controls">
            <SearchField label="Search" value={q} onChange={(v) => reset(() => setQ(v))} placeholder="File name or date" />
            <label className="fld"><span>From</span><input className="inp" type="date" value={from} onChange={(e) => reset(() => setFrom(e.target.value))} /></label>
            <label className="fld"><span>To</span><input className="inp" type="date" value={to} onChange={(e) => reset(() => setTo(e.target.value))} /></label>
            <SelectField label="Status" value={st} onChange={(v) => reset(() => setSt(v))} options={[['all', 'All Runs'], ['ok', 'Received'], ['fail', 'Not Received']]} />
            {hasF && <button type="button" className="lnk ns-clear" onClick={clear}>Clear</button>}
          </div>
          <div className="ns-tbl-wrap">
            <table className="tbl ns-tbl">
              <thead><tr><th>Run</th><th>File</th><th>Status</th><th>Added</th><th>Modified</th><th>Deleted</th><th>iPru Inv.</th><th>Action</th></tr></thead>
              <tbody>
                {slice.rows.map(({ r, k }) => {
                  const ok = r[2] === 'ok';
                  return (
                    <tr key={r[0]} className={ok ? undefined : 'ns-fail'}>
                      <td>{r[0]}</td><td>{r[1]}</td>
                      <td>{ok ? <Pill color="#1e7a4c" bg="#edf4f1">Received</Pill> : <Pill color="#b3261e" bg="#fff2f2">Not Received</Pill>}</td>
                      <td>{ok ? '+' + r[3] : '—'}</td><td>{ok ? r[4] : '—'}</td><td>{ok ? r[5] : '—'}</td>
                      <td><span style={{ fontWeight: 800, color: ok && r[6] ? '#b3261e' : '#5c6e89' }}>{ok ? r[6] : '—'}</span></td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <button type="button" className="lnk" onClick={() => (ok ? onOpenSyncFile(k) : toast('No file arrived for this run. IT was alerted automatically.'))}>{ok ? 'View Records' : 'Missed'}</button>
                          {ok && <button type="button" className="icon-btn ns-ib32" aria-label={'Download ' + r[1]} title="Download Excel" onClick={() => toast('Downloaded ' + r[1] + ' (' + (r[3] + r[4] + r[5]) + ' records) as Excel.')}><DownloadIcon16 /></button>}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!all.length && <div className="empty">No sync runs match these filters. <button type="button" className="lnk" onClick={clear}>Clear</button></div>}
          <Pagination slice={slice} onPage={setPage} unit="sync runs" ariaLabel="Sync run pages" />
        </section>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Resolution Reviews (all)
export function ReviewsPage() {
  const { allReviews, go, toast } = useNs();
  const act = useReviewAct();
  const [tab, setTab] = useState<ReviewStatus | 'all'>('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const qq = q.trim().toLowerCase();
  const list = allReviews.filter((x) => (tab === 'all' || x.st === tab) && (!qq || (x.id + ' ' + x.src + ' ' + x.by).toLowerCase().indexOf(qq) >= 0));
  const slice = paginate(list, page, 25);
  return (
    <>
      <SubHeader title="Resolution Reviews" description="Every batch of hit resolutions sent to the reviewer, newest first" onBack={() => go('landing')}
        actions={<DlBtn onClick={() => toast('Downloaded ' + list.length + ' review batches as Excel.')} />} />
      <div className="ns-body">
        <section className="card">
          <Tabs value={tab} onChange={(k) => { setTab(k); setPage(1); }} tabs={REVIEW_TABS.map(([k, l]) => ({ k, l, n: k === 'all' ? allReviews.length : allReviews.filter((x) => x.st === k).length }))} />
          <div className="ns-controls"><SearchField label="Search" value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Batch, screening or submitter" width={320} /></div>
          <ReviewsTable rows={slice.rows} onAct={act} />
          {!list.length && <div className="empty">No review batches match.</div>}
          <Pagination slice={slice} onPage={setPage} unit="review batches" ariaLabel="Review pages" />
        </section>
      </div>
    </>
  );
}
