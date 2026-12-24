// Mark-resolution reason dialog and the audit report dialog.
import { useEffect, useState } from 'react';
import { Modal } from '@/shared/components/Modal';
import { RadioMark } from '@/shared/components/ui';
import { REASONS, RESOLUTION, REVIEWER } from '../data/constants';
import { Pill } from '../components/bits';
import type { AuditRow } from '../logic/audit';
import type { Resolution, ReviewBatch } from '../types';

export interface ReasonRequest { ids: string[]; to: Exclude<Resolution, 'un'>; suggested: string }

export function ReasonDialog({ req, exactUid, onCancel, onConfirm, onToast }: {
  req: ReasonRequest | null; exactUid: string | null; onCancel: () => void; onConfirm: (reason: string, remark: string) => void; onToast: (m: string) => void;
}) {
  const [r, setR] = useState('');
  const [m, setM] = useState('');
  useEffect(() => { setR(req?.suggested ?? ''); setM(''); }, [req]);
  if (!req) return null;
  const n = req.ids.length, label = RESOLUTION[req.to][0];
  return (
    <Modal open title={'Mark ' + n + ' Hit' + (n > 1 ? 's' : '') + ' as ' + label} width={560} onClose={onCancel}
      footer={<>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btnp" onClick={() => { if (!m.trim()) { onToast('Add a remark before marking ' + (n > 1 ? 'these hits' : 'this hit') + ' ' + label + '.'); return; } onConfirm(r, m.trim()); }}>Confirm</button>
      </>}>
      <p className="sub">
        {req.to === 'fal' ? 'False: the World-Check record is a different person.' : req.to === 'pos' ? 'Positive: the record is this investor. An outcome (STR / watchlist / blacklist) will be required.' : 'Possible: cannot confirm or rule out. An outcome will be required.'}
      </p>
      {req.to === 'fal' && exactUid && req.ids.includes(exactUid) && (
        <div className="ns-warn">This hit matches the investor's PAN exactly. Marking it False will be flagged to the checker.</div>
      )}
      <fieldset className="ns-fs">
        <legend>Reason* <span className="opt">· suggested from the fields that did not match</span></legend>
        <div role="radiogroup" className="ns-radios">
          {REASONS[req.to].map((t) => (
            <button key={t} type="button" role="radio" aria-checked={r === t} className={'ns-radio' + (r === t ? ' on' : '')} onClick={() => setR(t)}>
              <RadioMark on={r === t} />{t}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="fld">
        <span>Remark*</span>
        <textarea className="inp" rows={3} maxLength={500} value={m} onChange={(e) => setM(e.target.value)} placeholder="Add context for the checker…" />
      </label>
    </Modal>
  );
}

export function AuditReportDialog({ open, onClose, onDownload, review, id, criteria, filtersText, rows, hidden }: {
  open: boolean; onClose: () => void; onDownload: (fmt: 'pdf' | 'xlsx') => void; review: ReviewBatch | null; id: string;
  criteria: [string, string][]; filtersText: string; rows: AuditRow[]; hidden: number;
}) {
  const [fmt, setFmt] = useState<'pdf' | 'xlsx'>('pdf');
  useEffect(() => { if (open) setFmt('pdf'); }, [open]);
  if (!open) return null;
  const cnt = (k: Resolution) => rows.filter((r) => r.res === k).length, nUn = cnt('un');
  return (
    <Modal open title="Download Audit Report" subtitle="How each hit of this screening was resolved, with the analyst's remark" width={1080} onClose={onClose}
      footer={<>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btnp" onClick={() => onDownload(fmt)}>Download</button>
      </>}>
      <div className="ns-meta-grid">
        <div><div className="ns-k">Screening</div><div className="ns-v">{id}</div></div>
        <div><div className="ns-k">Screened By</div><div className="ns-v">{review?.by ?? 'A*** K**** (Checker)'}</div></div>
        <div><div className="ns-k">Date and Time</div><div className="ns-v">{review?.at ?? '16-Dec-2026 10:42'}</div></div>
        <div><div className="ns-k">Hits in Report</div><div className="ns-v">{rows.length} hit{rows.length === 1 ? '' : 's'}{hidden ? ' (' + hidden + ' below 50%, included)' : ''}</div></div>
        <div><div className="ns-k">Reviewed and Approved By</div><div className="ns-v">{REVIEWER} (Reviewer)</div><div className="ns-meta">{review?.id} · {review?.rat}</div></div>
      </div>
      <div className="ns-box"><div className="ns-k">Reviewer Remark</div><div className="ns-v">{review?.rrem}</div></div>
      <div className="ns-meta-grid two">
        <div><div className="ns-k">Search Criteria</div><div className="ns-crit">{criteria.map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}</div></div>
        <div><div className="ns-k">Filters Applied</div><div className="ns-v">{filtersText}</div></div>
      </div>
      <div className="ns-sum">
        <span className="ns-k">Resolution</span>
        {(['pos', 'poss', 'fal', 'un'] as const).map((k) => <Pill key={k} color={RESOLUTION[k][1]} bg={RESOLUTION[k][2]}>{RESOLUTION[k][0]} {cnt(k)}</Pill>)}
      </div>
      {nUn > 0 && <div className="ns-warn">{nUn} hit{nUn === 1 ? ' is' : 's are'} still unresolved. {nUn === 1 ? 'It' : 'They'} will be listed as Unresolved in the report.</div>}
      <div className="ns-tbl-wrap">
        <table className="tbl"><thead><tr><th>UID</th><th>Name</th><th>Type</th><th>Gender</th><th>Date of Birth</th><th>Citizenship</th><th>Location</th><th>Last Reviewed</th><th>Resolution</th><th>Resolution Comment</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.uid}><td>{r.uid}</td><td>{r.n}</td><td>{r.ty}</td><td>{r.gen}</td><td>{r.dob}</td><td>{r.cit}</td><td>{r.loc}</td><td>{r.lrv}</td>
              <td><span className="ns-res" style={{ color: RESOLUTION[r.res][1], background: RESOLUTION[r.res][2] }}>{RESOLUTION[r.res][0]}</span></td><td>{r.cmt}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <div className="ns-sum">
        <span className="ns-k">Format</span>
        <div className="seg seg8" role="radiogroup" aria-label="Format">
          {([['pdf', 'PDF'], ['xlsx', 'Excel']] as const).map(([k, l]) => (
            <button key={k} type="button" role="radio" aria-checked={fmt === k} className={'segb' + (fmt === k ? ' on' : '')} onClick={() => setFmt(k)}>{l}</button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
