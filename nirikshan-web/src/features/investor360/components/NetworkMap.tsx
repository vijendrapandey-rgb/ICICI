// Relationship network map: drag to pan, zoom ±, recentre, full view, hover card per person.
// Line style = source of the link: solid = IPRU records, dashed = external (MCA, World-Check, public domain).
// Orange line = route from the main account to the hovered / selected person. Ring colour = risk rating.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { ExpandIcon, OrgIcon, PersonIcon, RecentreIcon } from '@/shared/components/icons';
import { RiskChip } from '@/shared/components/ui';
import { degreeLabel, typeLabel, type buildGraph, type GraphNode, type Hop as HopData } from '../utils/network';
import type { Network, NetworkNode } from '../types';
import type { MapView } from './ConnectedAccountsSection';

type RiskKey = keyof Network['riskColors'];
type FlagKey = keyof Network['flagCodes'];

const sizeOf = (n: Pick<NetworkNode, 'level'>) => (n.level === 0 ? 68 : [0, 50, 44, 40][n.level]);

/**
 * @param network        data.network
 * @param graph          utils/network buildGraph(network)
 * @param visible        (id) => boolean   depth / expand visibility
 * @param passes         (node) => boolean filter match (non-matching nodes fade)
 * @param depth          current depth (1–3)
 * @param expanded       { [id]: true } nodes expanded past the depth
 * @param onToggleExpand (id) => void
 * @param selectedId, hoverId, onSelect(id), onHover(id|null)
 * @param zoom, pan, onViewChange({ zoom, pan })   pan = null → centred on the main account
 * @param full, onToggleFull
 */
export interface NetworkMapProps {
  network: Network;
  graph: ReturnType<typeof buildGraph>;
  /** Depth / expand visibility. */
  visible: (id: string) => boolean;
  /** Filter match; non-matching nodes fade. */
  passes: (node: NetworkNode) => boolean;
  depth: number;
  /** Nodes expanded past the depth. */
  expanded: Record<string, boolean>;
  onToggleExpand: (id: string) => void;
  selectedId: string;
  hoverId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  zoom: number;
  /** null → centred on the main account */
  pan: MapView['pan'];
  onViewChange: (view: MapView) => void;
  full: boolean;
  onToggleFull: () => void;
}

