// What a typed term could be, and which types its format allows.
//
// Two layers:
//  1. classifyRaw — recognises formats (PAN, case ID, email, age range, numbers by length, words) and orders the
//     likely types. Anything with letters defaults to Name.
//  2. FORMAT_RULES (`allows`) — absolute rules. A type is offered only when the value's format allows it, both while
//     typing and in the chip dropdown (see the table in the knowledge-transfer doc).
import { CITY_MASTER } from '../data/investors';
import type { Chip, Classification, DetailType } from '../types';

export const TYPE_LABEL: Record<DetailType, string> = {
  name: 'Name', city: 'City', pin: 'PIN code', pan: 'PAN', folio: 'Folio', case: 'Case ID',
  mobile: 'Mobile', email: 'Email', gender: 'Gender', year: 'Birth year', age: 'Age range',
};

export const MAX_CHIPS = 5;
export const CURRENT_YEAR = 2026;

export const GENDER: Record<string, string> = { m: 'Male', male: 'Male', f: 'Female', female: 'Female' };
/** PAN 4th character = holder type: Person, Company, HUF, Firm, AOP, Trust, BOI, Local authority, Juridical, Government. */
export const PAN_HOLDER_TYPES = 'PCHFATBLJG';

/** Cities in the master whose name starts with the term. */
export const citiesFor = (v: string): string[] => {
  const out: string[] = [];
  const q = v.toLowerCase();
  Object.keys(CITY_MASTER).forEach((k) => { if (k.indexOf(q) === 0 && out.indexOf(CITY_MASTER[k]) < 0) out.push(CITY_MASTER[k]); });
  return out;
};

