// Audit rows: every hit of a screening with its resolution and the analyst's remark (Call 7).
import { LAST_REVIEWED, PLACES_OF_BIRTH } from '../data/constants';
import type { Hit, Resolution, ResolutionRemark } from '../types';

export interface AuditRow {
  uid: string; n: string; pct: string; ty: string; gen: string; dob: string; cit: string; loc: string; lrv: string;
  res: Resolution; why: string; rem: string; cmt: string; at: string;
}

export function auditRows(hits: Hit[], kx: string, res: Record<string, Resolution>, remarks: Record<string, ResolutionRemark>): AuditRow[] {
  return hits.map((h) => {
    const r = res[kx + ':' + h.uid] || 'un', m = remarks[kx + ':' + h.uid];
    return {
      uid: h.uid, n: h.name, pct: h.str + '%', ty: 'Individual', gen: 'Male', dob: h.dob, cit: h.cit,
      loc: PLACES_OF_BIRTH[h.i % PLACES_OF_BIRTH.length], lrv: LAST_REVIEWED[h.i % LAST_REVIEWED.length],
      res: r, why: m ? m.r : '—', rem: m ? m.m : '—', cmt: m ? m.r + ' · ' + m.m : '—', at: m ? m.at : '—',
    };
  });
}
