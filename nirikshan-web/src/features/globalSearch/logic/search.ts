// Matching, ranking and "no results" reasons.
// The prototype searches a local list. In production, send the chips to the search API and keep these rules server-side.
import { INVESTORS } from '../data/investors';
import { CURRENT_YEAR, GENDER, TYPE_LABEL, alternatives, citiesFor, formatValue } from './classify';
import type { Chip, DetailType, Reason, SearchInvestor } from '../types';

const norm = (v: string) => v.replace(/[-\s]/g, '').toUpperCase();

/** Does one chip match one investor? */
export function matches(d: SearchInvestor, c: Chip): boolean {
  const v = c.t.trim(), lv = v.toLowerCase(), dg = v.replace(/\s/g, '');
  switch (c.type) {
    case 'name': {
      const ws = d.name.toLowerCase().split(' ');
      return lv.replace(/[.]/g, '').split(/\s+/).every((w) => ws.some((x) => x.indexOf(w) === 0));
    }
    case 'city': return citiesFor(lv.replace(/[.'-]/g, '')).indexOf(d.city) >= 0;
    case 'pin': return d.pin.indexOf(dg) === 0;
    case 'pan': return d.pan.indexOf(v.toUpperCase()) === 0;
    case 'folio': return d.folios.some((f) => f.indexOf(dg) === 0);
    case 'mobile': return d.mobile.indexOf(dg) === 0;
    case 'email': return d.email.toLowerCase() === lv;
    case 'gender': return d.gender === GENDER[lv];
    case 'case': return d.transactionCases.some((x) => norm(x).indexOf(norm(v)) === 0);
    case 'year': return d.dob.slice(-4) === dg;
    case 'age': {
      if (d.type !== 'Individual') return false;
      const [a, b] = v.split('-').map((x) => +x.trim());
      const age = CURRENT_YEAR - +d.dob.slice(-4);
      return age >= a && age <= b;
    }
    default: return false;
  }
}

const RISK_ORDER: Record<string, number> = { High: 0, Medium: 1, Low: 2 };

/**
 * Investors matching every chip, best first: more whole name words matched, then more open cases, then higher risk.
 */
export function runSearch(chips: Chip[], index: SearchInvestor[] = INVESTORS): SearchInvestor[] {
  const nameWords = chips.filter((c) => c.type === 'name').map((c) => c.t.toLowerCase()).join(' ').split(/\s+/).filter(Boolean);
  const fullWords = (d: SearchInvestor) => { const ws = d.name.toLowerCase().split(' '); return nameWords.filter((w) => ws.indexOf(w) >= 0).length; };
  return index
    .filter((d) => chips.every((c) => matches(d, c)))
    .sort((a, b) => fullWords(b) - fullWords(a) || b.transactionCases.length - a.transactionCases.length || RISK_ORDER[a.risk] - RISK_ORDER[b.risk]);
}

/** Details too weak to search on their own: they would list thousands of investors. */
export const WEAK_TYPES: DetailType[] = ['city', 'pin', 'gender', 'age', 'year'];
export const needsAnchor = (chips: Chip[]) => chips.length > 0 && chips.every((c) => WEAK_TYPES.indexOf(c.type) >= 0);

/** Signature of a chip set; a search is "stale" once the chips no longer match the last search. */
export const signature = (chips: Chip[]) => chips.map((c) => c.type + ':' + c.t.trim().toLowerCase()).join('|');

/** When nothing matches: what each single change (drop a chip, or switch its type) would find. */
export function noResultReasons(chips: Chip[], index: SearchInvestor[] = INVESTORS): Reason[] {
  const out: Reason[] = [];
  if (chips.length > 1) {
    chips.forEach((c, i) => {
      const rest = chips.filter((_, j) => j !== i);
      const n = needsAnchor(rest) ? 0 : runSearch(rest, index).length;
      if (n) out.push({ text: 'Without ' + TYPE_LABEL[c.type] + ' “' + formatValue(c.type, c.t) + '”: ' + n + ' match' + (n > 1 ? 'es' : ''), action: 'Remove It', chips: rest });
    });
  }
  chips.forEach((c, i) => {
    alternatives(c.t).filter((x) => x !== c.type).forEach((x) => {
      const alt = chips.map((y, j) => (j === i ? { t: y.t, type: x } : y));
      if (needsAnchor(alt)) return;
      const n = runSearch(alt, index).length;
      if (n) out.push({ text: '“' + c.t + '” as ' + TYPE_LABEL[x] + ' instead of ' + TYPE_LABEL[c.type] + ': ' + n + ' match' + (n > 1 ? 'es' : ''), action: 'Search as ' + TYPE_LABEL[x], chips: alt });
    });
  });
  return out;
}
