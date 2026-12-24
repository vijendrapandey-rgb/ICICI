// Name Screening landing: single / bulk screening, the World-Check data sync tracker, and resolution reviews.
import { Fragment, useState } from 'react';
import { RadioMark } from '@/shared/components/ui';
import { FORM_EMPTY, REVIEW_STATUS, isoOf } from '../data/constants';
import { RECENT_RUNS } from '../data/sync';
import { useNs } from '../logic/store';
import { DownloadIcon16, Pill, Tabs } from '../components/bits';
import type { ReviewBatch, ReviewStatus, ScreeningForm } from '../types';

export interface LandingProps {
  onOpenSyncFile: (runIndex: number) => void;
}

export function LandingPage({ onOpenSyncFile }: LandingProps) {
  return (
    <>
      <ScreeningCard />
      <SyncTracker onOpenSyncFile={onOpenSyncFile} />
      <ReviewsCard />
    </>
  );
}

// ---------------------------------------------------------------- screening (single + bulk)
function Radio<V extends string>({ label, value, options, onPick }: { label: string; value: V; options: [V, string][]; onPick: (v: V) => void }) {
  return (
    <div className="fld">
      <span>{label}</span>
      <div role="radiogroup" aria-label={label} className="ns-radios row">
        {options.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} className={'ns-radio' + (value === v ? ' on' : '')} onClick={() => onPick(v)}><RadioMark on={value === v} />{l}</button>
        ))}
      </div>
    </div>
  );
}

function Inp({ label, value, onChange, placeholder, help, opt, max }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; help?: string; opt?: string; max?: number }) {
  return (
    <label className="fld">
      <span>{label}{opt && <span className="opt"> · {opt}</span>}</span>
      <input className="inp" value={value} placeholder={placeholder} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      {help && <span className="help">{help}</span>}
    </label>
  );
}

