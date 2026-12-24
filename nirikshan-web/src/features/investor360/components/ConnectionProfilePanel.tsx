// Right-hand panel of Connected accounts.
// Nothing selected (main account) → network summary. A person selected → their profile and how they connect.
import { OrgIcon, PersonIcon } from '@/shared/components/icons';
import { KeyValueGroup } from '@/shared/components/ui';
import { Hop } from './NetworkMap';
import { degreeLabel, typeLabel } from '../utils/network';
import { lakh } from '@/shared/utils/format';
import type { buildGraph, NetworkLink } from '../utils/network';
import type { Network, NetworkNode, SubOperation } from '../types';

type RiskKey = keyof Network['riskColors'];
type FlagKey = keyof Network['flagCodes'];

export interface ConnectionProfilePanelProps {
  network: Network;
  graph: ReturnType<typeof buildGraph>;
  /** Sub-operation chip colours. */
  subOperations: SubOperation[];
  selectedId: string;
  /** Nodes shown at the current depth, excluding the main account. */
  visibleNodes: NetworkNode[];
  visibleLinks: NetworkLink[];
  flagSel: Record<string, boolean>;
  onToggleFlag: (flag: string) => void;
  onSelect: (id: string) => void;
  onBackToMain: () => void;
  /** 1–3 */
  depth: number;
  /** "Open Investor 360 ↗" */
  onOpenInvestor?: (node: NetworkNode) => void;
}

/**
 * @param network        data.network
 * @param graph          buildGraph(network)
 * @param subOperations  data.subOperations (sub-op chip colours)
 * @param selectedId     selected node id
 * @param visibleNodes   nodes shown at the current depth (excluding the main account)
 * @param visibleLinks   links shown at the current depth
 * @param flagSel        { [flag]: true }
 * @param onToggleFlag   (flag) => void
 * @param onSelect       (id) => void
 * @param onBackToMain   () => void
 * @param depth          1–3
 * @param onOpenInvestor (node) => void   "Open Investor 360 ↗"
 */
