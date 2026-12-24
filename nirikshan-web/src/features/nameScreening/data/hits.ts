// Hit generation for a screening. The client's matching table (15 Dec): match % comes from the combination of
// parameters that matched; the suggestion chip comes from the category.
import { JOB_ROWS } from './bulkJob';
import type { Hit, MatchParam, ScreeningForm, Suggestion, WcType } from '../types';

// pct, suggestion, suggestion label, rule, name, alias, types, dob, nationality, matched-on, conn ind, conn ent, sub-category, history note
type Template = [number, Suggestion, string, string, string, string, WcType[], string, string, MatchParam[], number, number, string, string];

export function hitTemplates(fn: string, ln: string, fromJob: boolean): Template[] {
  const U = (x: string) => x.toUpperCase();
  return [
    [100, 'hi', 'Exact Identifier', 'PAN / ID Exact Match', fromJob ? fn + ' ' + U(ln) : fn + ' K**** ' + U(ln), '', ['S', 'LE', 'PEP'], '**-***-****', 'India', [['PAN', 'x'], ['Name', 'y'], ['DOB', 'y']], 5, 2, 'PEP N', ''],
    [95, 'hi', 'Mandatory Review / Escalation', 'Sanctions + strong identity match', fn + ' K. ' + U(ln), '', ['S', 'SIC'], '**-***-****', 'India', [['Name', 'y'], ['DOB', 'y'], ['Nationality', 'y']], 3, 1, 'Sanctions', ''],
    [95, 'hi', 'High-Priority Potential Match', 'Exact name + DOB exact', fn + ' ' + U(ln), '', ['PEP'], '**-***-****', 'India', [['Name', 'y'], ['DOB', 'y']], 2, 0, 'PEP N', ''],
    [90, 'hi', 'Potential Match', 'Alias + DOB exact', fn + 'war ' + U(ln), fn + ' ' + ln, ['LE', 'SIC'], '**-***-****', 'United Kingdom', [['Alias', 'y'], ['DOB', 'y']], 1, 3, 'LE', ''],
    [85, 'hi', 'Higher Confidence', 'Name + nationality + geography match', fn + ' ' + U(ln), '', ['OB', 'SIC'], '—', 'India', [['Name', 'y'], ['Nationality', 'y'], ['Geography', 'y']], 4, 1, 'SIC', ''],
    [85, 'hi', 'Priority', 'Previously Confirmed True Match', fn + ' K ' + U(ln), '', ['LE'], '****', 'India', [['Name', 'y'], ['History', 'y']], 0, 0, 'LE', 'Confirmed true match by A*** K**** · NS-2025-00877 · 04-Feb-2025'],
    [80, 'hi', 'Potential Match', 'Fuzzy name + DOB exact', fn.slice(0, -1) + 'a K. ' + U(ln), '', ['PEP'], '**-***-****', 'India', [['Name', 'p'], ['DOB', 'y']], 2, 0, 'PEP R', ''],
    [80, 'rv', 'Review · As per PEP Policy', 'PEP + identity mismatch', fn + ' ' + U(ln), '', ['PEP'], '**-***-****', 'India', [['Name', 'y'], ['DOB', 'n']], 1, 0, 'PEP N', ''],
    [75, 'fp', 'Likely FP', 'Fuzzy name + DOB mismatch', fn + ' ' + U(ln.slice(0, -1)) + 'E', '', ['LE'], '**-***-****', 'India', [['Name', 'p'], ['DOB', 'n']], 0, 0, 'LE', ''],
    [75, 'fp', 'Suppress · Subject to Policy', 'Previously Confirmed FP', fn + ' ' + U(ln), '', ['SIC'], '****', 'Canada', [['Name', 'y'], ['History', 'n']], 0, 1, 'SIC', 'Marked False by P**** S***** · NS-2025-01187 · 12-Mar-2025'],
    [70, 'rv', 'Review', 'Exact name + DOB unavailable', fn + ' ' + U(ln), '', ['OB'], '—', 'India', [['Name', 'y'], ['DOB', 'u']], 0, 0, 'OB', ''],
    [65, 'rv', 'Review', 'Adverse media + weak identity match', fn.slice(0, 3) + ' ' + U(ln), '', ['LE'], '—', 'India', [['Name', 'p'], ['DOB', 'u']], 0, 0, 'Adverse Media', ''],
    [60, 'hi', 'Review', 'Adverse media + strong identity match', fn + ' ' + U(ln), '', ['LE', 'OB'], '**-***-****', 'India', [['Name', 'y'], ['DOB', 'y'], ['Nationality', 'y']], 1, 0, 'Adverse Media', ''],
    [60, 'fp', 'Likely FP', 'Common name + no secondary match', fn + ' ' + U(ln), '', ['OB'], '—', '—', [['Name', 'y'], ['Other identifiers', 'u']], 0, 0, 'OB', ''],
    [50, 'fp', 'Likely FP', 'Exact name + DOB mismatch + nationality mismatch', fn + ' ' + U(ln), '', ['RE'], '****', 'UAE', [['Name', 'y'], ['DOB', 'n'], ['Nationality', 'n']], 0, 1, 'RE', ''],
  ];
}

