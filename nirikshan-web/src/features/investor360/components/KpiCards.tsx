// Four headline numbers at the top of the page.
// @param kpis  [{ value, label, hint, color }]

import type { Kpi } from '../types';

export default function KpiCards({ kpis }: { kpis: Kpi[] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 20 }}>
      {kpis.map((k) => (
        <div key={k.label} style={{ background: '#fff', borderRadius: 20, padding: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: k.color }}>{k.value}</div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{k.label}</div>
          <span style={{ alignSelf: 'flex-start', marginTop: 4, fontSize: 12, fontWeight: 700, color: '#dc6009', background: '#fff8f6', borderRadius: 999, padding: '2px 8px' }}>{k.hint}</span>
        </div>
      ))}
    </div>
  );
}
