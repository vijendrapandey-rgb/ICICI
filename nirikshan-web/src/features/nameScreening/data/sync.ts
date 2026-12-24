// World-Check data sync (Call 6 / 7 / 24 Dec): delta files at 11:30 and 23:30, reverse-screened against IPru investors.
import { nameVariant } from './hits';
import { MONTH_SHORT, PLACES_OF_BIRTH } from './constants';
import type { MatchParam, SyncRecord, SyncRun, SyncTab, WcType } from '../types';

/** The 5 latest runs (landing preview). */
export const RECENT_RUNS: SyncRun[] = [
  ['16-Dec-2026 11:30', 'WC_Delta_20261216_1130.csv', 'ok', 212, 38, 9, 3],
  ['15-Dec-2026 23:30', 'WC_Delta_20261215_2330.csv', 'ok', 147, 22, 4, 1],
  ['15-Dec-2026 11:30', '—', 'fail', 0, 0, 0, 0],
  ['14-Dec-2026 23:30', 'WC_Delta_20261214_2330.csv', 'ok', 96, 41, 12, 0],
  ['14-Dec-2026 11:30', 'WC_Delta_20261214_1130.csv', 'ok', 188, 17, 6, 2],
];

const noise = (k: number) => { const x = Math.sin(k * 91.17 + 3.3) * 43758.5453; return x - Math.floor(x); };
const p2 = (n: number) => String(n).padStart(2, '0');
const runAt = (k: number) => {
  const d = new Date(2026, 11, 16 - Math.floor((k + 1) / 2)), pm = k % 2 === 1;
  return {
    at: p2(d.getDate()) + '-' + MONTH_SHORT[d.getMonth()] + '-' + d.getFullYear() + ' ' + (pm ? '23:30' : '11:30'),
    f: 'WC_Delta_' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '_' + (pm ? '****' : '****') + '.csv',
  };
};

/** Full history: 60 runs, newest first (about 6% not received). */
export const ALL_RUNS: SyncRun[] = RECENT_RUNS.concat(
  Array.from({ length: 55 }, (_, j): SyncRun => {
    const k = j + 5, ra = runAt(k), fail = noise(k) < 0.06;
    return fail ? [ra.at, '—', 'fail', 0, 0, 0, 0]
      : [ra.at, ra.f, 'ok', 60 + Math.floor(noise(k + 1) * 190), 5 + Math.floor(noise(k + 2) * 45), Math.floor(noise(k + 3) * 16), noise(k + 4) < 0.55 ? Math.floor(noise(k + 5) * 4) : 0];
  }),
);

export const countOf = (r: SyncRun, t: SyncTab) => (t === 'add' ? r[3] : t === 'mod' ? r[4] : r[5]);

// IPru investors that match a World-Check record by PAN
const IPRU_MATCHES: [string, string, string, string, WcType[]][] = [
  ['R***** K. M*******', 'ABCP*****R', '**-***-****', 'Mumbai', ['S', 'LE', 'PEP']],
  ['R***** K**** S*****', 'DQRP*****M', '**-***-****', 'Delhi', ['PEP']],
  ['M**** I***', 'GHIP*****N', '**-***-****', 'Chennai', ['LE']],
];
interface Seed { t: 'ex' | 'nip' | 'pr' | 'no'; n: string; pan?: string; dob: string; pob: string; ty: WcType[]; pct?: number; rule: string; why: MatchParam[]; note?: string; kids?: number }
const OTHERS: Seed[] = [
  { t: 'nip', n: 'I**** Q******', pan: 'AQKP*****L', dob: '**-***-****', pob: 'Karachi', ty: ['S', 'SIC'], rule: 'PAN / ID Exact Match', why: [['PAN', 'x'], ['Name', 'y'], ['DOB', 'y']], note: 'PAN is in World-Check but not in the IPru investor database' },
  { t: 'pr', n: 'S**** K******', dob: '****', pob: 'Mumbai', ty: ['PEP'], pct: 85, rule: 'Name + nationality + geography match', why: [['Name', 'y'], ['Nationality', 'y'], ['Geography', 'y'], ['DOB', 'n']], kids: 3 },
  { t: 'no', n: 'V***** A*******', dob: '**-***-****', pob: 'Moscow', ty: ['S'], rule: 'Name not found in IPru investor records', why: [['Name', 'n'], ['DOB', 'u']] },
  { t: 'pr', n: 'A**** A*-F****', dob: '—', pob: 'Dubai', ty: ['LE', 'RE'], pct: 70, rule: 'Exact name + DOB unavailable', why: [['Name', 'y'], ['PAN', 'u'], ['DOB', 'u']], kids: 2 },
  { t: 'no', n: 'L* W**', dob: '****', pob: 'Shanghai', ty: ['OB'], rule: 'Name found, DOB and nationality do not match', why: [['Name', 'y'], ['DOB', 'n'], ['Nationality', 'n']] },
  { t: 'no', n: 'O*** H*****', dob: '—', pob: 'Cairo', ty: ['SIC'], rule: 'Alias only; no other identifier', why: [['Name', 'p'], ['DOB', 'u'], ['PAN', 'u']] },
];
const POOL = ['V***** A*******', 'I**** Q******', 'S**** K******', 'A**** A*-F****', 'R***** B*******', 'L* W**', 'O*** H*****', 'D***** S*****', 'N**** P******', 'H***** R***', 'M******* S****', 'A**** M****', 'Y**** K***', 'E**** V******', 'T**** A***', 'C*** J****', 'F**** K*****', 'R*** C*******', 'I*** S******', 'K***** M******', 'S***** R**** D***', 'A**** H******', 'P**** N****', 'S**** Y*****', 'J**** B***', 'I*** K********', 'B**** A****', 'N***** R***', 'Z*** L**', 'K**** B*****'];
const CHANGE: Record<SyncTab, (k: number) => string> = {
  add: () => 'New World-Check Record',
  mod: (k) => ['DOB Updated', 'Alias Added', 'Category Changed to Sanctions', 'Address Updated'][k % 4],
  del: () => 'Removed from World-Check',
};
/** Profile screening states for IPru matches in the two latest runs; later runs have cases raised. */
const CASE_STATES: Record<number, SyncRecord['caseState'][]> = { 0: ['case', 'run', 'queue'], 1: ['case', 'none'] };
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Records of one sync file and tab. `full` gives every record (the records drawer); otherwise a preview of up to 6.
 */
