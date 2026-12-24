// Sticky investor header. Two layouts:
//  • full   – shown at the top of the page
//  • pinned – compact bar shown once the "Investment by sub-operation" card scrolls out of view;
//             it carries the sub-operation filter chips so the filter stays reachable.
import { useState } from 'react';
import { BackCircleIcon, ChevronDown, ExternalIcon, RiskGauge } from '@/shared/components/icons';
import RiskRatingPopover from './RiskRatingPopover';
import type { CSSProperties } from 'react';
import type { Investor, SubOperation } from '../types';

const entityStyle = (small: boolean): CSSProperties => ({
  display: 'inline-flex', alignItems: 'center', fontSize: 12, fontWeight: 800, padding: small ? '2px 8px' : '3px 9px', borderRadius: 999,
  border: '1px solid #c7d2e6', background: '#f2f5fb', color: '#073b78', whiteSpace: 'nowrap',
});
const divider = <span aria-hidden="true" style={{ width: 1, alignSelf: 'stretch', background: '#eef0f2', margin: '4px 0' }} />;

function BackButton({ onBack, title, size = 46 }: { onBack?: () => void; title: string; size?: number }) {
  return (
    <button onClick={onBack} title={title} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, border: 0, background: 'none', fontSize: 14, fontWeight: 800, color: '#0a192f', padding: 0 }}>
      <span style={{ width: size, height: size, borderRadius: '50%', border: '1px solid #fde68a', background: '#fff9e6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <BackCircleIcon />
      </span>
      Back
    </button>
  );
}

/**
 * @param investor        data.investor
 * @param pinned          true = compact layout
 * @param backTitle       tooltip for Back
 * @param onBack          () => void
 * @param onInitiateScreening () => void   opens the Initiate Profile Screening dialog
 * @param riskOpen / onToggleRisk          risk popover state (owned by the page)
 * @param subOperations   data.subOperations (pinned layout only)
 * @param selectedSubOps  string[]          (pinned layout only)
 * @param onToggleSubOp   (code) => void    (pinned layout only)
 * @param onClearSubOps   () => void        (pinned layout only)
 */
export interface InvestorHeaderProps {
  investor: Investor;
  pinned: boolean;
  backTitle: string;
  onBack?: () => void;
  onInitiateScreening: () => void;
  riskOpen: boolean;
  onToggleRisk: () => void;
  subOperations: SubOperation[];
  selectedSubOps: string[];
  onToggleSubOp: (code: string) => void;
  onClearSubOps: () => void;
}

