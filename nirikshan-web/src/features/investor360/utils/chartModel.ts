// Chart model for "Investment vs Redemption".
//
// The prototype stores one monthly total per series for 2025 and spreads it across transaction types and
// sub-operations with fixed demo weights. Earlier years (back to Apr 2009, the investor's inception) are scaled
// from 2025 with a deterministic noise, so the chart has a realistic history to page through.
// When the API returns real monthly amounts per type and sub-operation, replace `monthInvestment` / `monthRedemption`
// and `splitBySubOp` — the bucketing, scale and series code stays as it is.
import type { ChartData, SubOperation, TypeSelection } from '../types';

/* ---------------- time axis ---------------- */

/** Month index 0 = Apr 2009 (inception). The last month is Dec of chart.year. */
export const START_YEAR = 2009;
export const START_MONTH = 3; // April, 0-based
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const monthCount = (chart: ChartData) => (chart.year - START_YEAR) * 12 + 12 - START_MONTH;
export const yearMonth = (k: number) => {
  const a = START_MONTH + k;
  return { y: START_YEAR + Math.floor(a / 12), m: a % 12 };
};
export const monthIndex = (y: number, m: number) => (y - START_YEAR) * 12 + m - START_MONTH;
/** "2025-03" for <input type="month"> */
export const toMonthValue = (k: number) => {
  const { y, m } = yearMonth(k);
  return y + '-' + String(m + 1).padStart(2, '0');
};

/* ---------------- controls ---------------- */

export type RangeKey = '1Y' | '3Y' | '5Y' | 'all' | 'custom';
export const RANGES: { key: RangeKey; label: string; months: number; title: string }[] = [
  { key: '1Y', label: '1Y', months: 12, title: 'Last 1 year' },
  { key: '3Y', label: '3Y', months: 36, title: 'Last 3 years' },
  { key: '5Y', label: '5Y', months: 60, title: 'Last 5 years' },
  { key: 'all', label: 'Inception', months: Infinity, title: 'Since inception' },
  { key: 'custom', label: '', months: 0, title: 'Custom date range' },
];

export type GroupKey = 'm' | 'q' | 'h' | 'y';
export const GROUPS: { key: GroupKey; label: string; months: number; unit: string }[] = [
  { key: 'm', label: 'M', months: 1, unit: 'months' },
  { key: 'q', label: '3M (Q)', months: 3, unit: 'quarters' },
  { key: 'h', label: '6M (HY)', months: 6, unit: 'half-years' },
  { key: 'y', label: 'Y', months: 12, unit: 'years' },
];

export type SeriesMode = 'both' | 'inv' | 'red';
export const SERIES: { key: SeriesMode; label: string; title: string }[] = [
  { key: 'both', label: 'Inv vs Red', title: 'Investment vs Redemption' },
  { key: 'inv', label: 'Investment', title: 'Investment' },
  { key: 'red', label: 'Redemption', title: 'Redemption' },
];

export type ViewBy = 'type' | 'sub';
export type ChartKind = 'bar' | 'line';

/** Grouping picked from the span when the analyst hasn't chosen one. */
export const autoGroup = (span: number): GroupKey => (span <= 24 ? 'm' : span <= 60 ? 'q' : span <= 120 ? 'h' : 'y');

export interface ChartState {
  range: RangeKey;
  customFrom: string | null; // "YYYY-MM"
  customTo: string | null;
  group: GroupKey | null; // null = automatic
  mode: SeriesMode;
  viewBy: ViewBy;
  kind: ChartKind;
}

/* ---------------- model ---------------- */

export const INVESTMENT_COLOR = '#073b78';
export const REDEMPTION_COLOR = '#ef7f1a';

export interface Segment { value: number; color: string; striped?: boolean }
export interface SubOpPart { code: string; color: string; value: number }
export interface Bucket {
  index: number;
  label: string;
  fullLabel: string;
  investment: number;
  redemption: number;
  invBySubOp: SubOpPart[];
  redBySubOp: SubOpPart[];
  /** Columns drawn side by side in the bucket; each column is a stack of segments. */
  stacks: Segment[][];
}
export interface LineSeries { color: string; values: number[]; dashed: boolean }

export interface ChartModel {
  buckets: Bucket[];
  from: number;
  to: number;
  span: number;
  group: GroupKey;
  autoGroupKey: GroupKey;
  scaleTop: number;
  ticks: number[];
  series: LineSeries[];
  visibleSubOps: SubOperation[];
  totals: { investment: number; redemption: number };
  rangeLabel: string;
  title: string;
  showInvestment: boolean;
  showRedemption: boolean;
  /** Sub-operation view with one series: one bar per sub-operation, side by side. */
  grouped: boolean;
  selectedInvestmentTypes: number;
  selectedRedemptionTypes: number;
}