export function syncRecords(run: SyncRun, runIndex: number, tab: SyncTab, full = false): SyncRecord[] {
  const nIp = tab === 'del' ? 0 : tab === 'mod' ? Math.min(1, run[6]) : run[6];
  const base: Seed[] = IPRU_MATCHES.slice(0, nIp)
    .map((x): Seed => ({ t: 'ex', n: x[0], pan: x[1], dob: x[2], pob: x[3], ty: x[4], rule: 'PAN / ID Exact Match', why: [['PAN', 'x'], ['Name', 'y'], ['DOB', 'y']] }))
    .concat(OTHERS);
  const total = countOf(run, tab);
  const list: Seed[] = full
    ? Array.from({ length: total }, (_, k) => {
      if (k < base.length) return base[k];
      const x = OTHERS[(k - nIp) % OTHERS.length];
      return {
        ...x, n: POOL[(k * 7) % POOL.length], note: '', dob: x.dob === '—' ? '—' : '****', pob: PLACES_OF_BIRTH[(k * 3) % PLACES_OF_BIRTH.length],
        ...(x.pan ? { pan: LETTERS[k % 24] + 'K' + 'LMNPQRST'[k % 8] + 'P' + '*****' + 'ABCDEFGH'[k % 8] } : {}),
      };
    })
    : base.slice(0, tab === 'del' ? Math.min(4, run[5]) : 6);

  return list.map((x, k) => {
    const uid = String(5180000 + runIndex * 311 + k * 17 + (tab === 'mod' ? 5 : tab === 'del' ? 9 : 0));
    const kind: SyncRecord['kind'] = x.t === 'ex' || x.t === 'nip' ? 'single' : x.t === 'pr' ? 'multi' : 'none';
    const ipru = x.t === 'ex';
    const caseState = ipru && tab !== 'del' ? (CASE_STATES[runIndex] || [])[k] || 'case' : null;
    const kids = kind === 'multi'
      ? Array.from({ length: x.kids || 0 }, (_, q) => ({
        uid: uid + '.' + (q + 1),
        n: nameVariant(x.n.replace(/\b([A-Z])([A-Z]+)\b/g, (_m, a: string, b: string) => a + b.toLowerCase()), q),
        dob: ['**-***-****', '**-***-****', '**-***-****'][q % 3],
        pob: PLACES_OF_BIRTH[(q + runIndex) % PLACES_OF_BIRTH.length],
        pct: (x.pct as number) - q * 5 + '%',
        rule: q ? 'Name + geography match, DOB differs' : 'Name + geography match',
        types: x.ty,
        why: [['Name', 'y'], ['DOB', q ? 'n' : 'u'], ['Geography', 'y']] as MatchParam[],
      }))
      : [];
    return {
      key: runIndex + ':' + tab + ':' + k, uid, n: x.n, kind, pan: kind === 'single' ? x.pan || '' : '', dob: x.dob, pob: x.pob, ipru,
      pct: kind === 'single' ? '100%' : kind === 'multi' ? x.pct + '%' : '', rule: x.rule, change: CHANGE[tab](k), note: x.note || '',
      types: x.ty, why: x.why, hits: kind === 'single' ? 1 : kind === 'multi' ? x.kids || 0 : 0,
      caseState, caseId: 'PS-2026-' + (4127 - runIndex * 7 - k), kids,
    };
  });
}
