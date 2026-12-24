// Name Screening reference data: labels, colours and rule tables.
import type { MatchState, Resolution, ReviewStatus, ScreeningForm, Suggestion, WcType } from '../types';

export const WC_TYPES: Record<WcType, string> = {
  S: 'Sanctions', PEP: 'Politically Exposed Person', LE: 'Law Enforcement', SIC: 'Special Interest Category', OB: 'Other Bodies', RE: 'Regulatory Enforcement',
};

export const MATCH_ICON: Record<MatchState, string> = { x: '=', y: '✓', p: '≈', n: '✗', u: '–' };
export const MATCH_TEXT: Record<MatchState, string> = { x: 'Exact Identifier Match', y: 'Matches', p: 'Partial / Fuzzy Match', n: 'Does Not Match', u: 'Not Available' };

/** label, text colour, background */
export const RESOLUTION: Record<Resolution, [string, string, string]> = {
  un: ['Unresolved', '#5c6e89', '#f5f5f5'], pos: ['Positive', '#b3261e', '#fff2f2'], poss: ['Possible', '#9a4a06', '#fff4e5'], fal: ['False', '#1e7a4c', '#edf4f1'],
};
export const SUGGESTION: Record<Suggestion, [string, string]> = { hi: ['#b3261e', '#fff2f2'], rv: ['#9a4a06', '#fff4e5'], fp: ['#1e7a4c', '#edf4f1'] };
export const SUGGESTION_LABEL: Record<Suggestion, string> = { hi: 'Potential Match', rv: 'Review', fp: 'Likely False Positive' };
export const REVIEW_STATUS: Record<ReviewStatus, [string, string, string]> = {
  sub: ['Awaiting Review', '#9a4a06', '#fff4e5'], appr: ['Approved', '#1e7a4c', '#edf4f1'], ret: ['Returned', '#b3261e', '#fff2f2'],
};

/** Reasons offered when marking a hit; the first fitting one is suggested. */
export const REASONS: Record<Exclude<Resolution, 'un'>, string[]> = {
  pos: ['Identifiers match (PAN / DOB / citizenship)', 'Confirmed Through KYC Documents', 'Confirmed Through Adverse Media'],
  poss: ['Partial identifiers match, needs more data', 'Alias match, identity not confirmed', 'Record Lacks DOB / Identifiers'],
  fal: ['DOB Does Not Match', 'Citizenship / country does not match', 'Gender Does Not Match', 'Name-only match, no other identifier'],
};

export type OutcomeKey = 'clear' | 'report' | 'watch' | 'black' | 'psc';
export const OUTCOMES: [OutcomeKey, string, string][] = [
  ['clear', 'Close · No True Match', 'All hits are false matches'],
  ['report', 'Report to FIU-IND (STR)', 'Positive Sanctions / PEP Risk'],
  ['watch', 'Add to Internal Watchlist', 'Monitor Future Transactions'],
  ['black', 'Blacklist Investor', 'Block New Investments'],
  ['psc', 'Create Profile Screening Case', 'Deeper Review by Profile Team'],
];

export const PLACES_OF_BIRTH = ['Ludhiana', 'Delhi', 'Mumbai', 'London', 'Amritsar', 'Pune', 'Jaipur', 'Toronto', 'Chandigarh', 'Lucknow', 'Kanpur', 'Dubai', 'Indore', 'Agra', 'Patna'];
export const LAST_REVIEWED = ['18-Nov-2026', '02-Oct-2026', '27-Aug-2026', '11-Dec-2026', '05-Jul-2026', '30-Sep-2026'];
export const PEOPLE = ['P**** S*****', 'A*****', 'B******', 'J*****', 'K*******'];
export const REVIEWER = 'N*** J****';
export const CHECKER = 'A*** K**** (Checker)';

/** Prototype screening IDs. */
export const SINGLE_ID = 'NS-2026-00412';
export const JOB_ID = 'JOB-2026-118';
export const JOB_FILE = 'Investor_Screening_Oct.xlsx';

export const FORM_SAMPLE: ScreeningForm = {
  ent: 'ind', name: 'R***** K. M*******', alts: ['R***** K**** M*******'], pan: 'ABCP*****K', g: 'm', d: '**', m: '**', y: '****',
  pob: 'Ludhiana', ctry: 'India', cit: 'India', uid: '', idt: '', iss: '', idn: '',
};
export const FORM_EMPTY: ScreeningForm = {
  ent: 'ind', name: '', alts: [], pan: '', g: 'u', d: '', m: '', y: '', pob: '', ctry: '', cit: '', uid: '', idt: '', iss: '', idn: '',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_SHORT = MONTHS;
const p2 = (n: number) => String(n).padStart(2, '0');
/** "24-Dec-2026 14:05" */
export const nowAt = () => { const n = new Date(); return p2(n.getDate()) + '-' + MONTHS[n.getMonth()] + '-' + n.getFullYear() + ' ' + p2(n.getHours()) + ':' + p2(n.getMinutes()); };
/** Prototype "today" is 16 Dec 2026. */
export const daysAgoLabel = (n: number) => {
  const d = new Date(2026, 11, 16 - n);
  return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
};
const MON_NUM: Record<string, string> = Object.fromEntries(MONTHS.map((m, i) => [m, p2(i + 1)]));
/** "16-Dec-2026 11:30" → "2026-12-16" for date-range filters. */
export const isoOf = (at: string) => { const [d, m, y] = at.split(' ')[0].split('-'); return y + '-' + MON_NUM[m] + '-' + d; };
