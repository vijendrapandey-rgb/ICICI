// One review round of the MIS History drawer: round label, level, and each step (analyst remark, comment or committee vote).
import { useState } from 'react';
import { CASE_STATUS_COLORS, KIND_STYLE, remarkOf } from '../logic/reports';
import type { Round, Step } from '../types';
import { ReworkIcon } from './icons';

export function KindTag({ kind, small }: { kind: Step['kind']; small?: boolean }) {
  const [c, bg, bd] = KIND_STYLE[kind];
  return (
    <span className={'rp-kind' + (small ? ' sm' : '')} style={{ color: c, background: bg, borderColor: bd }}>
      {kind === 'Rework' && <ReworkIcon size={small ? 10 : 12} />}{kind}
    </span>
  );
}

export const LevelTag = ({ lv }: { lv: Round['lv'] }) => (
  <span className={'rp-lv ' + lv}>{lv === 'batch' ? 'Batch Level' : 'Case Level'}</span>
);

function StepCard({ txnId, gi, si, s }: { txnId: string; gi: number; si: number; s: Step }) {
  const [open, setOpen] = useState(false);
  const x = remarkOf(txnId, gi, si, s);
  const members = s.members ?? [];
  const nA = members.filter((m) => m[1] === 'Approved').length;
  const passed = nA > members.length / 2;
  const longComment = !x && !s.members && s.remark.length > 220;
  const csC = x ? CASE_STATUS_COLORS[x[0]] ?? ['#334155', '#f5f5f5'] : null;
  const chars = x ? (x[3] + x[4] + x[5] + x[2]).length : 0;

  return (
    <div className="rp-step">
      <div className="rp-step-h">
        <KindTag kind={s.kind} />
        <b className="rp-who">{s.persona} · {s.name}</b>
        <span className="rp-meta">{s.ref}</span>
        <span style={{ flex: 1 }} />
        <span className="rp-meta" style={{ whiteSpace: 'nowrap' }}>{s.dt}</span>
      </div>
      {s.scope && <div className="rp-note red">↩ {s.scope}</div>}

      {s.members && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className={'rp-pill ' + (passed ? 'g' : 'r')}>Committee Outcome: {passed ? 'Approved' : 'Not Approved'}</span>
            <span className="rp-meta">{nA} of {members.length} approved{members.length - nA ? ' · ' + (members.length - nA) + ' not approved' : ''} · {s.dt}</span>
          </div>
          <div className="rp-members">
            {members.map((m) => (
              <div key={m[0]} className="rp-member">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="rp-ini">{m[0].split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                  <b className="rp-who">{m[0]}</b>
                  <span className={'rp-pill sm ' + (m[1] === 'Approved' ? 'g' : 'r')}>{m[1]}</span>
                  <span style={{ flex: 1 }} />
                  <span className="rp-meta">{m[2]}</span>
                </div>
                <div className={'rp-txt' + (open ? '' : ' clamp1')} style={{ paddingLeft: 38 }}>{m[3]}</div>
              </div>
            ))}
          </div>
          <button type="button" className="lnk rp-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show Fewer Remarks' : 'Show Full Remarks'}</button>
        </>
      )}

      {x && csC && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="rp-k">Case Status</span>
            <span className="rp-pill sm" style={{ color: csC[0], background: csC[1], borderColor: 'transparent' }}>{x[0]}</span>
            <span className="rp-k" style={{ marginLeft: 8 }}>Alert Flags</span>
            {(x[1].length ? x[1] : ['None']).map((f) => <span key={f} className="rp-flag">{f}</span>)}
          </div>
          {!open ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div className="rp-k">Conclusion</div>
              <div className="rp-txt clamp3">{x[2]}</div>
            </div>
          ) : (
            <div className="rp-findings">
              <div className="rp-who">Investigation Findings &amp; Conclusions</div>
              {([['About Rule', x[3]], ['About Transaction', x[4]], ['About Investor', x[5]], ['Conclusion', x[2]]] as [string, string][]).map(([l, t]) => (
                <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><div className="rp-k">{l}</div><div className="rp-txt" style={{ whiteSpace: 'pre-line' }}>{t}</div></div>
              ))}
              <div className="rp-meta" style={{ color: '#9aa7ba' }}>{chars.toLocaleString('en-IN')} / 2,000 characters</div>
            </div>
          )}
          <button type="button" className="lnk rp-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide Full Remark' : 'View Full Remark'}</button>
        </>
      )}

      {!x && !s.members && (
        <>
          <div className={'rp-txt' + (longComment && !open ? ' clamp3' : '')}>{s.remark}</div>
          {longComment && <button type="button" className="lnk rp-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show Less' : 'Read More'}</button>}
        </>
      )}

      {s.batch && <div className="rp-note blue">⇢ {s.batch}</div>}
      {s.ch.length > 0 && (
        <div className="rp-changes">
          <div className="rp-ch-row head"><span>What Changed</span><span>Before</span><span>After</span></div>
          {s.ch.map((c) => (
            <div key={c[0]} className="rp-ch-row"><span style={{ fontWeight: 700 }}>{c[0]}</span><span className="rp-before">{c[1]}</span><span style={{ color: '#0a192f' }}>{c[2]}</span></div>
          ))}
        </div>
      )}
    </div>
  );
}

export function RoundBlock({ txnId, round, gi }: { txnId: string; round: Round; gi: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="rp-round-h"><span className="rp-round-l">{round.l}</span><LevelTag lv={round.lv} /><span className="rp-why">{round.why}</span></div>
      {round.steps.map((s, si) => <StepCard key={si} txnId={txnId} gi={gi} si={si} s={s} />)}
    </div>
  );
}