function ScreeningCard() {
  const { s, patch, go, toast } = useNs();
  const F = s.form;
  const [altQ, setAltQ] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [file, setFile] = useState(false);
  const set = <K extends keyof ScreeningForm>(k: K, v: ScreeningForm[K]) => { patch({ form: { ...F, [k]: v } }); setErr(null); };
  const addAlt = (v: string) => { const t = v.replace(/;/g, '').trim(); if (t) patch({ form: { ...F, alts: F.alts.concat([t]) } }); setAltQ(''); };
  const isInd = F.ent !== 'ent';
  const screen = () => {
    if (!F.name.trim()) { setErr('Enter a name to screen. Everything else is optional, but each detail you add cuts false hits.'); return; }
    go('hits', { rec: null });
  };
  return (
    <section className="card">
      <div className="tabs" role="tablist" style={{ gap: 24 }}>
        {([['single', 'Single Screening'], ['bulk', 'Bulk Screening']] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={s.mode === k} className={'tab ns-mode' + (s.mode === k ? ' on' : '')} onClick={() => patch({ mode: k })}>{l}</button>
        ))}
        <span style={{ flex: 1 }} />
        <button type="button" className="lnk" onClick={() => go('history')}>Screening History</button>
      </div>

      {s.mode === 'single' ? (
        <div className="ns-form">
          <div className="ns-form-row">
            <Radio label="Entity Type" value={F.ent} options={[['ind', 'Individual'], ['ent', 'Entity'], ['u', 'Unspecified']]} onPick={(v) => set('ent', v)} />
            <label className="fld">
              <span>{F.ent === 'ent' ? 'Entity Name' : F.ent === 'u' ? 'Name' : 'Full Name'}</span>
              <input className="inp" style={err ? { borderColor: '#b3261e' } : undefined} value={F.name} aria-invalid={!!err}
                placeholder={F.ent === 'ent' ? 'e.g. V**** T**** H******* LLC' : F.ent === 'u' ? 'Person or entity name' : 'e.g. R***** K. M*******'} onChange={(e) => set('name', e.target.value)} />
              {err && <span className="err">{err}</span>}
            </label>
            <div className="fld">
              <span>Alternate Names <span className="opt">· press Enter or ; to add</span></span>
              <div className="ns-alts">
                {F.alts.map((a, i) => (
                  <span key={i} className="ns-fchip">{a}<button type="button" aria-label={'Remove ' + a} onClick={() => patch({ form: { ...F, alts: F.alts.filter((_, j) => j !== i) } })}>×</button></span>
                ))}
                <input value={altQ} placeholder="Add alias or previous name" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAlt(altQ); } }}
                  onChange={(e) => { const v = e.target.value; if (v.endsWith(';')) addAlt(v.slice(0, -1)); else setAltQ(v); }} />
              </div>
            </div>
          </div>
          <div className="ns-form-row">
            <Inp label="PAN" opt="optional" value={F.pan} onChange={(v) => set('pan', v)} placeholder="ABCD*****F" max={10} help="Enables exact-match and links the result to the investor's case." />
            <Inp label="World-Check UID" value={F.uid} onChange={(v) => set('uid', v)} placeholder="e.g. 5180311" help="Finds that one World-Check record directly." />
            <div className="fld">
              <span>Other Identification</span>
              <div className="ns-trio">
                <input className="inp" aria-label="ID type" value={F.idt} placeholder="ID type" onChange={(e) => set('idt', e.target.value)} />
                <input className="inp" aria-label="Issuer" value={F.iss} placeholder="Issuer/Co." onChange={(e) => set('iss', e.target.value)} />
                <input className="inp" aria-label="ID number" value={F.idn} placeholder="ID no." onChange={(e) => set('idn', e.target.value)} />
              </div>
            </div>
          </div>
          {isInd ? (
            <>
              <div className="ns-form-row">
                <Radio label="Gender" value={F.g} options={[['m', 'Male'], ['f', 'Female'], ['u', 'Unspecified']]} onPick={(v) => set('g', v)} />
                <fieldset className="fld ns-fs">
                  <legend>DOB <span className="opt">· if date unavailable, year also is fine</span></legend>
                  <div className="ns-trio dob">
                    <input className="inp" aria-label="Day" value={F.d} placeholder="DD" maxLength={2} onChange={(e) => set('d', e.target.value)} />
                    <input className="inp" aria-label="Month" value={F.m} placeholder="MM" maxLength={2} onChange={(e) => set('m', e.target.value)} />
                    <input className="inp" aria-label="Year" value={F.y} placeholder="YYYY" maxLength={4} onChange={(e) => set('y', e.target.value)} />
                  </div>
                </fieldset>
                <Inp label="Place of Birth" value={F.pob} onChange={(v) => set('pob', v)} placeholder="City" />
              </div>
              <div className="ns-form-row two">
                <Inp label="Country Location" value={F.ctry} onChange={(v) => set('ctry', v)} placeholder="Country of residence / registration" />
                <Inp label="Citizenship" value={F.cit} onChange={(v) => set('cit', v)} placeholder="Country" />
              </div>
            </>
          ) : (
            <div className="ns-form-row two"><Inp label="Country Location" value={F.ctry} onChange={(v) => set('ctry', v)} placeholder="Country of residence / registration" /></div>
          )}
          <div className="ns-form-act">
            <button type="button" className="btn" onClick={() => { patch({ form: FORM_EMPTY }); setAltQ(''); setErr(null); }}>Reset</button>
            <button type="button" className="btn btnp" onClick={screen}>Screen</button>
          </div>
        </div>
      ) : (
        <div className="ns-bulk">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div className="ns-v">Upload One Investor per Row</div>
              <p className="sub" style={{ marginTop: 4 }}>Required column: Name. Recommended: PAN, DOB, Citizenship, Entity type. Up to 5,000 rows per file.</p>
            </div>
            <button type="button" className="btn" onClick={() => toast('Template downloaded: Nirikshan_NameScreening_Template.xlsx')}><DownloadIcon16 />Download Template</button>
          </div>
          {!file ? (
            <div className="ns-drop">
              <div className="ns-v">Drag &amp; drop your file here</div>
              <div className="ns-meta">Accepted format: .xlsx</div>
              <button type="button" className="btn" onClick={() => setFile(true)}>Browse Files</button>
            </div>
          ) : (
            <div className="ns-file">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1 }}><div className="ns-v">Investor_Screening_Oct.xlsx</div><div className="ns-meta">100 rows · 48 KB</div></div>
                <button type="button" className="lnk" onClick={() => setFile(false)}>Remove</button>
              </div>
              <div className="ns-file-chk">
                <span style={{ color: '#1e7a4c' }}>✓ 98 rows ready</span>
                <span style={{ color: '#b3261e' }}>2 rows rejected · Name missing <button type="button" className="lnk" onClick={() => toast('Downloaded the 2 rejected rows with reasons.')}>Download</button></span>
                <span>41 rows without PAN · no exact match possible</span>
              </div>
            </div>
          )}
          <div className="ns-form-act">
            <button type="button" className="btn btnp" onClick={() => { if (!file) { toast('Browse and select an .xlsx file first.'); return; } setFile(false); go('job'); }}>Start Screening 98 Records</button>
          </div>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- World-Check data sync tracker (preview)
