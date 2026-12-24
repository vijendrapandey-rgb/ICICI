// World-Check style filters (TM alert pattern): quick filter dropdowns plus a "More filters" dialog.
import { PLACES_OF_BIRTH, WC_TYPES } from '../data/constants';
import type { FilterKey, FilterRecord, FilterState, MatchParam, WcType } from '../types';

export const FILTER_GROUPS: [FilterKey, string][] = [
  ['res', 'Resolution Status'], ['band', 'Match Strength'], ['type', 'Type'], ['cit', 'Citizenship'], ['ent', 'Entity Type'], ['nt', 'Matched Name Type'],
  ['gender', 'Gender'], ['yob', 'Date(s) of Birth'], ['idf', 'Identification'], ['pob', 'Place of Birth'], ['ctry', 'Country Location'], ['cat', 'Category'],
];
export const FILTER_LABEL = Object.fromEntries(FILTER_GROUPS) as Record<FilterKey, string>;

const bandLabel = (p: number) => (p >= 100 ? 'Exact (100%)' : p >= 85 ? '85–99%' : p >= 70 ? '70–84%' : p >= 50 ? '50–69%' : 'Below 50%');
const CATEGORY: Record<string, string> = {
  'PEP N': 'PEP – National', 'PEP R': 'PEP – Regional', LE: 'Crime – Financial', SIC: 'Special Interest', OB: 'Other Bodies', RE: 'Regulatory', Sanctions: 'Sanctions', 'Adverse Media': 'Adverse Media',
};

export interface FilterSource { res: string; str: number; types: WcType[]; cit: string; rule: string; dob: string; exact: boolean; k: number; cat: string; mo?: MatchParam[] }

/** Flatten a hit into the fields the filters work on. */
export function toFilterRecord(o: FilterSource): FilterRecord {
  const na = o.cit === '—' ? 'Not Available' : o.cit;
  return {
    res: o.res, band: bandLabel(o.str), type: o.types.map((k) => WC_TYPES[k]), cit: na, ent: 'Individual',
    nt: /^Alias/.test(o.rule) ? 'Alias' : /Fuzzy|Common/.test(o.rule) ? 'Low-Quality Alias' : 'Primary Name',
    gender: 'Male', yob: (String(o.dob).match(/\d{4}/) || ['Not Available'])[0], idf: o.exact ? 'PAN / ID Available' : 'No Identifier',
    pob: PLACES_OF_BIRTH[o.k % PLACES_OF_BIRTH.length], ctry: na, cat: CATEGORY[o.cat] || o.cat,
  };
}

export const passes = (f: FilterState, r: FilterRecord) =>
  (Object.keys(f) as FilterKey[]).every((k) => {
    const a = f[k];
    if (!a || !a.length) return true;
    const v = r[k];
    return Array.isArray(v) ? v.some((x) => a.indexOf(x) >= 0) : a.indexOf(v) >= 0;
  });

/** Options of a field with counts, in first-seen order. */
export function optionsOf(recs: FilterRecord[], k: FilterKey): { v: string; n: number }[] {
  const m: Record<string, number> = {}, ord: string[] = [];
  recs.forEach((r) => {
    const v = r[k];
    (Array.isArray(v) ? v : [v]).forEach((x) => { if (x == null || x === '') return; if (!m[x]) { m[x] = 0; ord.push(x); } m[x]++; });
  });
  return ord.map((v) => ({ v, n: m[v] }));
}

export function toggleValue(f: FilterState, k: FilterKey, v: string): FilterState {
  const a = (f[k] || []).slice();
  const i = a.indexOf(v);
  if (i >= 0) a.splice(i, 1); else a.push(v);
  const n = { ...f };
  if (a.length) n[k] = a; else delete n[k];
  return n;
}

export const filterChips = (f: FilterState) =>
  (Object.keys(f) as FilterKey[]).flatMap((k) => (f[k] || []).map((v) => ({ k, v, l: FILTER_LABEL[k] + ': ' + v })));