export default function NetworkMap({ network, graph, visible, passes, depth, expanded, onToggleExpand, selectedId, hoverId, onSelect, onHover, zoom, pan, onViewChange, full, onToggleFull }: NetworkMapProps) {
  const { G, linkOf, routesTo, hopsOf } = graph;
  const vpRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [vp, setVp] = useState({ w: full ? 1100 : 560, h: 520 });

  useEffect(() => {
    const el = vpRef.current;
    if (!el) return undefined;
    const measure = () => setVp({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    return () => { ro?.disconnect(); };
  }, [full]);

  const main = G[network.mainId];
  const p = pan || { x: Math.round(vp.w / 2 - main.x * zoom), y: Math.round(vp.h / 2 - main.y * zoom) };

  // route highlight
  const focus = (!dragging && hoverId) || selectedId;
  const hot = new Set<string>();
  if (focus !== network.mainId) {
    const fp = routesTo(focus)[0] || [];
    for (let i = 0; i < fp.length - 1; i++) hot.add([fp[i], fp[i + 1]].sort().join('|'));
  }

  const zoomTo = (nz: number) => {
    nz = Math.max(0.6, Math.min(1.4, Math.round(nz * 10) / 10));
    const cx = vp.w / 2, cy = vp.h / 2;
    onViewChange({ zoom: nz, pan: { x: cx - ((cx - p.x) * nz) / zoom, y: cy - ((cy - p.y) * nz) / zoom } });
  };
  const guard = (fn: () => void) => () => { if (!moved.current) fn(); };

  const onDown = (e: ReactPointerEvent | ReactMouseEvent) => { drag.current = { x: e.clientX, y: e.clientY, px: p.x, py: p.y }; moved.current = false; };
  const onMove = (e: ReactPointerEvent | ReactMouseEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
    if (!moved.current && Math.abs(dx) + Math.abs(dy) < 4) return;
    moved.current = true;
    setDragging(true);
    onHover(null);
    onViewChange({ zoom, pan: { x: drag.current.px + dx, y: drag.current.py + dy } });
  };
  const onUp = () => {
    if (drag.current) {
      drag.current = null;
      setDragging(false);
      setTimeout(() => { moved.current = false; }, 0);
    }
  };

  const nodes = Object.values(G).filter((n) => visible(n.id));
  const links = network.links.filter((l) => visible(l.from) && visible(l.to));

  // hover card
  let card: HoverCardData | null = null;
  if (hoverId && !dragging && visible(hoverId)) {
    const n = G[hoverId], sz = sizeOf(n), sx = p.x + n.x * zoom, sy = p.y + n.y * zoom, W = 320;
    let left = sx > vp.w / 2 ? sx - W - (sz * zoom) / 2 - 14 : sx + (sz * zoom) / 2 + 14;
    left = Math.max(8, Math.min(left, vp.w - W - 8));
    const top = Math.max(8, Math.min(sy - 60, vp.h - 380));
    const isMain = n.id === network.mainId;
    const routes = isMain ? [] : routesTo(n.id);
    card = { n, left, top, W, isMain, routes };
  }

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid #eef0f2', fontSize: 12, fontWeight: 600, color: '#5c6e89' }}>
        <b style={{ fontSize: 14, color: '#0a192f' }}>Relationship network</b>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><PersonIcon color="#0a192f" />Individual</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><OrgIcon color="#0a192f" />Non-individual</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><i style={{ width: 22, borderTop: '2px solid #7c8aa0', display: 'inline-block' }} />IPRU records</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><i style={{ width: 22, borderTop: '2px dashed #7c8aa0', display: 'inline-block' }} />External source</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><i style={{ width: 22, borderTop: '3px solid #e77817', display: 'inline-block' }} />Route to selected</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          Ring colour = risk rating:
          {[['High', '#b3261e'], ['Medium', '#e77817'], ['Low', '#1e7a4c']].map(([l, c]) => (
            <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><i style={{ width: 10, height: 10, borderRadius: '50%', border: `2px solid ${c}`, display: 'inline-block' }} />{l}</span>
          ))}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><i style={{ width: 10, height: 10, borderRadius: '50%', border: '2px solid #3f4652', background: '#eef0f2', display: 'inline-block' }} />Dark grey · not an IPRU investor (no rating)</span>
        </span>
      </div>

      <div ref={vpRef} onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
        style={{ position: 'relative', overflow: 'hidden', flex: 1, height: full ? 'auto' : 594, minHeight: 420, cursor: dragging ? 'grabbing' : 'grab', userSelect: 'none',
          backgroundColor: '#f8fafc', backgroundImage: 'radial-gradient(#dfe3e8 1px,transparent 1px)', backgroundSize: `${20 * zoom}px ${20 * zoom}px`, backgroundPosition: `${p.x}px ${p.y}px` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: network.canvas.width, height: network.canvas.height, transformOrigin: '0 0', transform: `translate(${p.x}px,${p.y}px) scale(${zoom})` }}>
          {links.map((l) => {
            const A = G[l.from], B = G[l.to], h = hot.has([l.from, l.to].sort().join('|')), ext = l.source !== 'IPRU records', ok = passes(A) && passes(B);
            const dx = B.x - A.x, dy = B.y - A.y;
            return (
              <div key={l.from + '-' + l.to} className="edge"
                style={{ left: A.x, top: A.y, width: Math.round(Math.hypot(dx, dy)), transform: `rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(2)}deg)`,
                  borderTop: `${h ? 3 : 2}px ${ext ? 'dashed' : 'solid'} ${h ? '#e77817' : '#7c8aa0'}`, opacity: !ok ? 0.08 : h ? 1 : 0.7 }} />
            );
          })}
          {nodes.map((n) => {
            const sz = sizeOf(n), ok = passes(n), isSel = selectedId === n.id, rc = network.riskColors[n.risk as RiskKey];
            const hidden = n.kids.filter((k) => !visible(k)), expd = !!expanded[n.id] && n.level >= depth;
            const role = n.level === 0 || !n.parent ? 'Main Account' : linkOf(n.parent, n.id)?.role ?? '';
            return (
              <div key={n.id}>
                <button className="node" aria-label={`${n.name}, ${typeLabel(n)}, ${n.risk} risk${n.flags.length ? ', flags: ' + n.flags.join(', ') : ''}`}
                  onClick={guard(() => onSelect(n.id))} onMouseEnter={() => !drag.current && onHover(n.id)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(n.id)} onBlur={() => onHover(null)}
                  style={{ left: n.x - sz / 2, top: n.y - sz / 2, width: sz, height: sz, color: rc, background: n.level === 0 ? '#fff8f6' : n.risk === 'Not rated' ? '#eef0f2' : '#fff',
                    border: `${n.level === 0 ? 4 : 3}px solid ${rc}`, opacity: ok ? 1 : 0.18, zIndex: isSel ? 4 : 3, cursor: 'pointer',
                    boxShadow: isSel ? `0 0 0 6px ${rc}33,0 6px 16px rgba(10,25,47,.18)` : hoverId === n.id ? '0 6px 16px rgba(10,25,47,.18)' : '0 1px 3px rgba(10,25,47,.08)' }}>
                  {n.isOrg ? <OrgIcon size="52%" detailed /> : <PersonIcon size="52%" />}
                </button>
                <div className="nl" style={{ left: n.x - 70, top: n.y + sz / 2 + 4, opacity: ok ? 1 : 0.18, zIndex: 2 }}>
                  <div style={{ fontWeight: 800, color: '#0a192f' }}>{n.short}</div>
                  <div style={{ color: '#5c6e89', fontWeight: 600 }}>{role}</div>
                </div>
                {n.flags.length ? (
                  <div aria-hidden="true" style={{ position: 'absolute', left: n.x - 70, width: 140, top: n.y + sz / 2 + 40, display: 'flex', justifyContent: 'center', gap: 3, opacity: ok ? 1 : 0.18, zIndex: 2 }}>
                    {n.flags.map((f) => <span key={f} title={f} style={{ background: '#b3261e', color: '#fff', borderRadius: 4, padding: '2px 5px', fontSize: 11, fontWeight: 900, lineHeight: '13px' }}>{network.flagCodes[f as FlagKey] || f}</span>)}
                  </div>
                ) : null}
                {hidden.length || expd ? (
                  <button onClick={guard(() => onToggleExpand(n.id))} aria-label={hidden.length ? `Show ${hidden.length} more connections of ${n.name}` : `Collapse connections of ${n.name}`}
                    style={{ position: 'absolute', left: n.x + sz / 2 - 12, top: n.y - sz / 2 - 8, minWidth: 24, height: 22, padding: '0 6px', borderRadius: 999, border: '2px solid #fff', background: '#0a192f', color: '#fff', fontSize: 12, fontWeight: 800, zIndex: 5, opacity: ok ? 1 : 0.18 }}>
                    {hidden.length ? '+' + hidden.length : '−'}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        {card ? <HoverCard card={card} network={network} hopsOf={hopsOf} /> : null}

        <div style={{ position: 'absolute', right: 12, bottom: 12, display: 'grid', gridTemplateColumns: 'auto auto', gap: 12, alignItems: 'end', zIndex: 6 }}>
          <div />
          <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid #e5e8eb', borderRadius: 10, background: '#fff', overflow: 'hidden', boxShadow: '0 2px 8px rgba(10,25,47,.1)' }}>
            <button onClick={() => zoomTo(zoom + 0.2)} aria-label="Zoom in" title="Zoom in" style={{ width: 40, height: 40, border: 0, background: '#fff', fontSize: 20, fontWeight: 700, color: '#0a192f' }}>+</button>
            <button onClick={() => zoomTo(zoom - 0.2)} aria-label="Zoom out" title="Zoom out" style={{ width: 40, height: 40, border: 0, borderTop: '1px solid #e5e8eb', background: '#fff', fontSize: 20, fontWeight: 700, color: '#0a192f' }}>−</button>
          </div>
          <button onClick={() => onViewChange({ zoom: 1, pan: null })} aria-label={`Recentre on ${network.mainName}`} title="Back to main account"
            style={{ display: 'flex', alignItems: 'center', gap: 6, height: 40, padding: '0 14px', borderRadius: 10, border: '1px solid #f3b27a', background: '#fff', fontSize: 14, fontWeight: 800, color: '#dc6009', boxShadow: '0 2px 8px rgba(10,25,47,.1)' }}>
            <RecentreIcon />{network.mainName.split(' ')[0]}
          </button>
          <button onClick={onToggleFull} aria-label={full ? 'Exit full view' : 'Open full view'} title={full ? 'Exit full view' : 'Open full view'}
            style={{ width: 40, height: 40, borderRadius: 10, border: '1px solid #e5e8eb', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0a192f', boxShadow: '0 2px 8px rgba(10,25,47,.1)' }}>
            <ExpandIcon exit={full} />
          </button>
        </div>
        <div style={{ position: 'absolute', left: 12, bottom: 12, fontSize: 12, fontWeight: 600, color: '#5c6e89', background: 'rgba(255,255,255,.85)', borderRadius: 8, padding: '4px 8px' }}>
          Drag to move · {Math.round(zoom * 100)}%
        </div>
      </div>
    </>
  );
}

interface HoverCardData {
  n: GraphNode;
  left: number;
  top: number;
  W: number;
  isMain: boolean;
  routes: string[][];
}

function HoverCard({ card, network, hopsOf }: { card: HoverCardData; network: Network; hopsOf: (route: string[]) => HopData[] }) {
  const { n, left, top, W, isMain, routes } = card;
  const rc = network.riskColors[n.risk as RiskKey];
  return (
    <div role="tooltip" style={{ position: 'absolute', left: Math.round(left), top: Math.round(top), width: W, background: '#fff', borderRadius: 14, border: '1px solid #eef0f2', boxShadow: '0 12px 32px rgba(10,25,47,.2)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 20, pointerEvents: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: rc, border: `2px solid ${rc}` }}>
          {n.isOrg ? <OrgIcon size="55%" detailed /> : <PersonIcon size="55%" />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 800 }}>{n.name}</div>
          <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>{typeLabel(n)} · {degreeLabel(n)}</div>
        </div>
        <RiskChip risk={n.risk} style={{ padding: '2px 8px', fontSize: 12 }} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 800, color: '#dc6009', letterSpacing: '.05em', textTransform: 'uppercase' }}>
        {isMain ? 'Main account · investor under review' : `How connected to ${network.mainName}`}
      </div>
      {!isMain ? <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600, marginTop: -4 }}>Seen from {network.mainName}’s records (primary investor)</div> : null}
      {routes.slice(0, 2).map((r, i) => (
        <div key={i} style={{ border: '1px solid #eef0f2', borderRadius: 10, padding: '8px 10px', background: '#fff', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#5c6e89' }}>{(i === 0 ? 'Shortest route' : 'Also linked via') + ' · ' + (r.length - 1) + (r.length === 2 ? ' link' : ' links')}</div>
          <div style={{ fontSize: 13, fontWeight: 800, display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#dc6009', flex: 'none' }} />{network.mainName}</div>
          {hopsOf(r).map((h, k) => <Hop key={k} h={h} />)}
        </div>
      ))}
      {routes.length > 2 ? <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>+{routes.length - 2} more route{routes.length > 3 ? 's' : ''} in the full view</div> : null}
      {n.flags.length ? <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{n.flags.map((f) => <span key={f} className="chip High" style={{ padding: '2px 8px', fontSize: 12 }}>⚑ {f}</span>)}</div> : null}
      <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600, borderTop: '1px solid #eef0f2', paddingTop: 8 }}>
        {(isMain ? 'This Investor 360 is for this account' : 'Click to load profile') + ' · ' + (n.isInvestor ? 'IPRU investor' : 'Not an IPRU investor')}
      </div>
    </div>
  );
}

/** One hop of a route: "→ Person · role", matched-on tags, source, optional news article. */
export function Hop({ h, accent = '#e5e8eb', showMatchedOnLabel = false, articleLink = false }: { h: HopData; accent?: string; showMatchedOnLabel?: boolean; articleLink?: boolean }) {
  return (
    <div style={{ marginLeft: 4, borderLeft: `2px solid ${accent}`, padding: '0 0 4px 12px' }}>
      <div style={{ fontSize: 13, fontWeight: 800 }}>→ {h.to} <span style={{ color: '#5c6e89', fontWeight: 600 }}>· {h.role}</span></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3, alignItems: 'center' }}>
        {showMatchedOnLabel && h.matchedOn.length ? <span style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>matched on</span> : null}
        {h.matchedOn.map((m) => <span key={m} className="pm">{m}</span>)}
      </div>
      {h.source ? <div style={{ fontSize: 12, fontWeight: 700, color: h.source === 'IPRU records' ? '#1e7a4c' : '#5c6e89' }}>Source: {h.source}</div> : null}
      {h.article ? (
        <div style={{ marginTop: 4, background: articleLink ? '#fff' : '#f8fafc', border: '1px solid #eef0f2', borderRadius: 8, padding: '6px 8px', fontSize: 12, fontWeight: 600 }}>
          <div style={{ fontWeight: 800, color: '#0a192f' }}>“{h.article.title}”</div>
          <div style={{ color: '#5c6e89' }}>{h.article.publisher} · {h.article.date}</div>
          {articleLink ? <a href={h.article.url} target="_blank" rel="noopener noreferrer">Open source ↗</a> : null}
        </div>
      ) : null}
    </div>
  );
}
