// Reports logic: filters, counts, Excel (CSV) rows and the investor history PDF model.
import { ANALYST_REMARKS, PROFILES, SYSTEM_ANALYSIS, TRANSACTIONS } from '../data/reportsData';
import type { Profile, ReportMode, ReportType, Step, Txn } from '../types';

export const REPORT_TYPES: [ReportType, string][] = [['tm', 'Transaction Monitoring'], ['ps', 'Profile Screening'], ['wl', 'Watchlist'], ['bt', 'Batches'], ['fiu', 'FIU Reports']];
export const reportLabel = (t: ReportType) => REPORT_TYPES.find((x) => x[0] === t)?.[1] ?? t;

export type MoreFilterKey = 'sub' | 'risk' | 'st' | 'role';
export const MORE_FILTERS: [label: string, key: MoreFilterKey, options: string[]][] = [
  ['Sub-Operation', 'sub', ['MF', 'SIF', 'AIF', 'PMS']],
  ['Risk Rating', 'risk', ['High', 'Medium', 'Low']],
  ['Case Status', 'st', ['Under Review', 'Reported to FIU', 'Closed', 'Watchlist']],
  ['Role', 'role', ['Maker', 'Checker', 'Reviewer', 'PO / APO', 'AML Committee']],
];

export const SUB_COLORS: Record<string, [string, string]> = { MF: ['#073b78', '#f5f6fa'], SIF: ['#97291e', '#fff2f2'], AIF: ['#ae7c00', '#fff9e6'], PMS: ['#1e7a4c', '#f0fdf4'] };
export const statusColors = (t: string): [string, string] =>
  /Reported/.test(t) ? ['#b3261e', '#fff2f2'] : /Under Review/.test(t) ? ['#4f6dd0', '#eef2ff'] : /Watchlist|watch/.test(t) ? ['#b4500a', '#fff8f6'] : ['#334155', '#f5f5f5'];
export const KIND_STYLE: Record<Step['kind'], [string, string, string]> = {
  Rework: ['#b3261e', '#fff2f2', '#f5c2c0'], Approved: ['#1e7a4c', '#f0fdf4', '#b5eac5'], Remark: ['#4f6dd0', '#eef2ff', '#c7d2fe'],
  Submitted: ['#334155', '#f5f5f5', '#e5e8eb'], Committee: ['#4f6dd0', '#eef2ff', '#c7d2fe'],
};
export const CASE_STATUS_COLORS: Record<string, [string, string]> = { Suspicious: ['#b3261e', '#fff2f2'], 'Not Suspicious': ['#1e7a4c', '#f0fdf4'], 'Add to Watchlist': ['#b4500a', '#fff8f6'] };