const noise = (k: number) => { const x = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const normaliseWeights = (base: number[], monthOfYear: number) => {
  const w = base.map((b, j) => b * (1 + (((monthOfYear + j) % 3) - 1) * 0.3));
  const t = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / t);
};

export function buildChartModel({ chart, subOperations, selectedSubOps, selectedTypes, state }: {
  chart: ChartData;
  subOperations: SubOperation[];
  selectedSubOps: string[];
  selectedTypes: TypeSelection;
  state: ChartState;
}): ChartModel {
  const N = monthCount(chart);
  const all = selectedSubOps.length === 0;
  const isOn = (code: string) => all || selectedSubOps.includes(code);
  const totInv = subOperations.reduce((a, o) => a + o.invested, 0);
  const totRed = subOperations.reduce((a, o) => a + o.redeemed, 0);
  const fI = subOperations.filter((o) => isOn(o.code)).reduce((a, o) => a + o.invested, 0) / totInv;
  const fR = subOperations.filter((o) => isOn(o.code)).reduce((a, o) => a + o.redeemed, 0) / totRed;

  const invTypes = chart.transactionTypes.investment;
  const redTypes = chart.transactionTypes.redemption;
  const selI = invTypes.map((t) => !!selectedTypes[t.key]);
  const selR = redTypes.map((t) => !!selectedTypes[t.key]);
  const WI = MONTHS.map((_, i) => normaliseWeights(chart.demoTypeWeights.investment, i));
  const WR = MONTHS.map((_, i) => normaliseWeights(chart.demoTypeWeights.redemption, i));

  const INV = chart.investmentByMonth, RED = chart.redemptionByMonth;
  const baseInv = (k: number) => {
    const { y, m } = yearMonth(k);
    if (y === chart.year) return INV[m];
    const g = 0.18 + 0.82 * Math.pow((y - START_YEAR) / (chart.year - START_YEAR), 1.3);
    if (noise(k) < 0.12) return 0;
    return INV[m] * g * (0.65 + 0.7 * noise(k + 7));
  };
  const baseRed = (k: number) => {
    const { y, m } = yearMonth(k);
    if (y === chart.year) return RED[m];
    const g = 0.15 + 0.85 * Math.pow((y - START_YEAR) / (chart.year - START_YEAR), 1.3);
    if (y === 2020 && m === 2) return 14.5; // Covid redemption spike in the sample
    if (y === 2022 && m === 5) return 9.2;
    if (noise(k + 3) < 0.25) return 0;
    return RED[m] * g * (0.5 + 0.9 * noise(k + 11));
  };
  const monthInvestment = (k: number) => WI[yearMonth(k).m].reduce((a, w, j) => a + (selI[j] ? w * baseInv(k) * fI : 0), 0);
  const monthRedemption = (k: number) => WR[yearMonth(k).m].reduce((a, w, j) => a + (selR[j] ? w * baseRed(k) * fR : 0), 0);

  // ---- range
  const parse = (v: string | null) => {
    const a = /^(\d{4})-(\d{2})$/.exec(v || '');
    return a ? Math.max(0, Math.min(N - 1, monthIndex(+a[1], +a[2] - 1))) : null;
  };
  let to = N - 1;
  let from = Math.max(0, N - Math.min(N, (RANGES.find((r) => r.key === state.range) || RANGES[0]).months));
  if (state.range === 'custom') {
    const a = parse(state.customFrom), b = parse(state.customTo);
    from = a ?? N - 12; to = b ?? N - 1;
    if (to < from) [from, to] = [to, from];
  }
  const span = to - from + 1;
  const autoGroupKey = autoGroup(span);
  const group = state.group ?? autoGroupKey;
  const gMonths = GROUPS.find((g) => g.key === group)!.months;
  const multiYear = yearMonth(from).y !== yearMonth(to).y;

  // ---- sub-operations drawn: selected and with any money in them
  const visibleSubOps = subOperations.filter((o) => isOn(o.code) && (o.invested > 0 || o.redeemed > 0));
  const splitBySubOp = (value: number, bucket: number, kind: 'invested' | 'redeemed'): SubOpPart[] => {
    const w = visibleSubOps.map((o, k) => o[kind] * (1 + (((bucket + k * 2) % 4) - 1.5) * 0.18));
    const tw = w.reduce((a, b) => a + b, 0) || 1;
    return visibleSubOps.map((o, k) => ({ code: o.code, color: o.color, value: (value * w[k]) / tw }));
  };

  const showInvestment = state.mode !== 'red', showRedemption = state.mode !== 'inv';
  const bySub = state.viewBy === 'sub';
  const grouped = bySub && state.mode !== 'both';

  // ---- buckets aligned to calendar months / quarters / halves / years
  const buckets: Bucket[] = [];
  for (let k = from; k <= to;) {
    const { y, m } = yearMonth(k);
    const bs = Math.floor(m / gMonths) * gMonths;
    const endK = Math.min(to, monthIndex(y, bs + gMonths - 1));
    const ks: number[] = [];
    for (let x = k; x <= endK; x++) ks.push(x);
    const yy = "'" + String(y).slice(2);
    const label = group === 'm' ? (multiYear ? MONTHS[m] + ' ' + yy : MONTHS[m]) : group === 'q' ? 'Q' + (bs / 3 + 1) + ' ' + yy : group === 'h' ? 'H' + (bs / 6 + 1) + ' ' + yy : String(y);
    const fullLabel = group === 'm' ? MONTHS[m] + ' ' + y : group === 'y' ? String(y) : MONTHS[yearMonth(ks[0]).m] + '–' + MONTHS[yearMonth(ks[ks.length - 1]).m] + ' ' + y;
    const investment = ks.reduce((a, x) => a + monthInvestment(x), 0);
    const redemption = ks.reduce((a, x) => a + monthRedemption(x), 0);
    const index = buckets.length;
    const invBySubOp = splitBySubOp(investment, index, 'invested');
    const redBySubOp = splitBySubOp(redemption, index, 'redeemed');
    const stacks: Segment[][] = !bySub
      ? [...(showInvestment ? [[{ value: investment, color: INVESTMENT_COLOR }]] : []), ...(showRedemption ? [[{ value: redemption, color: REDEMPTION_COLOR }]] : [])]
      : grouped
        ? (showInvestment ? invBySubOp : redBySubOp).map((p) => [{ value: p.value, color: p.color, striped: !showInvestment }])
        : [invBySubOp.map((p) => ({ value: p.value, color: p.color })), redBySubOp.map((p) => ({ value: p.value, color: p.color, striped: true }))];
    buckets.push({ index, label, fullLabel, investment, redemption, invBySubOp, redBySubOp, stacks });
    k = endK + 1;
  }

  // ---- scale (line charts scale to the highest single series value, bars to the tallest stack)
  const isLine = state.kind === 'line';
  const vmax = Math.max(0.1, ...buckets.map((b) => (isLine
    ? Math.max(0, ...(!bySub ? [showInvestment ? b.investment : 0, showRedemption ? b.redemption : 0]
      : [...(showInvestment ? b.invBySubOp.map((p) => p.value) : []), ...(showRedemption ? b.redBySubOp.map((p) => p.value) : [])]))
    : Math.max(0, ...b.stacks.map((st) => st.reduce((a, p) => a + p.value, 0))))));
  const step = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((x) => vmax / x <= 4) || 2000;
  const scaleTop = Math.ceil(vmax / step) * step;
  const ticks: number[] = [];
  for (let v = scaleTop; v >= 0; v -= step) ticks.push(v);

  const series: LineSeries[] = !bySub
    ? [...(showInvestment ? [{ color: INVESTMENT_COLOR, values: buckets.map((b) => b.investment), dashed: false }] : []),
      ...(showRedemption ? [{ color: REDEMPTION_COLOR, values: buckets.map((b) => b.redemption), dashed: false }] : [])]
    : [...(showInvestment ? visibleSubOps.map((o, k) => ({ color: o.color, values: buckets.map((b) => b.invBySubOp[k].value), dashed: false })) : []),
      ...(showRedemption ? visibleSubOps.map((o, k) => ({ color: o.color, values: buckets.map((b) => b.redBySubOp[k].value), dashed: true })) : [])];

  const a = yearMonth(from), b = yearMonth(to);
  const rangeLabel = a.y === b.y && a.m === 0 && b.m === 11 ? String(a.y) : MONTHS[a.m] + ' ' + a.y + ' – ' + MONTHS[b.m] + ' ' + b.y;
  const title = (state.mode === 'inv' ? 'Investment' : state.mode === 'red' ? 'Redemption' : 'Investment vs Redemption') + (grouped ? ' by Sub-Operation' : '') + ' · ' + rangeLabel;

  return {
    buckets, from, to, span, group, autoGroupKey, scaleTop, ticks, series, visibleSubOps,
    totals: { investment: buckets.reduce((s, x) => s + x.investment, 0), redemption: buckets.reduce((s, x) => s + x.redemption, 0) },
    rangeLabel, title, showInvestment, showRedemption, grouped,
    selectedInvestmentTypes: selI.filter(Boolean).length,
    selectedRedemptionTypes: selR.filter(Boolean).length,
  };
}

/** Axis label: "₹0", "₹2.5 L", "₹1 Cr" (values in ₹ lakh). */
export const tickLabel = (v: number) => (v === 0 ? '₹0' : v >= 100 ? '₹' + (v / 100).toFixed(v % 100 ? 1 : 0) + ' Cr' : '₹' + (v % 1 ? v.toFixed(1) : v) + ' L');

/** Tooltip anchor: first two columns open right, last two open left, others centred. */
export const tooltipAnchor = (index: number, count: number) =>
  index < 2 ? { left: 0 } : index > count - 3 ? { right: 0 } : { left: '50%', transform: 'translateX(-50%)' };
