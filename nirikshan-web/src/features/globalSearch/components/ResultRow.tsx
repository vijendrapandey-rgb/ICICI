import { CURRENT_YEAR, TYPE_LABEL, classify, isUnique } from '../logic/classify';
import type { Chip, SearchInvestor } from '../types';

const SUB_OP_COLOR: Record<string, [string, string]> = {
  MF: ['#073b78', '#e8eef7'], SIF: ['#97291e', '#f8eae8'], AIF: ['#ae7c00', '#fbf3e0'], PMS: ['#1e7a4c', '#e6f4ec'],
};
const RISK_COLOR: Record<string, [string, string]> = {
  High: ['#b3261e', '#fdecea'], Medium: ['#dc6009', '#fff4ea'], Low: ['#1e7a4c', '#e6f4ec'],
};
const WC_COLOR: Record<string, [string, string]> = {
  Sanction: ['#b3261e', '#fdecea'], PEP: ['#dc6009', '#fff4ea'], 'Negative News': ['#8a1c14', '#f8eae8'], LEA: ['#073b78', '#e8eef7'],
};
const norm = (v: string) => v.replace(/[-\s]/g, '').toUpperCase();

export interface ResultRowProps {
  investor: SearchInvestor;
  chips: Chip[];
  index: number;
  active: boolean;
  onHover: (i: number) => void;
  onOpen: (d: SearchInvestor, caseId: string | null) => void;
  onOpenTransactionCases: (pan: string) => void;
  onOpenProfileCases: (pan: string) => void;
}

