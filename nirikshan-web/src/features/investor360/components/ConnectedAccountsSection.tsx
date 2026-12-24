// "Connected Accounts & Relationships": filters (relationship, depth, risk, screening), Map / List view,
// full view, and the right-hand summary / profile panel. All network state lives here.
import { useMemo, useState, type CSSProperties } from 'react';
import { buildGraph, degreeLabel, isVisible, passesFilters } from '../utils/network';
import { Segmented } from '@/shared/components/ui';
import NetworkMap from './NetworkMap';
import ConnectionsList from './ConnectionsList';
import ConnectionProfilePanel from './ConnectionProfilePanel';
import type { Network, NetworkNode, SubOperation } from '../types';

export interface MapView {
  zoom: number;
  pan: { x: number; y: number } | null;
}
type RiskKey = keyof Network['riskColors'];

const ALL_RISKS: Record<string, boolean> = { High: true, Medium: true, Low: true, 'Not rated': true };
// 12px between a filter label and its first option (6px gap + 6px margin); 12px between groups
const label: CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: '.04em', textTransform: 'uppercase', color: '#5c6e89', whiteSpace: 'nowrap', marginRight: 6 };
const group: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' };
const divider = <span aria-hidden="true" style={{ width: 1, height: 24, background: '#e5e8eb', flex: 'none' }} />;
const RISK_LABEL: Record<string, string> = { 'Not rated': 'Non IPRU Inv.' };

/**
 * @param network         data.network
 * @param subOperations   data.subOperations
 * @param onOpenInvestor  (node) => void   open another investor's 360
 */
export interface ConnectedAccountsSectionProps {
  network: Network;
  subOperations: SubOperation[];
  /** Open another investor's Investor 360. */
  onOpenInvestor?: (node: NetworkNode) => void;
}

