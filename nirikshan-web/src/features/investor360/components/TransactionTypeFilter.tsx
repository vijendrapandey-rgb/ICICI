// "Transaction Types" dropdown panel used by the Investment vs Redemption chart.
import { CheckBox } from '@/shared/components/ui';
import type { ChartData, TypeSelection } from '../types';

export interface TransactionTypeFilterProps {
  types: ChartData['transactionTypes'];
  selected: TypeSelection;
  onChange: (next: TypeSelection) => void;
  /** Footnote: non-financial types that are not plotted. */
  note: string;
  onDone: () => void;
}

export default function TransactionTypeFilter({ types, selected, onChange, note, onDone }: TransactionTypeFilterProps) {
  const groups = [
    { key: 'investment', label: 'Investment', color: '#073b78', items: types.investment },
    { key: 'redemption', label: 'Redemption', color: '#ef7f1a', items: types.redemption },
  ];
  return (
    <div role="dialog" aria-label="Filter transaction types" className="popover"
      style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, zIndex: 15, width: 640, maxWidth: '100%', maxHeight: 440, overflow: 'auto', padding: 14, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {groups.map((g) => {
        const allOn = g.items.every((t) => selected[t.key]);
        const toggleAll = () => {
          const next = { ...selected };
          g.items.forEach((t) => (next[t.key] = !allOn));
          onChange(next);
        };
        return (
          <div key={g.key} style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: g.color }} />
              <b style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: '.04em' }}>{g.label}</b>
              <div style={{ flex: 1 }} />
              <button type="button" className="lnk" style={{ fontSize: 12 }} onClick={toggleAll}>{allOn ? 'Clear' : 'Select All'}</button>
            </div>
            {g.items.map((t) => (
              <button key={t.key} type="button" role="checkbox" aria-checked={!!selected[t.key]} onClick={() => onChange({ ...selected, [t.key]: !selected[t.key] })}
                style={{ display: 'flex', alignItems: 'center', gap: 8, border: 0, background: 'none', padding: '5px 2px', fontSize: 14, fontWeight: 600, color: '#0a192f', textAlign: 'left' }}>
                <CheckBox on={!!selected[t.key]} />
                <b style={{ width: 50, flex: 'none', fontSize: 12, color: '#5c6e89' }}>{t.code}</b>{t.label}
              </button>
            ))}
          </div>
        );
      })}
      <div style={{ flexBasis: '100%', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>{note}</span>
        <div style={{ flex: 1 }} />
        <button type="button" className="btn btnp" style={{ minHeight: 32 }} onClick={onDone}>Done</button>
      </div>
    </div>
  );
}
