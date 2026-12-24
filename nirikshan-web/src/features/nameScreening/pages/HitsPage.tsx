// Hits of one screening (single search or a bulk-job row): resolve each hit, choose the outcome, send to the reviewer.
import { useMemo, useState } from 'react';
import { CheckBox } from '@/shared/components/ui';
import { BackCircleIcon } from '@/shared/components/icons';
import { JOB_ID, JOB_FILE, OUTCOMES, REASONS, RESOLUTION, REVIEWER, SINGLE_ID, type OutcomeKey } from '../data/constants';
import { buildHits, subjectOf } from '../data/hits';
import { auditRows } from '../logic/audit';
import { filterChips, passes, toFilterRecord, FILTER_GROUPS } from '../logic/filters';
import { doneKeyOf, kxOf, srcOf, useNs } from '../logic/store';
import { FilterBar } from '../components/Filters';
import { DownloadIcon16, MatchInfo, TypeTags } from '../components/bits';
import { AuditReportDialog, ReasonDialog, type ReasonRequest } from '../dialogs/HitDialogs';
import { RecordDrawer } from '../dialogs/RecordDrawer';
import type { FilterState, Hit, Resolution } from '../types';

type KpiKey = 'all' | 'ex' | 'ip';

export function HitsPage() {
  const ns = useNs();
  const { s, patch, toast, go } = ns;
  const rec = s.rec, fromJob = rec != null, kx = kxOf(rec);
  const subj = subjectOf(rec, s.form);
  const H = useMemo(() => buildHits(subj), [subj.rec, subj.name, subj.pan, subj.exact]); // eslint-disable-line react-hooks/exhaustive-deps

  const [kpi, setKpi] = useState<KpiKey>('all');
  const [showAll, setShowAll] = useState(false);
  const [flt, setFlt] = useState<FilterState>({});
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [menu, setMenu] = useState<string | null>(null);
  const [out, setOut] = useState<Partial<Record<OutcomeKey, boolean>>>({});
  const [rem, setRem] = useState('');
  const [drawer, setDrawer] = useState<number | null>(null);
  const [reason, setReason] = useState<ReasonRequest | null>(null);
  const [audit, setAudit] = useState(false);

  const resOf = (uid: string): Resolution => s.res[kx + ':' + uid] || 'un';
  const vis = H.filter((h) => showAll || h.str >= 50);
  const recOf = (h: Hit) => toFilterRecord({ res: RESOLUTION[resOf(h.uid)][0], str: h.str, types: h.types, cit: h.cit, rule: h.rule, dob: h.dob, exact: h.exact, k: h.i, cat: h.sub });
  const rows = vis.filter((h) => passes(flt, recOf(h)) && (kpi === 'all' || h.exact));
  const hidden = H.filter((h) => h.str < 50).length;
  const main = H.filter((h) => h.str >= 50);
  const selIds = Object.keys(sel).filter((k) => sel[k]);
  const nRes = main.filter((h) => resOf(h.uid) !== 'un').length;
  const nPos = main.filter((h) => resOf(h.uid) === 'pos').length;
  const nPoss = main.filter((h) => resOf(h.uid) === 'poss').length;
  const allDone = nRes === main.length;
  const mandOpen = main.some((h) => h.mand && resOf(h.uid) !== 'fal');
  const doneRec = s.done[doneKeyOf(rec)];
  const myRv = s.myReviews[kx] ? ns.allReviews.find((x) => x.k === kx) ?? null : null;
  const allOn = rows.length > 0 && rows.every((r) => sel[r.uid]);
  const catLabel = fromJob ? 'Bulk Screening' : ({ ind: 'Individual', ent: 'Entity', u: 'Unspecified' } as const)[s.form.ent];

  // ---- marking
  const suggest = (ids: string[], to: Exclude<Resolution, 'un'>) => {
    if (to !== 'fal') return REASONS[to][0];
    const h = H.find((x) => x.uid === ids[0]);
    if (!h) return REASONS.fal[3];
    const n = h.mo.filter((m) => m[1] === 'n').map((m) => m[0]);
    return n.indexOf('DOB') >= 0 ? REASONS.fal[0] : n.indexOf('Nationality') >= 0 ? REASONS.fal[1] : REASONS.fal[3];
  };
  const ask = (ids: string[], to: Resolution) => {
    setMenu(null);
    if (!ids.length) { toast('Select at least one hit first.'); return; }
    if (to === 'un') { patch((p) => { const o = { ...p.res }; ids.forEach((u) => delete o[kx + ':' + u]); return { res: o }; }); return; }
    setReason({ ids, to, suggested: suggest(ids, to) });
  };
  const confirmReason = (r: string, m: string) => {
    if (!reason) return;
    const { ids, to } = reason;
    const at = new Date();
    const stamp = String(at.getDate()).padStart(2, '0') + '-' + at.toLocaleString('en-GB', { month: 'short' }) + '-' + at.getFullYear() + ' ' + String(at.getHours()).padStart(2, '0') + ':' + String(at.getMinutes()).padStart(2, '0');
    patch((p) => {
      const res = { ...p.res }, remarks = { ...p.remarks };
      ids.forEach((u) => { res[kx + ':' + u] = to; remarks[kx + ':' + u] = { r, m, at: stamp }; });
      return { res, remarks };
    });
    setReason(null); setSel({});
    toast(ids.length + ' hit' + (ids.length > 1 ? 's' : '') + ' marked ' + RESOLUTION[to][0] + ' · ' + r);
  };

  // ---- outcome
  const outcomes = OUTCOMES.map(([k, l, t]) => {
    const dis = k === 'clear' ? nPos > 0 || mandOpen : nPos + nPoss === 0;
    return {
      k, l, dis, on: !!out[k] && !dis,
      t: dis ? (k === 'clear' ? (mandOpen && nPos === 0 ? 'Blocked: sanctions hit needs escalation' : 'Not available: a hit is marked Positive') : 'Needs a Positive or Possible hit') : t,
    };
  });
  const toggleOut = (k: OutcomeKey, dis: boolean) => {
    if (dis) return;
    if (k === 'clear') { setOut(out.clear ? {} : { clear: true }); return; }
    const n = { ...out }; delete n.clear;
    if (n[k]) delete n[k]; else n[k] = true;
    setOut(n);
  };
  const outLabel = OUTCOMES.filter(([k]) => outcomes.find((o) => o.k === k)?.on).map(([, l]) => l).join(' + ');
  const submit = () => {
    if (!allDone) { toast('Resolve the ' + (main.length - nRes) + ' unresolved hits first.'); return; }
    if (!outLabel) { toast('Choose an outcome.'); return; }
    if (!rem.trim()) { toast('Add a remark for the reviewer.'); return; }
    const cnt = { pos: H.filter((h) => resOf(h.uid) === 'pos').length, poss: H.filter((h) => resOf(h.uid) === 'poss').length, fal: H.filter((h) => resOf(h.uid) === 'fal').length };
    const id = ns.submitReview(rec, subj.name, outLabel, rem.trim(), H.length, cnt);
    if (fromJob) go('job');
    toast('Sent to reviewer ' + REVIEWER + ' as ' + id + '. The audit report unlocks once it is approved.');
  };

  // ---- audit
  const startAudit = () => {
    if (myRv?.st === 'appr') { setAudit(true); return; }
    toast(myRv?.st === 'sub' ? 'The audit report unlocks once the reviewer approves ' + myRv.id + '.'
      : myRv?.st === 'ret' ? 'The reviewer returned ' + myRv.id + '. Fix and resubmit first.'
      : 'Submit the resolutions to the reviewer first. The audit report unlocks after approval.');
  };
  const criteria: [string, string][] = fromJob
    ? ([['Name', subj.name]] as [string, string][]).concat(subj.pan ? [['PAN', subj.pan]] : []).concat([['Source', 'Bulk row ' + ((rec as number) + 1)]])
    : ([['Name', s.form.name], ['PAN', s.form.pan], ['Alias', s.form.alts.join(', ')], ['DOB', [s.form.d, s.form.m, s.form.y].filter(Boolean).join('-')], ['Citizenship', s.form.cit], ['Country', s.form.ctry], ['Gender', { m: 'Male', f: 'Female', u: '' }[s.form.g]]] as [string, string][]).filter((c) => c[1]);
  const auditCrit: [string, string][] = fromJob
    ? [['Investor Name', subj.name], ['Source', 'Bulk upload · ' + JOB_FILE + ' · row ' + ((rec as number) + 1)]]
    : ([['Name', s.form.name], ['Gender', s.form.g === 'm' ? 'Male' : s.form.g === 'f' ? 'Female' : ''], ['Date of Birth', s.form.d && s.form.m && s.form.y ? s.form.d + '-' + s.form.m + '-' + s.form.y : ''], ['Place of Birth', s.form.pob], ['Nationality', s.form.ctry], ['PAN', s.form.pan], ['World-Check UID', s.form.uid], ['Other ID', [s.form.idt, s.form.iss, s.form.idn].filter(Boolean).join(' · ')]] as [string, string][]).filter((x) => x[1]);

  const open360 = (uid: string) => ns.openInvestor360({ src: srcOf(rec), uid });
  const dHit = drawer != null ? H.find((h) => h.i === drawer) ?? null : null;
  const nIdx = rows.map((r) => r.i);

  return (
    <>
      <section className="subhead ns-hits-sh">
        <button type="button" className="back-btn" title={fromJob ? 'Back to Bulk Job' : 'Back to Name Screening'} onClick={() => go(fromJob ? 'job' : 'landing')}>
          <span className="back-circle"><BackCircleIcon /></span>Back
        </button>
        <span className="ns-sh-sep" aria-hidden="true" />
        <div style={{ minWidth: 200 }}>
          <div className="ns-v" style={{ fontSize: 16 }}>{subj.name}</div>
          <div className="ns-meta" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
            {subj.pan ? <button type="button" className="lnk ns-pan" onClick={() => subj.exact && open360('667')}>PAN {subj.pan}</button> : <span>No PAN</span>}
            <span>·</span><span>{catLabel}</span>
          </div>
        </div>
        <span className="ns-sh-sep" aria-hidden="true" />
        <div style={{ flex: 1, minWidth: 220, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="ns-sh-id">{fromJob ? JOB_ID + ' · Row ' + ((rec as number) + 1) : SINGLE_ID}</span>
          <span className="ns-pill" style={allDone ? { color: '#1e7a4c', background: '#edf4f1' } : { color: '#9a4a06', background: '#fff4e5' }}>Resolved {nRes} / {main.length}</span>
        </div>
        {!fromJob && <button type="button" className="btn" onClick={() => go('landing', { mode: 'single' })}>Edit Criteria</button>}
        <button type="button" className="btn" onClick={() => toast('Exported hits with resolutions to Excel.')}><DownloadIcon16 />Export</button>
      </section>

      <div className="ns-body">
      <section className="card" style={{ gap: 16 }}>
        <div className="ns-crit">
          <span className="ns-meta">Screened with:</span>
          {criteria.map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}
        </div>
        {subj.exact && (
          <div className="ns-inv">
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="ns-v">Existing IPru investor · <button type="button" className="lnk" onClick={() => open360('667')}>PAN {subj.pan}</button> · 3 folios · Risk: High</span>
              <span className="ns-meta">Case NS-2025-01187 (one case per PAN) · last screened 12-Mar-2025: <b>Closed · False Match</b> · open TM case <b>TM-2026-0412</b></span>
            </div>
            <button type="button" className="btn" onClick={() => open360('667')}>Open Investor 360</button>
          </div>
        )}
      </section>

      <div className="ns-kpis three">
        {([['all', 'All Names', vis.length, 'Records with this name', '#0a192f'], ['ex', 'Exact Match', H.filter((h) => h.exact).length, 'PAN / ID matched a record', '#b3261e'], ['ip', 'IPru Investor', H.filter((h) => h.exact).length, 'PAN found in IPru investor DB', '#032b50']] as [KpiKey, string, number, string, string][])
          .map(([k, l, n, t, c]) => (
            <button key={k} type="button" aria-pressed={kpi === k} className={'ns-kpi' + (kpi === k ? ' on' : '')} onClick={() => setKpi(k)}>
              <span className="ns-kpi-n" style={{ color: c }}>{n}</span><span className="ns-kpi-l">{l}</span><span className="ns-meta">{t}</span>
            </button>
          ))}
      </div>

      {myRv?.st === 'sub' && (
        <div className="ns-banner amber">
          <span className="ns-pill" style={{ color: '#9a4a06', background: '#fff4e5' }}>Awaiting Review</span>
          <span style={{ flex: 1 }}>{myRv.id} sent to reviewer {REVIEWER} on {myRv.at} · {doneRec}. The audit report unlocks once it is approved.</span>
          <button type="button" className="btn" onClick={() => patch({ reviewKey: kx })}>Open as Reviewer (Prototype)</button>
          <button type="button" className="lnk" onClick={() => ns.recall(rec)}>Recall</button>
        </div>
      )}
      {myRv?.st === 'appr' && (
        <div className="ns-banner green">
          <span className="ns-pill" style={{ color: '#1e7a4c', background: '#edf4f1' }}>✓ Approved</span>
          <span style={{ flex: 1 }}>{myRv.id} approved by {REVIEWER} on {myRv.rat} · “{myRv.rrem}”</span>
          <button type="button" className="btn btnp" onClick={startAudit}>Download Audit Report</button>
        </div>
      )}
      {myRv?.st === 'ret' && (
        <div className="ns-banner red">
          <span className="ns-pill" style={{ color: '#b3261e', background: '#fff2f2' }}>Returned</span>
          <span style={{ flex: 1 }}>{REVIEWER} returned {myRv.id} on {myRv.rat}: “{myRv.rrem}”</span>
          <button type="button" className="btn" onClick={() => patch({ remarkKey: kx })}>View Remark and Resubmit</button>
        </div>
      )}

      <section className="card">
        <div className="ns-hits-top">
          <div className="ns-v" style={{ fontWeight: 600, color: '#5c6e89' }}>
            Showing <b style={{ color: '#0a192f' }}>{rows.length}</b> of <b style={{ color: '#0a192f' }}>{H.length}</b> {H.length === 1 ? 'hit' : 'hits'}
            {hidden > 0 && <> · <span>{hidden} weak hit{hidden === 1 ? '' : 's'} (below 50%) {hidden === 1 ? 'is' : 'are'} hidden but logged</span> <button type="button" className="lnk" onClick={() => setShowAll(!showAll)}>{showAll ? 'Hide ' + hidden + ' Weak Hits' : 'Show ' + hidden + ' Hidden'}</button></>}
            {fromJob && subj.exact && <> · <span>PAN matched a World-Check record exactly, so this is the only hit.</span></>}
          </div>
          <div className="ns-prog">
            <span className="ns-meta">Resolved {nRes} / {main.length}</span>
            <span className="ns-prog-t"><span style={{ width: Math.round((nRes / Math.max(1, main.length)) * 100) + '%' }} /></span>
          </div>
          <button type="button" className="btn" style={myRv?.st === 'appr' ? undefined : { opacity: 0.5 }} title={myRv?.st === 'appr' ? 'Every hit with its resolution, the reviewer’s approval and remarks, for audit' : myRv?.st === 'sub' ? 'Unlocks when the reviewer approves ' + myRv.id : 'Submit the resolutions to the reviewer first'} onClick={startAudit}>
            <DownloadIcon16 />Download Audit Report
          </button>
        </div>

        <FilterBar records={vis.map(recOf)} value={flt} onChange={setFlt} quick={['res', 'band', 'type', 'cit', 'nt', 'yob']} groups={FILTER_GROUPS.map((g) => g[0])} />

        <div className="ns-tbl-wrap">
          <table className="tbl ns-tbl">
            <thead>
              <tr>
                <th style={{ width: 56 }}>
                  <button type="button" className="ns-cb" aria-label={allOn ? 'Deselect All Hits' : 'Select All Hits'} aria-pressed={allOn}
                    onClick={() => { const o: Record<string, boolean> = {}; if (!allOn) rows.forEach((r) => { o[r.uid] = true; }); setSel(o); }}><CheckBox on={allOn} size={24} /></button>
                </th>
                <th>World-Check Record</th><th>Match</th><th>Type</th><th>DOB · Nationality</th><th>Resolution</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((h) => {
                const r = resOf(h.uid), on = !!sel[h.uid];
                return (
                  <tr key={h.uid} className={h.exact ? 'ns-exact' : h.str < 50 ? 'ns-weak' : undefined}>
                    <td>
                      <button type="button" className="ns-cb" aria-label={(on ? 'Deselect ' : 'Select ') + h.name + ' ' + h.uid} aria-pressed={on}
                        onClick={() => { const o = { ...sel }; if (o[h.uid]) delete o[h.uid]; else o[h.uid] = true; setSel(o); }}><CheckBox on={on} size={24} /></button>
                    </td>
                    <td>
                      <button type="button" className="ns-name-btn" onClick={() => setDrawer(h.i)}>{h.name}</button>
                      <div className="ns-meta ns-uidline">
                        <span>UID {h.uid}</span>
                        {h.exact && <><span>·</span><button type="button" className="lnk ns-pan" onClick={(e) => { e.stopPropagation(); open360(h.uid); }}>PAN {subj.pan}</button></>}
                        {h.alias && <span>Alias: {h.alias}</span>}
                      </div>
                      {h.note && <div className="ns-note">↺ {h.note}</div>}
                    </td>
                    <td><MatchInfo pct={h.str + '%'} rule={h.rule} params={h.mo} label={'Matching rule and parameters for ' + h.name} /></td>
                    <td><TypeTags types={h.types} /></td>
                    <td><div className="ns-v">{h.dob}</div><div className="ns-meta">{h.cit}</div></td>
                    <td>
                      <div style={{ position: 'relative' }}>
                        <button type="button" className="ns-res-btn" aria-haspopup="menu" aria-expanded={menu === h.uid}
                          style={{ color: RESOLUTION[r][1], background: RESOLUTION[r][2] }} onClick={() => setMenu(menu === h.uid ? null : h.uid)}>
                          {RESOLUTION[r][0]} <span aria-hidden="true">▾</span>
                        </button>
                        {menu === h.uid && (
                          <>
                            <div className="ns-q-scrim" onClick={() => setMenu(null)} />
                            <div role="menu" className="popover ns-res-menu">
                              {(['pos', 'poss', 'fal', 'un'] as const).map((k) => (
                                <button key={k} type="button" role="menuitem" className="ns-q-opt" onClick={() => ask([h.uid], k)}>
                                  <span className="ns-dot" style={{ background: RESOLUTION[k][1] }} />{k === 'un' ? 'Reset to Unresolved' : 'Mark ' + RESOLUTION[k][0]}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="empty">No hits match these filters. <button type="button" className="lnk" onClick={() => setFlt({})}>Reset Filters</button></div>}
      </section>

      {!doneRec && (
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <h2 className="h3">Outcome</h2>
              <p className="sub" style={{ marginTop: 4 }}>Resolve every hit at or above 50%, choose what happens to this investor, and send it to the reviewer. The audit report unlocks after the reviewer approves.</p>
            </div>
            {allDone ? <span className="ns-pill" style={{ color: '#1e7a4c', background: '#edf4f1' }}>✓ All Hits Resolved</span>
              : <span className="ns-pill" style={{ color: '#9a4a06', background: '#fff4e5' }}>{main.length - nRes} hit{main.length - nRes === 1 ? '' : 's'} still unresolved</span>}
          </div>
          <div className="ns-outs">
            {outcomes.map((o) => (
              <button key={o.k} type="button" role="checkbox" aria-checked={o.on} aria-disabled={o.dis} className={'ns-out' + (o.on ? ' on' : '') + (o.dis ? ' dis' : '')} onClick={() => toggleOut(o.k, o.dis)}>
                <CheckBox on={o.on} /><span><span className="ns-v">{o.l}</span><span className="ns-meta" style={{ display: 'block' }}>{o.t}</span></span>
              </button>
            ))}
          </div>
          <label className="fld">
            <span style={{ display: 'flex', justifyContent: 'space-between' }}>Remark for Reviewer <span className="opt">{rem.length} / 2000</span></span>
            <textarea className="inp" rows={3} maxLength={2000} value={rem} onChange={(e) => setRem(e.target.value)}
              placeholder="Why these resolutions and this outcome? e.g. PAN and DOB match a PEP record; sanctions hit relates to a different person (DOB 1960)." />
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span className="ns-meta" style={{ flex: 1 }}>Weak hits below 50% are not resolved one by one; they are stored with this screening for audit.</span>
            <button type="button" className="btn btnp" style={{ minHeight: 44, opacity: allDone && outLabel && rem.trim() ? 1 : 0.55 }} onClick={submit}>Submit to Reviewer</button>
          </div>
        </section>
      )}

      {selIds.length > 0 && <div aria-hidden="true" style={{ height: 88 }} />}
      </div>

      {selIds.length > 0 && (
        <div role="region" aria-label="Selected hits" className="ns-bottombar">
          <button type="button" className="ns-bb-n" onClick={() => setSel({})} title="Clear Selection">{selIds.length} {selIds.length === 1 ? 'Hit' : 'Hits'} Selected</button>
          <button type="button" className="lnk" onClick={() => setSel({})}>Clear Selection</button>
          <span style={{ flex: 1 }} />
          <span className="ns-meta">Mark As</span>
          {(['pos', 'poss', 'fal'] as const).map((k) => (
            <button key={k} type="button" className="btn" style={{ borderColor: RESOLUTION[k][1], color: RESOLUTION[k][1], background: RESOLUTION[k][2] }} onClick={() => ask(selIds, k)}>{RESOLUTION[k][0]}</button>
          ))}
        </div>
      )}

      <RecordDrawer hit={dHit} nav={nIdx} onNavigate={setDrawer} onClose={() => setDrawer(null)} subject={{ name: subj.name, pan: subj.pan, fromJob }} form={s.form}
        resolution={dHit ? resOf(dHit.uid) : 'un'} showResolution onMark={(to) => dHit && ask([dHit.uid], to)} onToast={toast} />
      <ReasonDialog req={reason} exactUid={H[0]?.exact ? H[0].uid : null} onCancel={() => setReason(null)} onConfirm={confirmReason} onToast={toast} />
      <AuditReportDialog open={audit} onClose={() => setAudit(false)} review={myRv} id={fromJob ? JOB_ID + ' · ' + subj.name : SINGLE_ID}
        criteria={auditCrit} filtersText={filterChips(flt).length ? filterChips(flt).map((c) => c.l).join(' · ') : 'None'}
        rows={auditRows(H, kx, s.res, s.remarks)} hidden={hidden}
        onDownload={(fmt) => { setAudit(false); const nUn = H.filter((h) => resOf(h.uid) === 'un').length; toast('Audit report downloaded as ' + (fmt === 'xlsx' ? 'Excel' : 'PDF') + ' · ' + H.length + ' hits, ' + (H.length - nUn) + ' resolved.'); }} />
    </>
  );
}