export default function ConnectedAccountsSection({ network, subOperations, onOpenInvestor }: ConnectedAccountsSectionProps) {
  const graph = useMemo(() => buildGraph(network), [network]);
  const { G, linkOf } = graph;

  const [view, setView] = useState<'map' | 'list'>('map');
  const [depth, setDepth] = useState<'1' | '2' | '3'>('2');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [relSel, setRelSel] = useState<Record<string, boolean>>({});
  const [riskSel, setRiskSel] = useState(ALL_RISKS);
  const [flagSel, setFlagSel] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string>(network.mainId);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [mapView, setMapView] = useState<MapView>({ zoom: 1, pan: null });
  const [full, setFull] = useState(false);

  const depthN = Number(depth);
  const visible = (id: string) => isVisible(G, id, depthN, expanded);
  const filters = { relSel, riskSel, flagSel };
  const passes = (n: NetworkNode) => passesFilters(n, filters);
  const others = Object.values(G).filter((n) => n.level > 0 && visible(n.id));
  const visibleLinks = network.links.filter((l) => visible(l.from) && visible(l.to));
  const relAny = Object.values(relSel).some(Boolean);
  const anyFilter = relAny || Object.values(flagSel).some(Boolean) || !riskSel.High || !riskSel.Medium || !riskSel.Low;

  const listRows = others.filter(passes).sort((a, b) => a.level - b.level || b.score - a.score)
    .flatMap((n) => {
      const link = n.parent ? linkOf(n.parent, n.id) : undefined;
      return link && n.parent ? [{ node: n, link, viaShort: G[n.parent].short }] : [];
    });

  const chip = (on: boolean): CSSProperties => ({ display: 'inline-flex', alignItems: 'center', gap: 5, minHeight: 32, padding: '0 8px', borderRadius: 999, fontSize: 13, fontWeight: 700, border: `1px solid ${on ? '#e77817' : '#e5e8eb'}`, background: on ? '#fff8f6' : '#fff', color: on ? '#b4500a' : '#0a192f' });
  const badge = (on: boolean): CSSProperties => ({ fontSize: 12, fontWeight: 800, borderRadius: 999, padding: '1px 6px', ...(on ? { color: '#fff', background: '#dc6009' } : { background: '#e5e8eb', color: '#0a192f' }) });
  const toggleFlag = (f: string) => setFlagSel({ ...flagSel, [f]: !flagSel[f] });

  return (
    <>
      <div className="eb" id="connected">Connected Accounts</div>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 className="h3">Connected Accounts &amp; Relationships</h3>
              <span style={{ fontSize: 12, fontWeight: 800, padding: '3px 10px', borderRadius: 999, color: '#fff', background: 'linear-gradient(90deg,#be2a2a,#ef7f1a)', whiteSpace: 'nowrap' }}>{others.length} shown</span>
            </div>
            <p className="sub" style={{ marginTop: 4 }}>Hover a person to see how they connect to {network.mainName}. Click a person to see their details on the right.</p>
          </div>
          <div style={{ flex: 1 }} />
          <Segmented ariaLabel="View" value={view} onChange={(v) => { setView(v); setHoverId(null); }} options={[{ key: 'map', label: 'Map View' }, { key: 'list', label: 'List View' }]} />
        </div>

        <div style={full ? { position: 'fixed', inset: 0, zIndex: 30, background: '#f8f8f8', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 } : { display: 'flex', flexDirection: 'column', gap: 16 }}>
          {full ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h3 className="h3" style={{ fontSize: 18 }}>Relationship Network · {network.mainName}</h3>
              <div style={{ flex: 1 }} />
              <button className="btn" onClick={() => { setFull(false); setMapView({ ...mapView, pan: null }); setHoverId(null); }}>✕ Exit Full View</button>
            </div>
          ) : null}

          {/* filters: two rows — Relationship + Network depth, then Risk + Screening */}
          <div style={{ background: '#f8fafc', border: '1px solid #eef0f2', borderRadius: 14, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <div role="group" aria-label="Relationship" style={group}>
                <span style={label}>Relationship</span>
                {network.relationshipTabs.map((t) => {
                  const on = t.key === 'all' ? !relAny : !!relSel[t.key];
                  const count = others.filter((n) => t.key === 'all' || n.group === t.key).length;
                  return (
                    <button key={t.key} onClick={() => setRelSel(t.key === 'all' ? {} : { ...relSel, [t.key]: !relSel[t.key] })} aria-pressed={on} style={chip(on)}>
                      {t.label}<span style={badge(on)}>{count}</span>
                    </button>
                  );
                })}
              </div>
              {divider}
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={label}>Network depth</span>
                <Segmented ariaLabel="Network depth in levels" value={depth} onChange={(d) => { setDepth(d); setExpanded({}); }} buttonStyle={{ minWidth: 36, padding: '4px 12px' }}
                  options={(['1', '2', '3'] as const).map((d) => ({ key: d, label: d }))} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <div role="group" aria-label="Risk" style={group}>
                <span style={label}>Risk</span>
                {['High', 'Medium', 'Low', 'Not rated'].map((r) => {
                  const on = riskSel[r];
                  return (
                    <button key={r} onClick={() => setRiskSel({ ...riskSel, [r]: !on })} aria-pressed={on}
                      style={{ display: 'flex', alignItems: 'center', gap: 5, border: `1px solid ${on ? '#e5e8eb' : '#eef0f2'}`, background: on ? '#fff' : '#f5f5f5', borderRadius: 999, padding: '0 8px', minHeight: 32, fontSize: 13, fontWeight: 700, color: on ? '#0a192f' : '#9aa7ba' }}>
                      <i style={{ width: 8, height: 8, borderRadius: '50%', display: 'inline-block', background: on ? network.riskColors[r as RiskKey] : '#c9d0da' }} />{RISK_LABEL[r] || r}
                    </button>
                  );
                })}
              </div>
              {divider}
              <div role="group" aria-label="Screening" style={group}>
                <span style={label}>Screening</span>
                {Object.keys(network.flagCodes).map((f) => {
                  const on = !!flagSel[f];
                  return (
                    <button key={f} onClick={() => toggleFlag(f)} aria-pressed={on}
                      style={{ display: 'flex', alignItems: 'center', gap: 5, border: `1px solid ${on ? '#b3261e' : '#e5e8eb'}`, background: on ? '#fff2f2' : '#fff', borderRadius: 999, padding: '0 8px 0 4px', minHeight: 32, fontSize: 13, fontWeight: 700, color: on ? '#b3261e' : '#0a192f' }}>
                      <span style={{ background: '#b3261e', color: '#fff', borderRadius: 999, padding: '2px 6px', fontSize: 11, fontWeight: 900 }}>{network.flagCodes[f as keyof Network['flagCodes']]}</span>{f}
                    </button>
                  );
                })}
              </div>
              <div style={{ flex: 1 }} />
              {anyFilter ? <button className="lnk" onClick={() => { setRelSel({}); setFlagSel({}); setRiskSel(ALL_RISKS); }}>Clear All Filters</button> : null}
            </div>
          </div>

          <div style={full ? { display: 'flex', gap: 16, flex: 1, minHeight: 0 } : { display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'stretch' }}>
            <div style={{ flex: '7 1 560px', minWidth: 0, border: '1px solid #eef0f2', borderRadius: 16, background: '#fff', display: 'flex', flexDirection: 'column', overflow: 'hidden', ...(full ? {} : { height: 690 }) }}>
              {view === 'map' ? (
                <NetworkMap network={network} graph={graph} visible={visible} passes={passes} depth={depthN} expanded={expanded}
                  onToggleExpand={(id: string) => setExpanded({ ...expanded, [id]: !expanded[id] })}
                  selectedId={selectedId} hoverId={hoverId} onSelect={setSelectedId} onHover={setHoverId}
                  zoom={mapView.zoom} pan={mapView.pan} onViewChange={setMapView}
                  full={full} onToggleFull={() => { setFull(!full); setMapView({ ...mapView, pan: null }); setHoverId(null); }} />
              ) : (
                <ConnectionsList rows={listRows} riskColors={network.riskColors} selectedId={selectedId} hoverId={hoverId} onSelect={setSelectedId} onHover={setHoverId} degreeOf={degreeLabel} onOpenInvestor={onOpenInvestor} />
              )}
            </div>
            <div style={{ background: '#fff', border: '1px solid #eef0f2', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflow: 'auto', ...(full ? { flex: '0 0 30%' } : { flex: '3 1 300px', maxHeight: 690 }) }}>
              <ConnectionProfilePanel network={network} graph={graph} subOperations={subOperations} selectedId={selectedId}
                visibleNodes={others} visibleLinks={visibleLinks} flagSel={flagSel} onToggleFlag={toggleFlag}
                onSelect={setSelectedId} onBackToMain={() => setSelectedId(network.mainId)} depth={depthN} onOpenInvestor={onOpenInvestor} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