export default function InvestorHeader({
  investor, pinned, backTitle, onBack, onInitiateScreening, riskOpen, onToggleRisk,
  subOperations, selectedSubOps, onToggleSubOp, onClearSubOps,
}: InvestorHeaderProps) {
  const [nameOpen, setNameOpen] = useState(false);
  const canExpand = investor.name.length > 80;
  const short = investor.name.length > 20 ? investor.name.slice(0, 17) + '…' : investor.name;

  if (pinned) {
    const all = selectedSubOps.length === 0;
    return (
      <div aria-label="Investor (collapsed)" style={{ background: '#fff', display: 'flex', alignItems: 'center', gap: 12, minHeight: 72, padding: '8px 40px', borderBottom: '1px solid #eef0f2' }}>
        <BackButton onBack={onBack} title={backTitle} size={40} />
        {divider}
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#5c6e89', flex: 'none' }}>{investor.initials}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: '0 1 auto' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
            <span title={investor.name} style={{ fontSize: 16, fontWeight: 800, color: '#0a192f' }}>{short}</span>
            {investor.entities.map((e) => <span key={e} style={entityStyle(true)}>{e}</span>)}
          </span>
          <span style={{ fontSize: 13, color: '#5c6e89', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{investor.type} · PAN: {investor.pan}</span>
        </div>
        {divider}
        <div role="group" aria-label="Sub-operation filter" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap', overflowX: 'auto', scrollbarWidth: 'none' }}>
          {subOperations.map((o) => {
            const on = selectedSubOps.includes(o.code), zero = o.invested === 0;
            return (
              <button key={o.code} onClick={() => !zero && onToggleSubOp(o.code)} aria-pressed={on}
                aria-label={zero ? `${o.code} ${o.name}: no investment yet` : `${o.code} ${o.name}${on ? ', selected' : ''}. Filter the page by ${o.code}`}
                style={{
                  display: 'inline-flex', flex: 'none', alignItems: 'center', gap: 6, minHeight: 32, padding: '0 11px', whiteSpace: 'nowrap', borderRadius: 999, fontSize: 13, fontWeight: 800,
                  ...(zero ? { cursor: 'default', border: '1px dashed #c9d0da', background: '#fff', color: '#9aa7ba' }
                    : on ? { border: '1px solid #e77817', background: '#fff8f6', color: '#dc6009' }
                      : all ? { border: '1px solid #e5e8eb', background: '#fff', color: '#0a192f' }
                        : { border: '1px solid #eef0f2', background: '#f5f5f5', color: '#9aa7ba' }),
                }}>
                <i style={{ width: 8, height: 8, borderRadius: '50%', background: on || all ? o.color : '#c9d0da' }} />
                {o.code}
                {on ? <span style={{ fontSize: 11, fontWeight: 900 }}>✓</span> : null}
              </button>
            );
          })}
          {!all ? <button className="lnk" style={{ fontSize: 13, whiteSpace: 'nowrap', flex: 'none' }} onClick={onClearSubOps}>Show All</button> : null}
        </div>
        {divider}
        <button className="vd-btn vd-btnp" onClick={onInitiateScreening} style={{ height: 40, fontSize: 14, padding: '0 14px', flex: 'none' }}>Initiate PS</button>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, flex: 'none' }}>
          <button className="lnk" onClick={onToggleRisk} aria-expanded={riskOpen} style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
            Profile Risk Rating<ExternalIcon />
          </button>
          <span title={`Composite risk score ${investor.risk.score} of ${investor.risk.max} · ${investor.risk.level}`} style={{ fontSize: 26, fontWeight: 900, color: '#b3261e', lineHeight: 1 }}>{investor.risk.score}</span>
          {riskOpen ? <RiskRatingPopover risk={investor.risk} showLevelInTitle onClose={onToggleRisk} top="calc(100% + 14px)" /> : null}
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Investor" style={{ background: '#fff', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20, padding: '18px 40px', borderBottom: '1px solid #eef0f2' }}>
      <BackButton onBack={onBack} title={backTitle} />
      <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#5c6e89' }}>{investor.initials}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: '1 1 360px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span title={investor.name} style={{ fontSize: 18, fontWeight: 800, color: '#0a192f', lineHeight: 1.3, maxWidth: 340, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: canExpand && !nameOpen ? 2 : 'unset', overflow: 'hidden' }}>
            {investor.name}
          </span>
          {canExpand ? (
            <button onClick={() => setNameOpen(!nameOpen)} aria-expanded={nameOpen} aria-label={nameOpen ? 'Show Less of the Name' : 'Show Full Name'} title={nameOpen ? 'Show Less of the Name' : 'Show Full Name'}
              style={{ width: 26, height: 26, borderRadius: '50%', border: '1px solid #e5e8eb', background: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0, color: '#0a192f' }}>
              <ChevronDown style={{ transition: 'transform .2s', transform: `rotate(${nameOpen ? 180 : 0}deg)` }} />
            </button>
          ) : null}
          {investor.entities.map((e) => <span key={e} style={entityStyle(false)}>{e}</span>)}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', fontSize: 13, color: '#5c6e89', fontWeight: 500 }}>
          <span className="tag" style={{ background: '#f5f5f5', fontWeight: 700, color: '#0a192f' }}>{investor.type}</span>
          <span>PAN: {investor.pan}</span>
          <span>Customer ID: {investor.customerId}</span>
          <span>Investor since: {investor.investorSince}</span>
        </div>
      </div>
      <button className="vd-btn vd-btnp" onClick={onInitiateScreening} style={{ height: 44, fontSize: 14, padding: '0 16px', flex: 'none' }}>Initiate Profile Screening</button>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 20, borderLeft: '1px solid #eef0f2' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <button className="lnk" onClick={onToggleRisk} aria-expanded={riskOpen} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Profile Risk Rating<ExternalIcon /></button>
          <span className={'chip ' + investor.risk.level}>
            ● {investor.risk.level}{' '}
            <span title={`Composite risk score ${investor.risk.score} of ${investor.risk.max}`} aria-hidden="true"
              style={{ width: 16, height: 16, borderRadius: '50%', border: '1.5px solid currentColor', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>i</span>
          </span>
        </div>
        <RiskGauge score={investor.risk.score} />
        {riskOpen ? <RiskRatingPopover risk={investor.risk} onClose={onToggleRisk} /> : null}
      </div>
    </section>
  );
}
