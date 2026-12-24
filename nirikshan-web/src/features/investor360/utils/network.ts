// Relationship-network helpers: graph lookups, visibility, filtering and routes back to the main account.
import type { Network, NetworkNode } from '../types';

export type NetworkLink = Network['links'][number];
export type GraphNode = NetworkNode & { kids: string[] };
export type Graph = Record<string, GraphNode>;

export interface Hop {
  to: string;
  role: string;
  matchedOn: string[];
  source: string;
  article: NetworkLink['article'];
}

export interface NetworkFilters {
  relSel: Record<string, boolean>;
  riskSel: Record<string, boolean>;
  flagSel: Record<string, boolean>;
}

export function buildGraph(network: Network) {
  const G: Graph = {};
  network.nodes.forEach((n) => (G[n.id] = { ...n, kids: [] }));
  network.nodes.forEach((n) => { if (n.parent) G[n.parent].kids.push(n.id); });
  const adj: Record<string, string[]> = {};
  network.links.forEach((l) => {
    (adj[l.from] = adj[l.from] || []).push(l.to);
    (adj[l.to] = adj[l.to] || []).push(l.from);
  });
  const linkOf = (a: string, b: string): NetworkLink | undefined =>
    network.links.find((l) => (l.from === a && l.to === b) || (l.from === b && l.to === a));

  /** All routes from the main account to `target` (max 5 hops), shortest first. */
  const routesTo = (target: string): string[][] => {
    const out: string[][] = [];
    const walk = (n: string, p: string[]) => {
      if (p.length > 5) return;
      if (n === target) { out.push(p.slice()); return; }
      (adj[n] || []).forEach((next) => {
        if (!p.includes(next)) { p.push(next); walk(next, p); p.pop(); }
      });
    };
    walk(network.mainId, [network.mainId]);
    return out.sort((a, b) => a.length - b.length);
  };

  /** Hops along one route; long routes collapse the middle like the prototype. */
  const hopsOf = (route: string[]): Hop[] => {
    let h: Hop[] = [];
    for (let i = 0; i < route.length - 1; i++) {
      const l = linkOf(route[i], route[i + 1]);
      if (!l) continue;
      h.push({ to: G[route[i + 1]].name, role: l.role, matchedOn: l.matchedOn, source: l.source, article: l.article });
    }
    if (h.length > 4) h = [h[0], { to: '…', role: h.length - 3 + ' intermediate links', matchedOn: [], source: '', article: null }, ...h.slice(-2)];
    return h;
  };

  return { G, linkOf, routesTo, hopsOf };
}

export const degreeLabel = (n: Pick<NetworkNode, 'level'>) => (n.level === 0 ? 'Main Account' : ['', '1st', '2nd', '3rd'][n.level] + ' Degree');
export const typeLabel = (n: Pick<NetworkNode, 'isOrg'>) => (n.isOrg ? 'Non-individual' : 'Individual');

/** A node is shown when its level is within the depth, or its parent was expanded, and its parent is shown. */
export const isVisible = (G: Graph, id: string, depth: number, expanded: Record<string, boolean>): boolean => {
  const n = G[id];
  if (n.level === 0 || !n.parent) return true;
  return (n.level <= depth || !!expanded[n.parent]) && isVisible(G, n.parent, depth, expanded);
};

/** Relationship / risk / screening filters. */
export const passesFilters = (n: NetworkNode, { relSel, riskSel, flagSel }: NetworkFilters): boolean => {
  if (n.level === 0) return true;
  const fs = Object.keys(flagSel).filter((k) => flagSel[k]);
  const rs = Object.keys(relSel).filter((k) => relSel[k]);
  return (!rs.length || (!!n.group && rs.includes(n.group))) && riskSel[n.risk] && (!fs.length || n.flags.some((f) => fs.includes(f)));
};