const MIDDLE = ['', 'R. ', 'S. ', 'M. ', 'K. ', 'P. ', 'A. ', 'V. ', 'D. ', 'N. ', 'B. ', 'G. ', 'T. ', 'J. ', 'L. '];
/** Name variants for several records that share a name. */
export const nameVariant = (name: string, k: number) => {
  const p = name.replace(/\./g, '').trim().split(/\s+/);
  return p[0] + ' ' + MIDDLE[k % MIDDLE.length] + p[p.length - 1];
};

export interface ScreeningSubject {
  /** Bulk-job row index, or null for a single search. */
  rec: number | null;
  name: string;
  pan: string;
  /** PAN given: an exact identifier hit is possible. */
  exact: boolean;
}

export function subjectOf(rec: number | null, form: ScreeningForm): ScreeningSubject {
  if (rec != null) { const r = JOB_ROWS[rec]; return { rec, name: r[0], pan: r[1], exact: r[2] === 'ex' }; }
  return { rec: null, name: form.name || 'R***** K. M*******', pan: form.pan, exact: !!form.pan };
}

/** All hits of a screening. A bulk row with an exact PAN match has one hit only; probable rows start at their top rule. */
export function buildHits(subj: ScreeningSubject): Hit[] {
  const fromJob = subj.rec != null;
  const parts = subj.name.replace(/\./g, '').trim().split(/\s+/);
  const fn = parts[0] || 'R*****', ln = parts.length > 1 ? parts[parts.length - 1] : 'M*******';
  const HT = hitTemplates(fn, ln, fromJob);
  const start = fromJob && !subj.exact ? Math.max(1, HT.findIndex((h, i) => i > 0 && h[0] <= JOB_ROWS[subj.rec as number][5])) : 0;
  const hits: Hit[] = HT.map((h, i) => ({ h, i }))
    .filter((x) => (subj.exact ? true : x.i > 0))
    .filter((x) => x.i >= start)
    .map(({ h }, i) => ({
      i, uid: String(667 + i), str: h[0], cat: h[1], catL: h[2], rule: h[3], name: h[4], alias: h[5], types: h[6], dob: h[7], cit: h[8], mo: h[9],
      ci: h[10], cc: h[11], sub: h[12], note: h[13], exact: h[3].indexOf('PAN') === 0, mand: h[2].indexOf('Mandatory') === 0,
    }));
  if (fromJob && subj.exact) hits.splice(1);
  if (fromJob) hits.forEach((h, k) => { h.name = nameVariant(subj.name, k); });
  return hits;
}

/** Match band used by the Match % refine filter. */
export const bandOf = (h: Hit) => (h.exact ? 'ex' : h.str >= 85 ? 'st' : h.str >= 70 ? 'md' : h.str >= 50 ? 'lo' : 'wk');
