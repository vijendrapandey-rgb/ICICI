// All records of one World-Check sync file, as a page (step 'syncf') instead of an overlay (25 Dec).
// Every UID opens the World-Check record in the side drawer, so overlays never stack.
import { useMemo, useState } from 'react';
import { SubHeader } from '@/shared/components/SubHeader';
import { Pagination, paginate } from '@/shared/components/Pagination';
import { ALL_RUNS, countOf, syncRecords } from '../data/sync';
import { SyncRecordsTable } from '../components/SyncRecordsTable';
import { DownloadIcon16, SearchField, SelectField, Tabs } from '../components/bits';
import { RecordDrawer } from '../dialogs/RecordDrawer';
import { useNs } from '../logic/store';
import type { Hit, SyncKid, SyncRecord, SyncTab } from '../types';

type ResultFilter = 'all' | 'ex' | 'pr' | 'no' | 'ip';

/** A World-Check record opened from its UID: the drawer shows the record only, no comparison or resolution. */
function wcHitOf(x: SyncRecord | SyncKid, i: number, parent?: SyncRecord): Hit {
  const pct = parseInt(('pct' in x && x.pct) || '0', 10) || 0;
  const exact = false; // no subject to compare: the drawer shows the World-Check record only
  return {
    i, uid: x.uid, str: pct, cat: pct >= 85 ? 'hi' : pct >= 60 ? 'rv' : 'fp', catL: pct >= 85 ? 'Potential Match' : pct >= 60 ? 'Review' : 'Likely False Positive',
    rule: x.rule || 'Fuzzy Name Match', name: x.n, alias: '', types: x.types, dob: x.dob || '—', cit: 'India', mo: x.why,
    ci: 2, cc: 1, sub: x.types.indexOf('PEP') >= 0 ? 'PEP N' : 'CRIME - FINANCIAL', note: parent ? 'Possible match for ' + parent.n : '', exact, mand: false,
  };
}

export function SyncRecordsPage({ onNotInvestor }: { onNotInvestor: (n: string, pan: string) => void }) {
  const ns = useNs();
  const { s, go, toast } = ns;
  const runIndex = s.syncRun;
  const [tab, setTab] = useState<SyncTab>('add');
  const [q, setQ] = useState('');
  const [res, setRes] = useState<ResultFilter>('all');
  const [page, setPage] = useState(1);
  const [wc, setWc] = useState<string | null>(null);
  const run = ALL_RUNS[runIndex];
  const all = useMemo(() => syncRecords(run, runIndex, tab, true), [run, runIndex, tab]);
  const qq = q.trim().toLowerCase();
  const list = all.filter((x) => (!qq || x.uid.indexOf(qq) >= 0 || x.n.toLowerCase().indexOf(qq) >= 0)
    && (res === 'all' || (res === 'ex' && x.kind === 'single') || (res === 'pr' && x.kind === 'multi') || (res === 'no' && x.kind === 'none') || (res === 'ip' && x.ipru)));
  const slice = paginate(list, page, 25);
  const total = run[3] + run[4] + run[5];
  const reset = (fn: () => void) => { fn(); setPage(1); };

  // Drawer list: every record on this page plus the children of multi-hit records, in table order.
  const wcList = useMemo(() => {
    const out: Hit[] = [];
    slice.rows.forEach((x) => {
      out.push(wcHitOf(x, out.length));
      x.kids.forEach((k) => out.push(wcHitOf(k, out.length, x)));
    });
    return out;
  }, [slice.rows]);
  const wcHit = wc ? wcList.find((h) => h.uid === wc) ?? null : null;
  const backLabel = s.syncFrom === 'synch' ? 'Name Screening Data Sync' : 'Name Screening';

  return (
    <>
      <SubHeader title={run[1]} onBack={() => go(s.syncFrom)}
        description={'Sync run ' + run[0] + ' · ' + total.toLocaleString('en-IN') + ' records · ' + run[6] + ' IPru investor match' + (run[6] === 1 ? '' : 'es')}
        actions={<button type="button" className="btn" title={'Back goes to ' + backLabel} onClick={() => toast('Downloaded ' + run[1] + ' · ' + countOf(run, tab) + ' ' + tab + ' records as Excel.')}><DownloadIcon16 />Download Excel</button>} />
      <div className="ns-body">
        <section className="card">
          <Tabs value={tab} onChange={(t) => { setTab(t); setPage(1); setWc(null); }}
            tabs={[{ k: 'add', l: 'Added', n: run[3] }, { k: 'mod', l: 'Modified', n: run[4] }, { k: 'del', l: 'Deleted', n: run[5] }]} />
          <div className="ns-controls">
            <SearchField label="Search" value={q} onChange={(v) => reset(() => setQ(v))} placeholder="UID or name" />
            <SelectField label="Result" value={res} onChange={(v) => reset(() => setRes(v))}
              options={[['all', 'All Results'], ['ex', 'Exact Match'], ['pr', 'Multiple Hits'], ['no', 'No Match'], ['ip', 'IPru Investors Only']]} />
            {(qq || res !== 'all') && <button type="button" className="lnk ns-clear" onClick={() => reset(() => { setQ(''); setRes('all'); })}>Clear</button>}
          </div>
          <SyncRecordsTable key={tab + slice.page} records={slice.rows} runLabel={run[0]} onToast={toast}
            onOpen360={(src, uid) => ns.openInvestor360({ src, uid })} onNotInvestor={onNotInvestor} onOpenUid={setWc} />
          {!list.length && <div className="empty">No records match. <button type="button" className="lnk" onClick={() => reset(() => { setQ(''); setRes('all'); })}>Clear</button></div>}
          <Pagination slice={slice} onPage={(p) => { setPage(p); setWc(null); }} unit="records" ariaLabel="Record pages" />
        </section>
      </div>
      <RecordDrawer key={wc ?? ''} hit={wcHit} nav={wcList.map((h) => h.i)} onNavigate={(i) => setWc(wcList[i]?.uid ?? null)} onClose={() => setWc(null)}
        subject={{ name: wcHit?.name ?? '', pan: '', fromJob: true }} form={s.form} resolution="un" uidOnly showResolution={false} onMark={() => undefined} onToast={toast} />
    </>
  );
}
