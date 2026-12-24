// Bulk screening job: one row per uploaded name; multiple-hit rows expand to their records (Call 6 filters).
import { Fragment, useMemo, useState } from 'react';
import { BackCircleIcon } from '@/shared/components/icons';
import { Pagination, paginate } from '@/shared/components/Pagination';
import { JOB_ID, JOB_FILE, PLACES_OF_BIRTH, SUGGESTION } from '../data/constants';
import { IN_IPRU, JOB_RESULT, JOB_ROWS, JOB_SHOWING, JOB_TILES, type JobFilter } from '../data/bulkJob';
import { buildHits, hitTemplates, nameVariant, subjectOf } from '../data/hits';
import { FILTER_GROUPS, passes, toFilterRecord } from '../logic/filters';
import { kxOf, useNs } from '../logic/store';
import { FilterBar } from '../components/Filters';
import { ChevronSmall, MatchInfo, Pill, SearchField, Two, TypeTags } from '../components/bits';
import { NotInvestorDialog } from '../dialogs/ReviewDialogs';
import { RecordDrawer } from '../dialogs/RecordDrawer';
import type { FilterState, WcType } from '../types';

type Tpl = ReturnType<typeof hitTemplates>[number];
const HT = hitTemplates('R*****', 'M*******', true);
const topIndexOf = (top: number) => { const k = HT.findIndex((h, i) => i > 0 && h[0] <= top); return k < 1 ? 1 : k; };
const recOfTpl = (h: Tpl, k: number, exact: boolean) => toFilterRecord({ res: '', str: h[0], types: h[6], cit: h[8], rule: h[3], dob: h[7], exact, k, cat: h[12] });