/** ₹ amount in Indian grouping; redemptions get a minus sign. */
export function inr(v: number): string {
  const x = Math.round(Math.abs(v)).toString(), l = x.slice(-3), r = x.slice(0, -3);
  return (v < 0 ? '− ' : '') + '₹' + (r ? r.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + l : l);
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2024-12-12" → "12 Dec 2024". */
export function dfmt(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return String(d.getDate()).padStart(2, '0') + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear();
}
export const plural = (n: number, one: string, many = one + 's') => n + ' ' + (n === 1 ? one : many);

export const reworksOf = (r: Txn) => r.rounds.reduce((a, g) => a + g.steps.filter((s) => s.kind === 'Rework').length, 0);
export const stepsOf = (r: Txn) => r.rounds.reduce((a, g) => a + g.steps.reduce((b, s) => b + (s.members ? s.members.length : 1), 0), 0);
/** Tag text in the MIS History column: "2 reworks · 5 rounds". */
export const historyLabel = (r: Txn) => plural(reworksOf(r), 'rework') + ' · ' + plural(r.rounds.length, 'round');
export const splitBank = (bank: string) => { const [name, last4 = ''] = bank.split('••'); return { name: name.trim(), acct: '********' + last4 }; };

/** Analyst remark for a step: its own key, or the key built from its position. */
export function remarkOf(txnId: string, roundIndex: number, stepIndex: number, s: Step) {
  if (s.members) return null;
  return ANALYST_REMARKS[s.ar || txnId + '_' + roundIndex + '_' + stepIndex] ?? null;
}

export interface Filters {
  types: ReportType[];
  q: string;
  from: string;
  to: string;
  more: Partial<Record<MoreFilterKey, string[]>>;
}
export const EMPTY_FILTERS: Filters = { types: [], q: '', from: '', to: '', more: {} };

export function applyFilters(f: Filters, all: Txn[] = TRANSACTIONS): Txn[] {
  const q = f.q.trim().toLowerCase();
  const m = (k: MoreFilterKey) => f.more[k] ?? [];
  return all.filter((r) => (!f.types.length || f.types.includes(r.type))
    && (!q || r.pan.toLowerCase().includes(q) || r.inv.toLowerCase().includes(q))
    && (!f.from || r.iso >= f.from) && (!f.to || r.iso <= f.to)
    && (!m('sub').length || m('sub').includes(r.sub)) && (!m('risk').length || m('risk').includes(r.risk))
    && (!m('st').length || m('st').some((x) => r.status.toLowerCase().includes(x.toLowerCase())))
    && (!m('role').length || r.rounds.some((g) => g.steps.some((s) => m('role').includes(s.persona)))));
}

/** Rows in the Excel: one per alert (MIS), or one per alert per history step (History MIS). */
export const excelRows = (list: Txn[], mode: ReportMode) => list.reduce((a, r) => a + r.alerts.length * (mode === 'hist' ? Math.max(1, stepsOf(r)) : 1), 0);

export function toCsv(list: Txn[], mode: ReportMode): string {
  const hist = mode === 'hist';
  const H = hist
    ? ['Investor', 'PAN', 'Transaction date', 'Amount', 'Status', 'Report', 'Sub-op', 'Folio', 'Scheme', 'Alert code', 'Alert', 'Case / batch', 'Round', 'Step', 'Persona', 'Name', 'Date', 'Remark', 'Changes']
    : ['Investor', 'PAN', 'Transaction date', 'Amount', 'Report', 'Sub-op', 'Folio', 'Scheme', 'Broker', 'Bank', 'Alert code', 'Alert', 'Case / batch', 'Case status'];
  const out: (string | number)[][] = [H];
  list.forEach((r) => r.alerts.forEach((a) => {
    const base: (string | number)[] = [r.inv, r.pan, dfmt(r.iso), r.amt, reportLabel(r.type), r.sub, r.folio, r.scheme];
    if (!hist) { out.push(base.concat([r.broker, r.bank, a[0], a[1], a[2], r.status])); return; }
    if (!r.rounds.length) { out.push(base.concat([a[0], a[1], a[2], '', '', '', '', '', 'No Rework', ''])); return; }
    r.rounds.forEach((g, gi) => g.steps.forEach((s, si) => {
      const lvl = g.l + ' · ' + (g.lv === 'batch' ? 'Batch' : 'Case');
      if (s.members) { s.members.forEach((m) => out.push(base.concat([a[0], a[1], a[2], lvl, m[1], 'AML Committee', m[0], m[2], m[3], '']))); return; }
      const x = remarkOf(r.id, gi, si, s);
      out.push(base.concat([a[0], a[1], a[2], lvl, s.kind, s.persona, s.name, s.dt,
        x ? 'Case status: ' + x[0] + ' | About rule: ' + x[3] + ' | About transaction: ' + x[4] + ' | About investor: ' + x[5] + ' | Conclusion: ' + x[2] : s.remark,
        s.ch.map((c) => c[0] + ': ' + c[1] + ' → ' + c[2]).join('; ')]));
    }));
  }));
  return out.map((l) => l.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
}

export function downloadCsv(list: Txn[], mode: ReportMode, fileName: string) {
  try {
    const blob = new Blob(['\ufeff' + toCsv(list, mode)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
  } catch { /* download blocked: the toast still reports the row count */ }
}

// ---------------------------------------------------------------- investor history PDF

/** Profile for the PDF. Investors without a full profile get the fields the MIS row holds. */
export function profileOf(pan: string, rows: Txn[]): Profile {
  const p = PROFILES[pan];
  if (p) return p;
  const r0 = rows[0], bk = splitBank(r0.bank);
  return {
    name: r0.inv, ini: r0.inv.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(), type: '—', cid: '—', since: '—', ents: '—',
    subs: [...new Set(rows.map((x) => x.sub))].join(' · '), risk: r0.risk, score: '—', txnScore: '—', txnRisk: '—',
    personal: [['Full Name', r0.inv]], contact: [], banks: [[bk.name, bk.acct, '—', '']], kyc: [], hl: [],
    comp: [['Risk', r0.risk, r0.risk === 'High' ? 'r' : r0.risk === 'Medium' ? 'a' : 'g']], pf: [], factors: [], part: true,
  };
}

export function systemAnalysisOf(r: Txn) {
  return SYSTEM_ANALYSIS[r.id] ?? {
    concl: 'Not Suspicious', rl: 'Rules ' + r.alerts.map((a) => a[0]).join(', ') + ' fired on this transaction.',
    tx: inr(r.amt) + ' ' + r.kind.toLowerCase() + ' in ' + r.scheme + ' on ' + dfmt(r.iso) + ', ' + r.bank + '.',
    inv: r.inv + ' · risk ' + r.risk + '.', c: 'No pattern found by the rule engine. Left for analyst review.',
  };
}

export const transactionsOf = (pan: string) => TRANSACTIONS.filter((x) => x.pan === pan);
