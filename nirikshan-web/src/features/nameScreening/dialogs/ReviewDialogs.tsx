// Reviewer view of a batch (approve / return) and the returned-remark drawer with resubmit.
import { useEffect, useState } from 'react';
import { Drawer } from '@/shared/components/Drawer';
import { Modal } from '@/shared/components/Modal';
import { RESOLUTION, REVIEWER } from '../data/constants';
import { buildHits, subjectOf } from '../data/hits';
import { auditRows, type AuditRow } from '../logic/audit';
import { useNs } from '../logic/store';
import { Pill } from '../components/bits';
import type { Resolution, ReviewBatch } from '../types';

const recOfKx = (k: string) => (k === 's' ? null : k.startsWith('j') ? Number(k.slice(1)) : null);
const SAMPLE_COMMENT: Record<Exclude<Resolution, 'un'>, string> = {
  pos: 'PAN and DOB match · confirmed in KYC',
  poss: 'Name and DOB match; no PAN in World-Check · watchlist review',
  fal: 'DOB and nationality differ · different person',
};

/** Rows for the reviewer: live rows for a batch from this session, else 5 sample rows that follow the batch's counts. */
function useBatchRows(b: ReviewBatch | undefined): AuditRow[] {
  const { s } = useNs();
  if (!b) return [];
  const rec = b.mine ? recOfKx(b.k) : null;
  const hits = buildHits(subjectOf(rec, s.form));
  const rows = auditRows(hits, b.mine ? b.k : '__', s.res, s.remarks);
  if (b.mine) return rows;
  const seq: Exclude<Resolution, 'un'>[] = ([] as Exclude<Resolution, 'un'>[]).concat(Array(b.cnt.pos).fill('pos'), Array(b.cnt.poss).fill('poss'), Array(b.cnt.fal).fill('fal'));
  return rows.slice(0, 5).map((r, i) => { const k = seq[i] || 'fal'; return { ...r, res: k, cmt: SAMPLE_COMMENT[k] }; });
}

const ResPill = ({ r }: { r: Resolution }) => <span className="ns-res" style={{ color: RESOLUTION[r][1], background: RESOLUTION[r][2] }}>{RESOLUTION[r][0]}</span>;

function Meta({ items }: { items: [string, React.ReactNode, React.ReactNode?][] }) {
  return (
    <div className="ns-meta-grid">
      {items.map(([k, v, sub]) => (
        <div key={k}><div className="ns-k">{k}</div><div className="ns-v">{v}</div>{sub ? <div className="ns-meta">{sub}</div> : null}</div>
      ))}
    </div>
  );
}

export function ReviewDialog() {
  const { s, patch, allReviews, decide, toast } = useNs();
  const b = allReviews.find((x) => x.k === s.reviewKey);
  const rows = useBatchRows(b);
  const [m, setM] = useState('');
  useEffect(() => setM(''), [s.reviewKey]);
  if (!b) return null;
  const act = (st: 'appr' | 'ret') => { if (!m.trim()) { toast('Add a remark. It goes into the audit report.'); return; } decide(b.k, st, m.trim()); };
  return (
    <Modal open title={'Review Resolutions · ' + b.id} subtitle="Reviewer view (prototype). Approve to unlock the audit report, or return with a remark." width={920}
      onClose={() => patch({ reviewKey: null })}
      footer={<>
        <button type="button" className="btn" onClick={() => act('ret')}>Return for Rework</button>
        <button type="button" className="btn btnp" onClick={() => act('appr')}>Approve</button>
      </>}>
      <Meta items={[['Screening', b.src], ['Submitted By', b.by, b.at], ['Outcome', b.out]]} />
      <div className="ns-box"><div className="ns-k">Submitter Remark</div><div className="ns-v">{b.rem}</div></div>
      {b.hist && b.hist.length > 0 && (
        <div className="ns-hist">
          <span className="ns-k">Earlier Rounds</span>
          {b.hist.map((h, i) => (
            <div key={i} className="ns-hist-r"><b>Round {i + 1} · returned {h.rat}</b><span>You asked: {h.rrem}</span><span>Submitter’s response: {h.resp}</span></div>
          ))}
        </div>
      )}
      <div className="ns-sum">
        <span className="ns-k">Resolutions</span>
        {(['pos', 'poss', 'fal'] as const).map((k) => <Pill key={k} color={RESOLUTION[k][1]} bg={RESOLUTION[k][2]}>{RESOLUTION[k][0]} {b.cnt[k]}</Pill>)}
      </div>
      <div className="ns-tbl-wrap">
        <table className="tbl"><thead><tr><th>UID</th><th>Name</th><th>Match</th><th>Resolution</th><th>Resolution Comment</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.uid}><td>{r.uid}</td><td>{r.n}</td><td>{r.pct}</td><td><ResPill r={r.res} /></td><td>{r.cmt}</td></tr>)}</tbody>
        </table>
      </div>
      {!b.mine && <div className="ns-meta">Showing 5 of {b.n} hits (prototype)</div>}
      <label className="fld">
        <span>Reviewer Remark <span className="opt">· required, printed on the audit report</span></span>
        <textarea className="inp" rows={3} maxLength={2000} value={m} onChange={(e) => setM(e.target.value)}
          placeholder="e.g. Checked the positives against KYC; false hits differ on DOB. Approved." />
      </label>
    </Modal>
  );
}