export default function ConnectionProfilePanel({ network, graph, subOperations, selectedId, visibleNodes, visibleLinks, flagSel, onToggleFlag, onSelect, onBackToMain, depth, onOpenInvestor }: ConnectionProfilePanelProps) {
  const { G, linkOf, routesTo, hopsOf } = graph;
  const S = G[selectedId];
  const main = network.mainName;

  if (S.level === 0) {
    const net = visibleNodes;
    const flagged = net.filter((n) => n.flags.length);
    const caseN = net.reduce((a, n) => a + (parseInt(String(n.linkedCases), 10) || 0), 0);
    const tiles: [number, string, string][] = [[net.length, 'Connections', '#0a192f'], [net.filter((n) => n.level === 1).length, 'Direct (1st degree)', '#0a192f'], [net.filter((n) => n.level > 1).length, 'Indirect (2nd+ degree)', '#0a192f'], [flagged.length, 'With screening flags', '#b3261e']];
    const top = flagged.slice().sort((a, b) => b.flags.length - a.flags.length || b.score - a.score).slice(0, 3);
    const comp: [string, number][] = [['Individuals', net.filter((n) => !n.isOrg).length], ['Non-individuals', net.filter((n) => n.isOrg).length], ['IPRU investors', net.filter((n) => n.isInvestor).length], ['Not IPRU investors', net.filter((n) => !n.isInvestor).length],
      ['Links from IPRU records', visibleLinks.filter((l) => l.source === 'IPRU records').length], ['Links from external sources', visibleLinks.filter((l) => l.source !== 'IPRU records').length], ['Linked cases across connections', caseN]];
    return (
      <>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#dc6009', letterSpacing: '.05em', textTransform: 'uppercase' }}>Connection Summary</div>
          <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{main}’s network</div>
          <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>Showing {depth} level{depth > 1 ? 's' : ''} · {net.length} connections, {visibleLinks.length} links</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
          {tiles.map(([v, l, c]) => (
            <div key={l} style={{ background: '#f8fafc', border: '1px solid #eef0f2', borderRadius: 12, padding: '10px 12px' }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: c }}>{v}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#5c6e89' }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>Screening Flags in the Network</div>
          {Object.keys(network.flagCodes).map((f) => {
            const n = net.filter((x) => x.flags.includes(f)).length, on = !!flagSel[f];
            return (
              <button key={f} onClick={() => onToggleFlag(f)} aria-pressed={on}
                style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', border: `1px solid ${on ? '#b3261e' : '#eef0f2'}`, background: on ? '#fff2f2' : '#fff', borderRadius: 10, padding: '6px 10px', fontSize: 13, fontWeight: 600, color: n ? '#0a192f' : '#9aa7ba' }}>
                <span style={{ background: '#b3261e', color: '#fff', borderRadius: 999, padding: '1px 6px', fontSize: 12, fontWeight: 900, minWidth: 26, textAlign: 'center' }}>{network.flagCodes[f as FlagKey]}</span>
                <span style={{ flex: 1, textAlign: 'left' }}>{f}</span><b>{n}</b>
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>Needs Attention</div>
          {top.map((n) => (
            <button key={n.id} onClick={() => onSelect(n.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #eef0f2', background: '#fff', borderRadius: 10, padding: '8px 10px', textAlign: 'left' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 13, fontWeight: 800, color: '#0a192f' }}>{n.name}</span>
                <span style={{ display: 'block', fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>{degreeLabel(n)} · {n.level === 1 ? linkOf(network.mainId, n.id)?.role : 'via ' + (n.parent ? G[n.parent].short : '')}</span>
              </span>
              <span style={{ display: 'flex', gap: 3 }}>{n.flags.map((f) => <span key={f} style={{ background: '#b3261e', color: '#fff', borderRadius: 4, padding: '1px 4px', fontSize: 11, fontWeight: 900 }}>{network.flagCodes[f as FlagKey]}</span>)}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>By Relationship</div>
          <KeyValueGroup columns="1fr auto" rows={network.summaryGroups.map((g) => ({ label: g.label, value: <b>{net.filter((n) => n.group === g.key).length}</b> }))} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>Composition &amp; Sources</div>
          <KeyValueGroup columns="1fr auto" rows={comp.map(([label, v]) => ({ label, value: <b>{v}</b> }))} />
        </div>
      </>
    );
  }

  // selected person
  const rc = network.riskColors[S.risk as RiskKey];
  const routes = routesTo(S.id);
  const hops = routes[0] ? hopsOf(routes[0]) : [];
  const x = S.holdings;
  const stats = x ? (() => {
    const inv = Object.values(x.subs as unknown as Record<string, number>).reduce((a, b) => a + b, 0), r = x.cur + x.red - inv;
    return [['Invested', lakh(inv)], ['Current', lakh(x.cur)], ['Redeemed', lakh(x.red)], ['Return', (r >= 0 ? '+' : '−') + lakh(Math.abs(r)), r >= 0 ? '#1e7a4c' : '#b3261e']];
  })() : [];
  const basicRows = [{ label: 'PAN', value: S.pan }]
    .concat(S.isInvestor ? S.details.filter((r) => ['Investor category', 'Folios', 'KYC status', 'Contact'].includes(r.label)) : S.details)
    .concat([{ label: 'Linked Cases', value: S.linkedCases }]);

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '3px 10px', borderRadius: 999, background: '#eef1fc', color: '#4f6dd0' }}>{degreeLabel(S)} connection</span>
        <div style={{ flex: 1 }} />
        <button className="lnk" onClick={onBackToMain}>← Network Summary</button>
      </div>
      <div style={{ border: '1px solid #eef0f2', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 10, background: '#fff', boxShadow: '0 1px 3px rgba(10,25,47,.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: rc, border: `3px solid ${rc}`, background: '#fff' }}>
            {S.isOrg ? <OrgIcon size="55%" detailed /> : <PersonIcon size="55%" />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0a192f' }}>{S.name}</div>
            <div style={{ fontSize: 13, color: '#5c6e89', fontWeight: 600 }}>{typeLabel(S)}</div>
          </div>
          {S.isInvestor ? (
            <div style={{ textAlign: 'right', flex: 'none' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#5c6e89' }}>Profile risk rating</div>
              <div style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1, color: rc }}>{(S.score / 25).toFixed(1)}</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: rc }}>{S.risk}</div>
            </div>
          ) : null}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {(x ? x.ents : []).map((e) => <span key={e} style={{ display: 'inline-flex', alignItems: 'center', fontSize: 12, fontWeight: 800, padding: '3px 9px', borderRadius: 999, border: '1px solid #c7d2e6', background: '#f2f5fb', color: '#073b78' }}>{e}</span>)}
          <span style={{ fontSize: 12, fontWeight: 800, padding: '3px 10px', borderRadius: 8, ...(S.isInvestor ? { background: '#f0fdf4', color: '#1e7a4c' } : { background: '#f5f5f5', color: '#5c6e89' }) }}>{S.isInvestor ? '✓ IPRU Investor' : 'Not an IPRU Investor'}</span>
          {S.flags.map((f) => <span key={f} className="chip High" style={{ padding: '2px 8px' }}>⚑ {f}</span>)}
        </div>
        {S.isInvestor ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#5c6e89' }}>Sub-operations</span>
              {subOperations.filter((o) => (x?.subs as Record<string, number> | undefined)?.[o.code]).map((o) => (
                <span key={o.code} style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 999, padding: '2px 10px', fontSize: 12, fontWeight: 800, background: o.tint, color: o.color, border: `1px solid ${o.color}33` }}>{o.code}</span>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', border: '1px solid #eef0f2', borderRadius: 10, overflow: 'hidden' }}>
              {stats.map(([l, v, c]) => (
                <div key={l} style={{ padding: '6px 8px', borderLeft: '1px solid #eef0f2', minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#5c6e89', whiteSpace: 'nowrap' }}>{l}</div>
                  <div style={{ fontSize: 13, fontWeight: 900, whiteSpace: 'nowrap', color: c || '#0a192f' }}>{v}</div>
                </div>
              ))}
            </div>
            <button className="btn" style={{ minHeight: 32, alignSelf: 'flex-start', fontSize: 13 }} onClick={() => onOpenInvestor && onOpenInvestor(S)}>Open Investor 360 ↗</button>
          </>
        ) : (
          <div style={{ fontSize: 13, color: '#5c6e89', fontWeight: 600, background: '#f5f5f5', borderRadius: 10, padding: '8px 10px' }}>Not an IPRU investor, so there is no risk rating or investment data. Details recorded for this role are below.</div>
        )}
      </div>
      <div style={{ background: '#fff8f6', border: '1px solid #f3b27a', borderRadius: 12, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#dc6009', letterSpacing: '.05em', textTransform: 'uppercase' }}>How connected to {main}</div>
        <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#dc6009', flex: 'none' }} />{main} <span style={{ color: '#5c6e89', fontWeight: 600 }}>· main account</span>
        </div>
        {hops.map((h, k) => <Hop key={k} h={h} accent="#f3b27a" showMatchedOnLabel articleLink />)}
        {routes.length > 1 ? <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>Also linked through {routes.length - 1} other route{routes.length > 2 ? 's' : ''}. Hover the person in the network to see them.</div> : null}
      </div>
      <div style={{ fontSize: 12, fontWeight: 800, color: '#5c6e89', letterSpacing: '.05em', textTransform: 'uppercase' }}>Basic profile</div>
      <KeyValueGroup rows={basicRows} />
    </>
  );
}
