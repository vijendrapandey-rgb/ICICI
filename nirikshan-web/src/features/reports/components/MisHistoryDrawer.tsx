// MIS History drawer: approval chain (stages that sent work back carry a rework badge), then every review round.
import { Drawer } from '@/shared/components/Drawer';
import { dfmt, historyLabel, inr, plural, reportLabel, reworksOf } from '../logic/reports';
import type { JourneyState, Txn } from '../types';
import { RoundBlock } from './HistorySteps';
import { PdfFileIcon, ReworkIcon } from './icons';

const STAGE: Record<JourneyState, [color: string, bg: string, icon: string, note: string]> = {
  done: ['#1e7a4c', '#f0fdf4', '✓', 'Done'], current: ['#dc6009', '#fff8f6', '●', 'In Progress'],
  pending: ['#9aa7ba', '#fff', '○', 'Not Reached'], skip: ['#c9d0da', '#f5f5f5', '–', 'Not Needed'],
};

export function MisHistoryDrawer({ txn, onClose, onOpen360, onDownloadPdf }: {
  txn: Txn | null; onClose: () => void; onOpen360: (pan: string) => void; onDownloadPdf: (pan: string) => void;
}) {
  if (!txn) return null;
  const r = txn;
  const reworkBy = (persona: string) => r.rounds.reduce((a, g) => a + g.steps.filter((s) => s.kind === 'Rework' && s.persona === persona).length, 0);
  const histSub = plural(r.rounds.length, 'round') + ' · ' + plural(reworksOf(r), 'rework') + ' · covers ' + r.alerts.map((a) => a[2]).join(', ');

  return (
    <Drawer open ariaLabel="MIS History" onClose={onClose} width="min(680px, 94vw)"
      title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>MIS History <span className="rp-meta" style={{ fontSize: 13 }}>{historyLabel(r)}</span></span>}
      subtitle={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
          <div className="rp-dr-meta">
            <div><div>Investor</div><b>{r.inv}</b> · <button type="button" className="rp-pan" title="Open Investor 360" onClick={() => onOpen360(r.pan)}>PAN {r.pan}</button></div>
            <div><div>Transaction</div><b>{inr(r.amt)}</b> · {dfmt(r.iso)} · {r.kind}</div>
            <div><div>Report</div><b>{reportLabel(r.type)}</b> · {r.sub}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="rp-meta">{histSub}</span><span style={{ flex: 1 }} />
            <button type="button" className="lnk" style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => onDownloadPdf(r.pan)}>
              <PdfFileIcon />Download All History for {r.pan} (PDF)
            </button>
          </div>
        </div>
      }>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {r.journey && (
          <>
            <div role="list" aria-label="Approval chain" className="rp-journey">
              {r.journey.map(([l, st, note], ji, arr) => {
                const [c, bg, icon, defNote] = STAGE[st], rw = reworkBy(l);
                const rwT = l + ' sent this case back for rework ' + rw + (rw === 1 ? ' time' : ' times');
                return (
                  <div key={l} role="listitem" style={{ display: 'flex', alignItems: 'flex-start', flex: 1, minWidth: 92 }}>
                    <div className="rp-stage">
                      <span style={{ position: 'relative', display: 'inline-flex' }}>
                        <span className="rp-dot" style={{ borderColor: c, background: bg, color: c, boxShadow: rw ? '0 0 0 3px #fde2e1' : undefined }}>{icon}</span>
                        {rw > 0 && <span className="rp-dot-rw" title={rwT}><ReworkIcon size={10} color="#fff" /></span>}
                      </span>
                      <span className="rp-stage-l">{l}</span>
                      <span className="rp-stage-n">{note || defNote}</span>
                      {rw > 0 && <span className="rp-stage-rw" title={rwT}><ReworkIcon size={11} />{plural(rw, 'Rework')}</span>}
                    </div>
                    {ji < arr.length - 1 && <span className="rp-line" style={{ background: st === 'done' ? '#1e7a4c' : '#e5e8eb' }} />}
                  </div>
                );
              })}
            </div>
            <div className="rp-legend">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span className="rp-legend-rw"><ReworkIcon size={10} color="#fff" /></span><b>Sent Back for Rework</b></span>
              <span><b>Case level:</b> Maker → Checker</span>
              <span><b>Batch level:</b> Reviewer → PO / APO → AML Committee (5 members). A rework at batch level returns the whole batch.</span>
            </div>
          </>
        )}
        {r.rounds.map((g, gi) => <RoundBlock key={g.l} txnId={r.id} round={g} gi={gi} />)}
      </div>
    </Drawer>
  );
}