export function ReviewerRemarkDrawer() {
  const { s, patch, allReviews, resubmit, toast, go } = useNs();
  const b = allReviews.find((x) => x.k === s.remarkKey);
  const [resp, setResp] = useState('');
  useEffect(() => setResp(''), [s.remarkKey]);
  if (!b) return null;
  const close = () => patch({ remarkKey: null });
  return (
    <Drawer open ariaLabel={'Reviewer remark ' + b.id} title={'Reviewer Remark · ' + b.id} onClose={close} width="min(720px, calc(100vw - 48px))">
      <div className="card" style={{ gap: 16 }}>
        <Meta items={[
          ['Status', <Pill color="#b3261e" bg="#fff2f2">Returned · Remark by Reviewer</Pill>],
          ['Remark Date and Time', b.rat], ['Reviewer', REVIEWER], ['Screening', b.src], ['Submitted By', b.by, b.at + ' · Round ' + (b.round || 1)],
        ]} />
        <div className="ns-box"><div className="ns-k">Reviewer Remark</div><div className="ns-v" tabIndex={0}>{b.rrem}</div></div>
        {b.hist && b.hist.length > 0 && (
          <div className="ns-hist">
            <span className="ns-k">Earlier Rounds</span>
            {b.hist.map((h, i) => <div key={i} className="ns-hist-r"><b>Round {i + 1} · returned {h.rat}</b><span>Reviewer: {h.rrem}</span><span>Response: {h.resp}</span></div>)}
          </div>
        )}
      </div>
      <div className="card" style={{ gap: 12 }}>
        <h3 className="h3">Resubmit for Review</h3>
        <p className="sub">Fix what the reviewer asked for, then say what you changed. The batch goes back to the reviewer as the next round.</p>
        {b.mine && <button type="button" className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => { close(); go('hits', { rec: recOfKx(b.k) }); }}>Open the Screening to Edit Resolutions</button>}
        <label className="fld">
          <span>Response to Reviewer <span className="opt">· required</span></span>
          <textarea className="inp" rows={3} maxLength={2000} value={resp} onChange={(e) => setResp(e.target.value)}
            placeholder="e.g. Added DOB and nationality reasons for the 2 false hits; place of birth checked for the possible match." />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button type="button" className="btn" onClick={close}>Close</button>
          <button type="button" className="btn btnp" onClick={() => { if (!resp.trim()) { toast('Say what you changed, so the reviewer can check it.'); return; } resubmit(b.k, resp.trim()); }}>Resubmit for Review</button>
        </div>
      </div>
    </Drawer>
  );
}

export function NotInvestorDialog({ who, onClose }: { who: { n: string; pan: string } | null; onClose: () => void }) {
  return (
    <Modal open={!!who} title="Not an IPru Investor" width={520} onClose={onClose} footer={<button type="button" className="btn btnp" onClick={onClose}>OK</button>}>
      {who && <>
        <p className="sub" style={{ color: '#0a192f' }}><b>{who.n}</b> (PAN {who.pan}) is on World-Check, but this PAN is not in the IPru investor database.</p>
        <p className="sub">Investor 360 and Profile Screening are only available for IPru investors. The World-Check record stays in this screening for reference.</p>
      </>}
    </Modal>
  );
}