const wordKey = (t: string) => t.toLowerCase().replace(/[.'-]/g, '').replace(/\s+/g, ' ');

/** Absolute format rules: can this value be this type at all? */
export function allows(type: DetailType, raw: string): boolean {
  const t = raw.trim(), dg = t.replace(/\s/g, ''), n = dg.length, num = /^\d+$/.test(dg);
  const word = /^[A-Za-z][A-Za-z .'-]*$/.test(t), L = wordKey(t), pc = t.toUpperCase().replace(/\s/g, '');
  switch (type) {
    case 'folio': return num && n >= 4 && n <= 10; // any length up to 10; 4+ so it never matches the wrong investor
    case 'mobile': return num && n === 10 && /^[6-9]/.test(dg); // Indian mobile: 10 digits starting 6–9
    case 'pin': return num && n === 6 && /^[1-9]/.test(dg); // PIN code: 6 digits, never starts with 0
    case 'year': return num && n === 4 && +dg >= 1900 && +dg <= CURRENT_YEAR; // birth year: 4 digits, 1900 to this year
    case 'name': return word;
    case 'city': return word && (!!CITY_MASTER[L] || citiesFor(L).length > 0); // a city from the master, or the start of one
    case 'gender': return word && !!GENDER[L];
    case 'pan':
      if (!/^[A-Z]{1,5}$|^[A-Z]{5}\d{1,4}$|^[A-Z]{5}\d{4}[A-Z]$/.test(pc)) return false;
      return pc.length < 4 || PAN_HOLDER_TYPES.indexOf(pc[3]) >= 0; // 4th letter is the holder type
    default: return true;
  }
}

/** Format recognition, before the absolute rules are applied. */
function classifyRaw(raw: string): Classification {
  const t = raw.trim(), u = t.toUpperCase(), dg = t.replace(/\s/g, '');
  if (!t) return { c: [] };
  if (/^[A-Z]{5}\d{4}[A-Z]$/.test(u)) return { c: ['pan'], full: true, hint: u[3] === 'P' ? '4th letter P: an individual' : '4th letter ' + u[3] + ': a non-individual (company, trust, firm…)' };
  if (/^[A-Z]{5}\d{1,3}$/.test(u)) return { c: ['pan'], wait: 'Keep typing the PAN: 5 letters, 4 digits, 1 letter.' };
  if (/^CSE[-\s]?\d/.test(u) || /^CSE-?$/.test(u)) return { c: ['case'], full: /^CSE-?\d{4}-?\d{3,4}$/.test(u) };
  if (t.indexOf('@') >= 0) return /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(t) ? { c: ['email'] } : { c: ['email'], wait: 'Keep typing the email address.' };
  if (/^\d{2}\s*-\s*\d{2}$/.test(t)) {
    const [a, b] = t.split('-').map((x) => +x.trim());
    return a < b ? { c: ['age'] } : { c: [], bad: 'Write the age range low to high, e.g. 50-60.' };
  }
  if (/^\d+$/.test(dg)) {
    const n = dg.length;
    if (n > 10) return { c: [], bad: '“' + t + '” is longer than any number we search. Folio and mobile have 10 digits, PIN has 6.' };
    if (n === 10) return { c: /^[6-9]/.test(dg) ? ['mobile', 'folio'] : ['folio', 'mobile'], full: true };
    if (n === 6) return { c: ['pin', 'folio'], hint: '6 digits: usually a PIN code' };
    if (n === 4 && /^(19|20)/.test(dg)) return { c: ['year', 'folio'] };
    if (n < 4) return { c: [], wait: 'Keep typing. Numbers need at least 4 digits, so a short number never matches the wrong investor.' };
    return { c: ['folio'] };
  }
  if (/^[A-Za-z][A-Za-z .'-]*$/.test(t)) {
    const L = wordKey(t);
    if (GENDER[L]) return { c: ['gender', 'name'] };
    if (L.replace(/\s/g, '').length < 3) return { c: ['name'], wait: 'Type at least 3 letters. Shorter fragments match thousands of investors.' };
    const c: DetailType[] = ['name'];
    // A city can also be an investor's name: a full city name lists City first, the start of one lists it second.
    if (CITY_MASTER[L]) c.unshift('city');
    else if (citiesFor(L).length && L.indexOf(' ') < 0) c.push('city');
    if (/^[a-z]{5}$/.test(L)) c.push('pan');
    return { c };
  }
  return { c: [], bad: '“' + t + '” mixes letters, digits or symbols in a way no detail uses.' };
}

/** Likely types for the term, filtered by the absolute format rules. */
export function classify(raw: string): Classification {
  const r = classifyRaw(raw);
  const c = r.c.filter((x) => allows(x, raw));
  const out: Classification = { ...r, c };
  if (r.hint && c[0] !== r.c[0]) delete out.hint;
  return out;
}

/** Every type a chip's value can be switched to in its dropdown: the likely ones first, then any the format allows. */
export function alternatives(v: string): DetailType[] {
  const k = classify(v).c, t = v.trim(), dg = t.replace(/\s/g, '');
  const all: DetailType[] = /^\d+$/.test(dg) ? ['folio', 'mobile', 'pin', 'year'] : /^[A-Za-z][A-Za-z .'-]*$/.test(t) ? ['name', 'city', 'gender', 'pan'] : [];
  return k.concat(all.filter((x) => k.indexOf(x) < 0 && allows(x, v)));
}

/** A single exact ID (full PAN, full case ID or a 10-digit folio) searches straight away, without the confirm step. */
export const isUnique = (c: Chip) =>
  ((c.type === 'pan' || c.type === 'case') && !!classify(c.t).full) || (c.type === 'folio' && c.t.replace(/\s/g, '').length === 10);

/** Display form of a chip value: PAN upper case, city from the master, gender spelt out, age with an en dash. */
export function formatValue(type: DetailType, t: string): string {
  const v = t.trim();
  if (type === 'pan' || type === 'case') return v.toUpperCase();
  if (type === 'city') { const cs = citiesFor(v.replace(/[.'-]/g, '')); return cs.length === 1 ? cs[0] : v; }
  if (type === 'gender') return GENDER[v.toLowerCase()] || v;
  if (type === 'age') return v.replace(/\s/g, '').replace('-', '–');
  return v.replace(/\s+/g, ' ');
}