/** One investor in the results: identity, investor details, AML alerts, name screening. */
export function ResultRow({ investor: d, chips, index, active, onHover, onOpen, onOpenTransactionCases, onOpenProfileCases }: ResultRowProps) {
  const has = (k: Chip['type']) => chips.filter((c) => c.type === k);
  const H = (k: Chip['type']) => has(k).length > 0;
  const nameWords = has('name').map((c) => c.t.toLowerCase()).join(' ').split(/\s+/).filter(Boolean);
  const unique = chips.find(isUnique);
  const caseChip = has('case')[0];
  const caseId = caseChip ? d.transactionCases.find((c) => norm(c).indexOf(norm(caseChip.t)) === 0) ?? null : null;
  const folioChip = has('folio')[0];
  const panFull = has('pan').some((c) => !!classify(c.t).full);
  const year = d.dob.slice(-4);
  const words = d.name.split(' ');
  const initials = (words[0][0] + (words[words.length - 1][0] || '')).toUpperCase();

  // highlight the typed start of each name word
  const segs = words.flatMap((w, j) => {
    const sp = j < words.length - 1 ? ' ' : '';
    const q = nameWords.filter((x) => w.toLowerCase().indexOf(x) === 0).sort((a, b) => b.length - a.length)[0];
    return q ? [{ t: w.slice(0, q.length), mark: true }, { t: w.slice(q.length) + sp, mark: false }] : [{ t: w + sp, mark: false }];
  });

  const meta: { t: string; em: boolean }[] = [
    { t: 'PAN ' + (panFull || d.pan.indexOf('*') >= 0 ? d.pan : d.pan.slice(0, 5) + 'XXXX' + d.pan.slice(9)), em: H('pan') }, // masked PANs are shown as stored
    { t: d.type === 'Individual' ? 'Born ' + year + ' · ' + (/^\d{4}$/.test(year) ? CURRENT_YEAR - +year : '**') + ' yrs' : 'Incorporated ' + year, em: H('year') || H('age') }, // masked DOB: no age
    { t: d.city + ', ' + d.state + ' ' + d.pin, em: H('city') || H('pin') },
    {
      t: folioChip ? 'Folio ' + d.folios.find((f) => f.indexOf(folioChip.t.replace(/\s/g, '')) === 0) : d.folios.length + ' folio' + (d.folios.length > 1 ? 's' : ''),
      em: !!folioChip,
    },
  ];
  if (H('gender')) meta.push({ t: d.gender, em: true });
  if (H('mobile')) meta.push({ t: 'Mobile ' + d.mobile, em: true });
  if (H('email')) meta.push({ t: d.email, em: true });

  const kycColor = d.kycStatus === 'Verified' ? '#1e7a4c' : d.kycStatus === 'Expired' ? '#b3261e' : '#dc6009';
  const kycText = 'KYC ' + d.kycStatus + (d.kycDate ? ' · ' + (d.kycStatus === 'Expired' ? 'Expired ' : '') + d.kycDate : '');
  const tmN = d.transactionCases.length, psN = d.profileCases;
  const stop = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); };
  const exactLabel = 'Exact Match · ' + (caseId ? 'Case ID' : unique ? TYPE_LABEL[unique.type] : '');
  const [rc, rb] = RISK_COLOR[d.risk] ?? RISK_COLOR.Low;

  return (
    <li id={'gs-opt-' + index} role="option" aria-selected={active} className={'gs-row' + (active ? ' on' : '')}
      onClick={() => onOpen(d, caseId)} onMouseEnter={() => onHover(index)}>
      <div className={'gs-av' + (d.type === 'Individual' ? ' round' : '')} aria-hidden="true">{initials}</div>
      <div className="gs-row-body">
        {caseId && <div className="gs-caseline">Case {caseId} · Transaction Alert · Open</div>}
        <div className="gs-row-title">
          <span className="gs-name">{segs.map((g, i) => (g.mark ? <mark key={i}>{g.t}</mark> : <span key={i}>{g.t}</span>))}</span>
          <span className="tag">{d.type}</span>
          {d.minor && <span className="tag gs-minor">Minor</span>}
          {(unique || caseId) && <span className="tag gs-exact">{exactLabel}</span>}
          <span style={{ flex: 1 }} />
          {active && <span className="gs-open-hint">Open Investor 360 ↵</span>}
        </div>
        <div className="gs-sec">
          <span className="gs-sec-l">Investor Details</span>
          <div className="gs-sec-v">
            <div className="gs-meta">{meta.map((m, i) => <span key={i} className={m.em ? 'em' : undefined}>{m.t}</span>)}</div>
            <div className="gs-meta">
              <span style={{ fontWeight: 700, color: kycColor }}>{kycText}</span>
              <span className="gs-ops">
                {d.subOperations.map((o) => {
                  const [c, b] = SUB_OP_COLOR[o] ?? SUB_OP_COLOR.MF;
                  return <span key={o} className="tag" style={{ color: c, background: b, fontWeight: 800 }}>{o}</span>;
                })}
              </span>
            </div>
          </div>
        </div>
        <div className="gs-sec ruled">
          <span className="gs-sec-l">AML Alerts</span>
          <div className="gs-sec-v row">
            <span className="gs-risk" style={{ color: rc, background: rb }}>Risk {d.risk} · {d.riskScore.toFixed(1)}</span>
            {tmN > 0 && (
              <button type="button" className="gs-case-link" title={'Open Transaction Alert list filtered to PAN ' + d.pan}
                onClick={(e) => { stop(e); onOpenTransactionCases(d.pan); }}>
                {tmN} Transaction Case{tmN > 1 ? 's' : ''}
              </button>
            )}
            {tmN > 0 && psN > 0 && <span aria-hidden="true" className="gs-dot">·</span>}
            {psN > 0 && (
              <button type="button" className="gs-case-link" title={'Open Profile Screening list filtered to PAN ' + d.pan}
                onClick={(e) => { stop(e); onOpenProfileCases(d.pan); }}>
                {psN} Profile Case{psN > 1 ? 's' : ''}
              </button>
            )}
            {!tmN && !psN && <span className="gs-muted">No Open Cases</span>}
          </div>
        </div>
        <div className="gs-sec ruled">
          <span className="gs-sec-l" title="World-Check hits matched on this investor's PAN">Name Screening</span>
          <div className="gs-sec-v row">
            {d.worldCheck.length > 0 ? (
              <>
                {d.worldCheck.map((f) => {
                  const [c, b] = WC_COLOR[f] ?? WC_COLOR.LEA;
                  return <span key={f} className="tag" style={{ color: c, background: b, fontWeight: 800 }}>{f}</span>;
                })}
                <span className="gs-small">matched on PAN</span>
              </>
            ) : (
              <span className="gs-muted">No World-Check hits on this PAN</span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
