// "Profile Risk Rating" popover: composite score and the weighted factors behind it.

import type { Investor } from '../types';

export default function RiskRatingPopover({ risk, showLevelInTitle, onClose, top = 'calc(100% + 10px)' }: {
  risk: Investor['risk'];
  showLevelInTitle?: boolean;
  onClose: () => void;
  top?: string;
}) {
  return (
    <div role="dialog" aria-label="Profile risk rating"
      style={{ position: 'absolute', top, right: 0, width: 360, maxWidth: '80vw', background: '#fff', border: '1px solid #eef0f2', borderRadius: 16, boxShadow: '0 12px 32px rgba(10,25,47,.18)', padding: 16, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 25 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <b style={{ fontSize: 15 }}>
          Composite risk score · {risk.score} / {risk.max}{showLevelInTitle ? ' · ' + risk.level : ''}
        </b>
        <div style={{ flex: 1 }} />
        <button aria-label="Close" onClick={onClose} style={{ border: 0, background: 'none', fontSize: 18, color: '#5c6e89' }}>✕</button>
      </div>
      <div style={{ fontSize: 13, color: '#b3261e', fontWeight: 600 }}>{risk.changeText}</div>
      <div className="grp">
        {risk.factors.map((f) => (
          <div className="kv" key={f.factor} style={{ gridTemplateColumns: '1fr auto auto' }}>
            <span className="k">{f.factor}</span><span>{f.weight}</span><b style={{ color: '#b3261e' }}>{f.contribution}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