export function BulkJobPage() {
  const ns = useNs();
  const { s, toast, go, patch } = ns;
  const [jf, setJf] = useState<JobFilter>('all');
  const [bq, setBq] = useState('');
  const [flt, setFlt] = useState<FilterState>({});
  const [acc, setAcc] = useState<Record<number, boolean>>({ 3: true });
  const [notInv, setNotInv] = useState<{ n: string; pan: string } | null>(null);
  const [drawer, setDrawer] = useState<{ rec: number; i: number } | null>(null);
  const [page, setPage] = useState(1);

  const allRecords = useMemo(() => {
    const out: ReturnType<typeof toFilterRecord>[] = [];
    JOB_ROWS.forEach((r, i) => {
      if (r[2] === 'ex') out.push(recOfTpl(HT[0], i, true));
      else if (r[2] === 'pr') HT.slice(topIndexOf(r[5])).forEach((h, k) => out.push(recOfTpl(h, k + i, false)));
    });
    return out;
  }, []);
  const hasF = Object.keys(flt).length > 0;
  const q = bq.trim().toLowerCase();

  const rows = JOB_ROWS.map((r, i) => ({ r, i }))
    .filter(({ r, i }) => jf === 'all' || (jf === 'ip' ? r[2] === 'ex' && IN_IPRU[i] : r[2] === jf))
    .map(({ r, i }) => {
      const multi = r[2] === 'pr', single = r[2] === 'ex', none = r[2] === 'no';
      const st = multi ? topIndexOf(r[5]) : 0;
      const subs0 = multi ? HT.slice(st) : [];
      const subs = subs0.map((h, k) => ({ h, k })).filter((x) => passes(flt, recOfTpl(x.h, x.k + i, false)));
      const show = (!q || r[0].toLowerCase().indexOf(q) >= 0) && (none ? !hasF : single ? passes(flt, recOfTpl(HT[0], i, true)) : subs.length > 0);
      const top = single ? HT[0] : multi ? HT[st] : null;
      return { r, i, multi, single, none, st, subs0, subs, show, top, ip: single && !!IN_IPRU[i] };
    })
    .filter((x) => x.show);
  const slice = paginate(rows, page, 10);

  const open360 = (uid: string) => ns.openInvestor360({ src: JOB_ID, uid });
  const dSubj = drawer ? subjectOf(drawer.rec, s.form) : null;
  const dHits = dSubj ? buildHits(dSubj) : [];
  const dHit = drawer ? dHits.find((h) => h.i === drawer.i) ?? null : null;
  const dRow = drawer ? JOB_ROWS[drawer.rec] : null;
  const dIp = !!(drawer && dRow && dRow[2] === 'ex' && IN_IPRU[drawer.rec]);
  const openDetails = (rec: number, i: number) => { patch({ rec }); setDrawer({ rec, i }); };

  return (
    <>
      <section className="card ns-hits-head">
        <div className="ns-hh-row">
          <button type="button" className="back-btn" title="Back to Name Screening" onClick={() => go('landing')}><span className="back-circle"><BackCircleIcon /></span>Back</button>
          <div style={{ flex: 1, minWidth: 260 }}>
            <h2 className="h3" style={{ fontSize: 20 }}>{JOB_FILE}</h2>
            <div className="ns-meta" style={{ marginTop: 6 }}>
              {JOB_ID} · Uploaded by P**** S***** · Today, 09:15 · 100 rows (98 screened, 2 rejected · <button type="button" className="lnk" onClick={() => toast('Downloaded the 2 rejected rows with reasons.')}>Download</button>)
            </div>
          </div>
        </div>
      </section>

      <div className="ns-kpis five">
        {JOB_TILES.map(([k, l, n, t, c]) => (
          <button key={k} type="button" aria-pressed={jf === k} className={'ns-kpi' + (jf === k ? ' on' : '')} onClick={() => { setJf(k); setPage(1); }}>
            <span className="ns-kpi-n" style={{ color: c }}>{n}</span><span className="ns-kpi-l">{l}</span><span className="ns-meta">{t}</span>
          </button>
        ))}
      </div>

      <section className="card">
        <FilterBar records={allRecords} value={flt} onChange={(f) => { setFlt(f); setPage(1); }} quick={['band', 'type', 'cit', 'nt', 'yob']} groups={FILTER_GROUPS.map((g) => g[0]).filter((k) => k !== 'res')}
          lead={<SearchField label="Investor Name" value={bq} onChange={(v) => { setBq(v); setPage(1); }} placeholder="Search name" width={240} />} />
        <div className="ns-tbl-wrap">
          <table className="tbl ns-tbl">
            <thead><tr>
              <th style={{ width: 48 }}><span className="sr-only">Expand</span></th>
              <th>Investor Name</th><th>Place and Date of Birth</th><th>Result</th><th>IPru Investor</th><th>Hits</th><th>Match</th><th>Type</th><th>Action</th>
            </tr></thead>
            <tbody>
              {slice.rows.map(({ r, i, multi, single, st, subs0, subs, top, ip }) => {
                const open = multi && !!acc[i];
                const done = s.done[String(i)];
                const types: WcType[] = single ? r[6] : multi ? Array.from(new Set(subs0.flatMap((h) => h[6]))).slice(0, 4) : [];
                return (
                  <Fragment key={i}>
                    <tr className={open ? 'open' : undefined}>
                      <td>{multi && (
                        <button type="button" className="ns-acc" aria-expanded={open} aria-label={(open ? 'Collapse ' : 'Expand ') + subs0.length + ' records named ' + r[0]} onClick={() => setAcc({ ...acc, [i]: !open })}>
                          <ChevronSmall open={open} />
                        </button>
                      )}</td>
                      <td>
                        <div className="ns-v">{r[0]}</div>
                        {single && <button type="button" className="lnk ns-pan" onClick={() => (ip ? open360(r[1]) : setNotInv({ n: r[0], pan: r[1] }))}>PAN: {r[1]}</button>}
                        {done && <div className="ns-meta" style={{ color: '#1e7a4c' }}>✓ {done}</div>}
                      </td>
                      <td><Two a={single ? HT[0][7] : '—'} b={single ? PLACES_OF_BIRTH[i % PLACES_OF_BIRTH.length] : undefined} /></td>
                      <td><Pill color={JOB_RESULT[r[2]][1]} bg={JOB_RESULT[r[2]][2]}>{JOB_RESULT[r[2]][0]}</Pill></td>
                      <td>{single ? (ip ? <Pill color="#1e7a4c" bg="#edf4f1">Yes</Pill> : <Pill color="#5c6e89" bg="#f5f5f5">No</Pill>) : <span className="ns-dim">{multi ? 'No PAN' : '—'}</span>}</td>
                      <td><Two a={single ? '1 hit' : multi ? subs0.length + ' hits' : '0 hits'}
                        b={single ? '1 record' : multi ? (hasF ? subs.length + ' of ' + subs0.length + ' match filters' : subs0.length + ' records') : r[4] > 0 ? r[4] + ' weak hits hidden' : 'No Record Found'} /></td>
                      <td>{top ? <MatchInfo pct={top[0] + '%'} rule={top[3]} params={top[9]} label={'Matching criteria for row ' + (i + 1)} /> : <span className="ns-dim">No hit at or above 50%</span>}</td>
                      <td><TypeTags types={types} /></td>
                      <td>{single && <button type="button" className="lnk" onClick={() => openDetails(i, 0)}>Details</button>}</td>
                    </tr>
                    {open && subs.map(({ h, k }) => (
                      <tr key={k} className="ns-kid">
                        <td />
                        <td><div className="ns-v">{nameVariant(r[0], k)}</div></td>
                        <td><Two a={h[7]} b={PLACES_OF_BIRTH[(k + i) % PLACES_OF_BIRTH.length]} /></td>
                        <td><Pill color={SUGGESTION[h[1]][0]} bg={SUGGESTION[h[1]][1]}>{h[2]}</Pill></td>
                        <td><span className="ns-dim">No PAN</span></td>
                        <td><Two a="1 hit" b={'UID ' + (667 + st - 1 + k + 1)} /></td>
                        <td><MatchInfo pct={h[0] + '%'} rule={h[3]} params={h[9]} label={'Matching criteria for ' + (i + 1) + '.' + (k + 1)} /></td>
                        <td><TypeTags types={h[6]} /></td>
                        <td><button type="button" className="lnk" onClick={() => openDetails(i, k)}>Details</button></td>
                      </tr>
                    ))}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        {!rows.length && <div className="empty">No names match these filters. <button type="button" className="lnk" onClick={() => { setFlt({}); setBq(''); }}>Clear Filters</button></div>}
        <div className="pager"><span className="pager-sum">{JOB_SHOWING[jf]}</span>{slice.pageCount > 1 && <Pagination slice={slice} onPage={setPage} unit="names" />}</div>
      </section>

      <NotInvestorDialog who={notInv} onClose={() => setNotInv(null)} />
      {drawer && dSubj && (
        <RecordDrawer hit={dHit} nav={dHits.map((h) => h.i)} onNavigate={(i) => setDrawer({ ...drawer, i })} onClose={() => setDrawer(null)}
          subject={{ name: dSubj.name, pan: dSubj.pan, fromJob: true }} form={s.form} resolution={(s.res[kxOf(drawer.rec) + ':' + (dHit?.uid ?? '')]) || 'un'}
          showResolution={false} onMark={() => undefined} onToast={toast}
          job={{
            ipru: dIp,
            label: dRow && dRow[2] === 'ex' ? (dIp ? 'IPru investor · PAN ' + dRow[1] : 'Not an IPru investor · PAN ' + dRow[1] + ' is not in the IPru investor DB') : 'Not confirmed as an IPru investor · World-Check record has no PAN',
            onOpen360: () => { setDrawer(null); open360(dHit?.uid ?? '667'); },
          }} />
      )}
    </>
  );
}
