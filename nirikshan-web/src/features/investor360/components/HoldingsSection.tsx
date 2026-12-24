// Holdings card with three tabs: Transaction History · Scheme View · Folio View. Each tab pages at 10 rows.
import { useMemo, useState } from 'react';
import { buildHoldings, buildLedger, type LedgerRow } from '../utils/holdings';
import { SubOpFilterBanner } from '@/shared/components/ui';
import TransactionHistoryTable from './TransactionHistoryTable';
import SchemeView from './SchemeView';
import FolioView from './FolioView';
import type { CurrentValue, Folio, PlanColors, Transaction } from '../types';

type Tab = 'tx' | 'scheme' | 'folio';

export interface HoldingsSectionProps {
  transactions: Transaction[];
  folios: Folio[];
  currentValues: CurrentValue[];
  planColors: PlanColors;
  selectedSubOps: string[];
  subOpLabel: string;
  onClearSubOps: () => void;
  onExport: (rows: LedgerRow[]) => void;
}

export default function HoldingsSection({ transactions, folios, currentValues, planColors, selectedSubOps, subOpLabel, onClearSubOps, onExport }: HoldingsSectionProps) {
  const [tab, setTab] = useState<Tab>('tx');
  const ledger = useMemo(() => buildLedger(transactions, selectedSubOps), [transactions, selectedSubOps]);
  const holdings = useMemo(() => buildHoldings({ ledger, folios, currentValues }), [ledger, folios, currentValues]);
  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'tx', label: 'Transaction History', count: ledger.length },
    { key: 'scheme', label: 'Scheme View', count: holdings.schemes.length },
    { key: 'folio', label: 'Folio View', count: holdings.folios.length },
  ];

  return (
    <div className="card">
      {selectedSubOps.length ? <SubOpFilterBanner label={subOpLabel} onClear={onClearSubOps} /> : null}
      <div role="tablist" aria-label="Investment view" className="tabs">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={'tab' + (tab === t.key ? ' on' : '')} onClick={() => setTab(t.key)}>
            {t.label} <span className="tab-count">{t.count}</span>
          </button>
        ))}
      </div>
      {tab === 'tx' ? <TransactionHistoryTable ledger={ledger} onExport={onExport} /> : null}
      {tab === 'scheme' ? <SchemeView schemes={holdings.schemes} defaultOpen={{ 'HDFC Flexi Cap Fund': true }} /> : null}
      {tab === 'folio' ? <FolioView folios={holdings.folios} planColors={planColors} defaultOpenFolios={{ '******7890': true }} defaultOpenLines={{ '******7890#0': true }} /> : null}
    </div>
  );
}
