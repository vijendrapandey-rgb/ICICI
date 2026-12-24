// Formatting helpers shared by every feature (same output as the prototype).

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** ₹ in Indian grouping, e.g. 2500000 → "₹25,00,000"; negatives use a true minus. */
export const inr = (v: number): string => {
  const a = Math.abs(v);
  const x = Math.round(a).toString();
  const last = x.slice(-3);
  const rest = x.slice(0, -3);
  return (v < 0 ? '−' : '') + '₹' + (rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last : last);
};

/** Lakh value → "₹12.5 L" or "₹1.12 Cr" (input is already in ₹ lakh). */
export const lakh = (v: number): string => (v >= 100 ? '₹' + (v / 100).toFixed(2) + ' Cr' : '₹' + v.toFixed(1) + ' L');

/** "2024-12-08" → "08 Dec 2024" */
export const formatDate = (iso: string): string => {
  const [y, m, d] = iso.split('-');
  return d + ' ' + MONTHS[+m - 1] + ' ' + y;
};

/** ["MF","SIF","AIF"] → "MF, SIF and AIF" */
export const joinList = (a: string[]): string => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

/** Return % from current value, invested and redeemed: "+12.34%" / "−3.10%" */
export const returnPct = (cur: number, inv: number, red: number): string => {
  const r = ((cur + red - inv) / inv) * 100;
  return (r >= 0 ? '+' : '−') + Math.abs(r).toFixed(2) + '%';
};

export const returnColor = (text: string): string => (text[0] === '−' ? '#b3261e' : '#1e7a4c');