function SyncTracker({ onOpenSyncFile }: { onOpenSyncFile: (runIndex: number) => void }) {
  const ns = useNs();
  const { toast, go } = ns;
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const qq = q.trim().toLowerCase();
  const runs = RECENT_RUNS.map((r, i) => ({ r, i })).filter(({ r }) => (!qq || r[1].toLowerCase().indexOf(qq) >= 0) && (!from || isoOf(r[0]) >= from) && (!to || isoOf(r[0]) <= to));
  const hasF = !!(qq || from || to);
  return (
    <section className="card">
      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 360px' }}>
          <h2 className="h3">Name Screening Data Sync</h2>
          <p className="sub" style={{ marginTop: 4 }}>World-Check changes arrive at 11:30 and 23:30. IPru investors that match by PAN are screened automatically (priority queue); no need to upload or initiate again.</p>
        </div>
        <div className="ns-controls">
          <label className="fld" style={{ width: 220 }}><span>File Name</span>
            <span className="search-inp"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5c6e89" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input className="inp" value={q} placeholder="Search file name" onChange={(e) => setQ(e.target.value)} /></span></label>
          <label className="fld"><span>From</span><input className="inp" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="fld"><span>To</span><input className="inp" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          {hasF && <button type="button" className="lnk ns-clear" onClick={() => { setQ(''); setFrom(''); setTo(''); }}>Clear</button>}
        </div>
      </div>
      <div className="ns-tbl-wrap">
        <table className="tbl ns-tbl">
          <thead><tr><th>Run</th><th>File</th><th>Status</th><th>Added</th><th>Modified</th><th>Deleted</th><th>iPru Inv.</th><th>Action</th></tr></thead>
          <tbody>
            {runs.map(({ r, i }) => {
              const ok = r[2] === 'ok';
              return (
                <Fragment key={r[0]}>
                  <tr className={ok ? undefined : 'ns-fail'}>
                    <td>{r[0]}</td><td>{r[1]}</td>
                    <td>{ok ? <Pill color="#1e7a4c" bg="#edf4f1">Received</Pill> : <Pill color="#b3261e" bg="#fff2f2">Not Received</Pill>}</td>
                    <td>{ok ? '+' + r[3] : '—'}</td><td>{ok ? r[4] : '—'}</td><td>{ok ? r[5] : '—'}</td>
                    <td><span style={{ fontWeight: 800, color: ok && r[6] ? '#b3261e' : '#5c6e89' }}>{ok ? r[6] : '—'}</span></td>
                    <td>
                      <button type="button" className="lnk"
                        onClick={() => { if (!ok) { toast('No file arrived for this run. IT was alerted automatically at 11:45.'); return; } onOpenSyncFile(i); }}>
                        {ok ? 'View Records' : 'Missed'}
                      </button>
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {!runs.length && <div className="empty">No sync runs match these filters. <button type="button" className="lnk" onClick={() => { setQ(''); setFrom(''); setTo(''); }}>Clear</button></div>}
      <div style={{ display: 'flex', justifyContent: 'center' }}><button type="button" className="btn" onClick={() => go('synch')}>View Full Sync History</button></div>
    </section>
  );
}

// ---------------------------------------------------------------- resolution reviews (preview)
export function reviewAction(b: ReviewBatch) {
  return b.st === 'sub' ? 'Review' : b.st === 'appr' ? 'Audit Report' : 'View Remark';
}

export function ReviewsTable({ rows, onAct }: { rows: ReviewBatch[]; onAct: (b: ReviewBatch) => void }) {
  return (
    <div className="ns-tbl-wrap">
      <table className="tbl ns-tbl">
        <thead><tr><th>Batch</th><th>Screening</th><th>Submitted By</th><th>Resolutions</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.k}>
              <td>{b.id}</td><td>{b.src}</td>
              <td><div className="ns-v">{b.by}</div><div className="ns-meta">{b.at}</div></td>
              <td><div className="ns-v">{b.n} hits</div><div className="ns-meta">{b.cnt.pos} positive · {b.cnt.poss} possible · {b.cnt.fal} false</div></td>
              <td><Pill color={REVIEW_STATUS[b.st][1]} bg={REVIEW_STATUS[b.st][2]}>{REVIEW_STATUS[b.st][0]}{(b.round || 1) > 1 && b.st === 'sub' ? ' · Round ' + b.round : ''}</Pill></td>
              <td><button type="button" className="lnk" onClick={() => onAct(b)}>{reviewAction(b)}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function useReviewAct() {
  const { patch, toast } = useNs();
  return (b: ReviewBatch) => (b.st === 'sub' ? patch({ reviewKey: b.k })
    : b.st === 'appr' ? toast('Audit report ' + b.id + ' downloaded as PDF · approved by N*** J**** on ' + b.rat + '.')
    : patch({ remarkKey: b.k }));
}

export const REVIEW_TABS: [ReviewStatus | 'all', string][] = [['all', 'All'], ['sub', 'Awaiting Review'], ['ret', 'Returned'], ['appr', 'Approved']];

function ReviewsCard() {
  const { allReviews, go } = useNs();
  const act = useReviewAct();
  const [tab, setTab] = useState<ReviewStatus | 'all'>('all');
  const list = allReviews.filter((x) => tab === 'all' || x.st === tab);
  return (
    <section className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h2 className="h3">Resolution Reviews</h2>
        <Pill color="#9a4a06" bg="#fff4e5">{allReviews.filter((x) => x.st === 'sub').length} Awaiting Review</Pill>
        <span style={{ flex: 1 }} />
        <span className="ns-meta">Maker or checker resolutions go to the reviewer. The audit report unlocks after approval.</span>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={REVIEW_TABS.map(([k, l]) => ({ k, l, n: k === 'all' ? allReviews.length : allReviews.filter((x) => x.st === k).length }))} />
      <ReviewsTable rows={list.slice(0, 5)} onAct={act} />
      {!list.length && <div className="empty">No review batches here.</div>}
      <div style={{ display: 'flex', justifyContent: 'center' }}><button type="button" className="btn" onClick={() => go('rvall')}>View All {list.length} Review Batches</button></div>
    </section>
  );
}
