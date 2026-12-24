// List view of connected accounts (same filters as the map). Hover highlights; click selects.
import { OrgIcon, PersonIcon } from '@/shared/components/icons';
import { RiskChip } from '@/shared/components/ui';
import type { Network, NetworkNode } from '../types';
import type { NetworkLink } from '../utils/network';

export interface ConnectionRow {
  node: NetworkNode;
  link: NetworkLink;
  viaShort: string;
}

/**
 * @param rows        [{ node, link, viaShort }]   visible + filtered, sorted by level then score
 * @param riskColors  data.network.riskColors
 * @param selectedId, hoverId, onSelect(id), onHover(id|null)
 * @param onOpenInvestor(node)  PAN link → open that investor's Investor 360 (IPru investors only; 'Not rated' = Non IPRU Inv.)
 */
export interface ConnectionsListProps {
  rows: ConnectionRow[];
  riskColors: Network['riskColors'];
  selectedId: string | null;
  hoverId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  degreeOf: (n: NetworkNode) => string;
  onOpenInvestor?: (n: NetworkNode) => void;
}

export default function ConnectionsList({ rows, riskColors, selectedId, hoverId, onSelect, onHover, degreeOf, onOpenInvestor }: ConnectionsListProps) {
  return (
    <div style={{ overflow: 'auto', maxHeight: '100%' }}>
      <table className="tbl">
        <thead><tr><th>Account</th><th>Relationship</th><th>Matched on</th><th>Risk · Screening</th></tr></thead>
        <tbody>
          {rows.map(({ node: n, link, viaShort }) => {
            const rc = riskColors[n.risk as keyof Network['riskColors']];
            const sel = selectedId === n.id;
            return (
              <tr key={n.id} onMouseEnter={() => onHover(n.id)} onMouseLeave={() => onHover(null)}
                style={{ cursor: 'pointer', background: sel ? '#fff8f6' : hoverId === n.id ? '#fafbfc' : '#fff', boxShadow: sel ? 'inset 3px 0 0 #e77817' : 'none' }}>
                <td>
                  <button onClick={() => onSelect(n.id)} style={{ border: 0, background: 'none', padding: 0, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 28, height: 28, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${rc}`, color: rc }}>
                      {n.isOrg ? <OrgIcon /> : <PersonIcon />}
                    </span>
                    <span style={{ display: 'block', fontSize: 14, fontWeight: 800, textDecoration: 'underline', color: '#0a192f' }}>{n.name}</span>
                  </button>
                  <div style={{ margin: '2px 0 0 36px', fontSize: 12 }}>
                    {n.risk !== 'Not rated' ? (
                      <button onClick={(e) => { e.stopPropagation(); onOpenInvestor && onOpenInvestor(n); }} title={'Open Investor 360 for ' + n.name}
                        style={{ border: 0, background: 'none', padding: 0, font: 'inherit', fontSize: 12, fontWeight: 700, color: '#4f6dd0', textDecoration: 'underline', cursor: 'pointer', whiteSpace: 'nowrap' }}>PAN: {n.pan}</button>
                    ) : (
                      <><span style={{ display: 'block', fontWeight: 600, color: '#5c6e89', whiteSpace: 'nowrap' }}>PAN: {n.pan}</span><span style={{ display: 'block', fontWeight: 600, color: '#5c6e89' }}>Non IPRU Inv.</span></>
                    )}
                  </div>
                </td>
                <td>{link.role}{n.level > 1 ? ' · via ' + viaShort : ''}<div style={{ marginTop: 4 }}><span className="tag">{degreeOf(n)}</span></div></td>
                <td>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{link.matchedOn.map((m) => <span key={m} className="pm">{m}</span>)}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3, color: link.source === 'IPRU records' ? '#1e7a4c' : '#5c6e89' }}>Source: {link.source}</div>
                </td>
                <td>
                  <RiskChip risk={n.risk} />
                  <div style={{ fontWeight: 800, color: n.flags.length ? '#b3261e' : '#9aa7ba', marginTop: 6, fontSize: 13 }}>{n.flags.length ? n.flags.join(' · ') : '—'}</div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!rows.length ? <div style={{ padding: 24, textAlign: 'center', color: '#5c6e89', fontSize: 14, fontWeight: 600 }}>No connections match these filters.</div> : null}
    </div>
  );
}
