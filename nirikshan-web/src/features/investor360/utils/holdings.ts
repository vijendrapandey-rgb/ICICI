// Builds the Transaction History, Scheme View and Folio View from the ledger.
import { formatDate, inr, returnPct } from '@/shared/utils/format';
import type { CurrentValue, Folio, Transaction } from '../types';

export interface LedgerRow extends Transaction {
  dateLabel: string;
  navLabel: string;
  units: string;
  amountLabel: string;
}

export interface FolioLine {
  id: string;
  scheme: string;
  plan: string;
  alsoIn: string | null;
  started: string;
  txCount: string;
  invested: string;
  current: string;
  returns: string;
  transactions: LedgerRow[];
}

export interface FolioHolding {
  folio: string;
  amc: string;
  created: string;
  lineCount: string;
  invested: string;
  current: string;
  returns: string;
  lines: FolioLine[];
}

export interface SchemeHolding {
  scheme: string;
  amc: string;
  subtitle: string;
  invested: string;
  current: string;
  returns: string;
  transactions: LedgerRow[];
}

/** Ledger rows formatted for display, newest first, filtered by the selected sub-operations ([] = all). */
export function buildLedger(transactions: Transaction[], selectedSubOps: string[]): LedgerRow[] {
  const all = selectedSubOps.length === 0;
  return transactions
    .filter((t) => all || selectedSubOps.includes(t.subOperation))
    .map((t) => ({
      ...t,
      dateLabel: formatDate(t.date),
      navLabel: '₹' + t.nav.toFixed(2),
      units: (Math.abs(t.amount) / t.nav).toLocaleString('en-IN', { minimumFractionDigits: 3, maximumFractionDigits: 3 }),
      amountLabel: inr(t.amount),
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

const lineKey = (t: Transaction) => t.folio + '|' + t.scheme + '|' + t.plan;

/** Groups ledger rows into folio → scheme line, and scheme → folios. */
export function buildHoldings({ ledger, folios, currentValues }: {
  ledger: LedgerRow[];
  folios: Folio[];
  currentValues: CurrentValue[];
}): { folios: FolioHolding[]; schemes: SchemeHolding[] } {
  const cur: Record<string, number> = {};
  currentValues.forEach((c) => (cur[c.folio + '|' + c.scheme + '|' + c.plan] = c.current));
  const folioInfo: Record<string, Folio> = {};
  folios.forEach((f) => (folioInfo[f.folio] = f));

  const lines: Record<string, LedgerRow[]> = {};
  ledger.slice().reverse().forEach((t) => (lines[lineKey(t)] = lines[lineKey(t)] || []).push(t));
  const keys = Object.keys(lines);
  const schemeFolios: Record<string, Set<string>> = {};
  keys.forEach((k) => {
    const [f, sc] = k.split('|');
    (schemeFolios[sc] = schemeFolios[sc] || new Set()).add(f);
  });
  const sum = (tx: LedgerRow[], sign: 1 | -1) =>
    tx.filter((t) => (sign > 0 ? t.amount > 0 : t.amount < 0)).reduce((a, t) => a + t.amount, 0) * sign;

  const folioList = folios
    .map((f) => f.folio)
    .filter((f) => keys.some((k) => k.startsWith(f + '|')))
    .map((fno): FolioHolding => {
      let fInv = 0, fCur = 0, fRed = 0;
      const ls = keys
        .filter((k) => k.startsWith(fno + '|'))
        .map((k, li): FolioLine => {
          const tx = lines[k];
          const [, scheme, plan] = k.split('|');
          const inv = sum(tx, 1), red = sum(tx, -1), c = cur[k] || inv;
          fInv += inv; fCur += c; fRed += red;
          const others = [...schemeFolios[scheme]].filter((x) => x !== fno);
          return {
            id: fno + '#' + li, scheme, plan,
            alsoIn: others.length ? 'Also held in folio ' + others.join(', ') : null,
            started: tx[0].dateLabel,
            txCount: tx.length + ' transaction' + (tx.length > 1 ? 's' : ''),
            invested: inr(inv), current: inr(c), returns: returnPct(c, inv, red),
            transactions: tx.slice().reverse(),
          };
        });
      return {
        folio: fno, amc: folioInfo[fno].amc, created: folioInfo[fno].created,
        lineCount: ls.length + ' scheme line' + (ls.length > 1 ? 's' : ''),
        invested: inr(fInv), current: inr(fCur), returns: returnPct(fCur, fInv, fRed), lines: ls,
      };
    });

  const bySchemeKeys: Record<string, string[]> = {};
  keys.forEach((k) => (bySchemeKeys[k.split('|')[1]] = bySchemeKeys[k.split('|')[1]] || []).push(k));
  const schemeList = Object.keys(bySchemeKeys).map((scheme): SchemeHolding => {
    const ks = bySchemeKeys[scheme];
    const tx = ks.flatMap((k) => lines[k]).sort((a, b) => (a.date < b.date ? 1 : -1));
    const inv = sum(tx, 1), red = sum(tx, -1), c = ks.reduce((a, k) => a + (cur[k] || 0), 0);
    const fl = [...new Set(ks.map((k) => k.split('|')[0]))];
    const plans = [...new Set(ks.map((k) => k.split('|')[2]))];
    return {
      scheme,
      amc: folioInfo[fl[0]].amc,
      subtitle: folioInfo[fl[0]].amc + '  ·  ' + plans.join(' + ') + '  ·  ' + (fl.length > 1 ? fl.length + ' folios: ' : 'Folio ') + fl.join(', '),
      invested: inr(inv), current: inr(c), returns: returnPct(c, inv, red), transactions: tx,
    };
  });

  return { folios: folioList, schemes: schemeList };
}
