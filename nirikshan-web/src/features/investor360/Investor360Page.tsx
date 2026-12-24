// Investor 360 page.
// The one place that imports the data and owns page-wide state. Every section receives what it needs through props.
//
// Page-wide state:
//   selectedSubOps  – sub-operation filter (tiles / pinned chips). Drives the chart, holdings and case history.
//   pinned          – true once the "Investment by Sub-Operation" card scrolls under the header → compact header.
//   riskOpen        – Profile Risk Rating popover.
//   initiateOpen    – Initiate Profile Screening dialog.
//   selectedTypes   – transaction types plotted in the chart.
//
// Section-local state (chart controls and full view, tabs, pagination, accordions, filters, map zoom…) lives inside each section.
import { useEffect, useRef, useState } from 'react';
import './styles/investor360.css';
import * as data from './data/investor360Data';
import { joinList } from '@/shared/utils/format';
import { Toast } from '@/shared/components/ui';
import type { ArrivedFrom, InitiatePayload, InvestorCase, NetworkNode, ScreeningContext, TypeSelection } from './types';

import InvestorHeader from './components/InvestorHeader';
import KpiCards from './components/KpiCards';
import SubOperationSection from './components/SubOperationSection';
import InvestorProfileSection from './components/InvestorProfileSection';
import InvestmentRedemptionChart from './components/InvestmentRedemptionChart';
import HoldingsSection from './components/HoldingsSection';
import ConnectedAccountsSection from './components/ConnectedAccountsSection';
import CaseHistorySection from './components/CaseHistorySection';
import InitiateProfileScreeningDialog from './components/InitiateProfileScreeningDialog';

const allTypesOn = (): TypeSelection => {
  const o: TypeSelection = {};
  [...data.chart.transactionTypes.investment, ...data.chart.transactionTypes.redemption].forEach((t) => (o[t.key] = true));
  return o;
};

export interface Investor360PageProps {
  /** Sets the Back target and tooltip. */
  arrivedFrom?: ArrivedFrom;
  /** Shown in the Initiate dialog when opened from Name Screening. */
  screeningContext?: ScreeningContext | null;
  /** Height of the app's top bar; the investor header sticks below it (prototype: 85). */
  stickyTop?: number;
  onBack?: () => void;
  /** Call the rule engine here. */
  onInitiateScreening?: (payload: InitiatePayload) => void | Promise<void>;
  onOpenCase?: (c: InvestorCase) => void;
  onViewAllCases?: () => void;
  /** Another investor from Connected Accounts. */
  onOpenInvestor?: (node: NetworkNode) => void;
}

export default function Investor360Page({
  arrivedFrom = 'case', screeningContext = null, stickyTop = 0,
  onBack, onInitiateScreening, onOpenCase, onViewAllCases, onOpenInvestor,
}: Investor360PageProps) {
  const [selectedSubOps, setSelectedSubOps] = useState<string[]>([]);
  const [pinned, setPinned] = useState(false);
  const [riskOpen, setRiskOpen] = useState(false);
  const [initiateOpen, setInitiateOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<TypeSelection>(allTypesOn);
  const [toast, setToast] = useState<string | null>(null);
  const subOpCardRef = useRef<HTMLDivElement>(null);

  // Pin the compact header once the sub-operation card has scrolled under it.
  useEffect(() => {
    const el = subOpCardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setPinned(!e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: `-${stickyTop}px 0px 0px 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [stickyTop]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3800); };
  const toggleSubOp = (code: string) => setSelectedSubOps((s) => (s.includes(code) ? s.filter((c) => c !== code) : data.subOperations.map((o) => o.code).filter((c) => c === code || s.includes(c))));
  const clearSubOps = () => setSelectedSubOps([]);
  const subOpLabel = joinList(selectedSubOps);
  const backTitle = arrivedFrom === 'case' ? data.investor.backTitle.fromCase : data.investor.backTitle.fromSearch;

  const submitInitiate = async (payload: InitiatePayload) => {
    setInitiateOpen(false);
    if (onInitiateScreening) await onInitiateScreening(payload);
    showToast(`Profile Screening case PS-2026-4121 created for ${payload.subOperations.join(', ')}. The rule engine will set Exact / Partial / No match.`);
  };

  return (
    <div className="i360">
      <div style={{ position: 'sticky', top: stickyTop, zIndex: 9, boxShadow: '0 6px 16px rgba(10,25,47,.06)' }}>
        <InvestorHeader
          investor={data.investor} pinned={pinned} backTitle={backTitle} onBack={onBack}
          onInitiateScreening={() => setInitiateOpen(true)} riskOpen={riskOpen} onToggleRisk={() => setRiskOpen(!riskOpen)}
          subOperations={data.subOperations} selectedSubOps={selectedSubOps} onToggleSubOp={toggleSubOp} onClearSubOps={clearSubOps}
        />
      </div>

      <div className="i360-body">
        <KpiCards kpis={data.kpis} />

        <SubOperationSection ref={subOpCardRef} subOperations={data.subOperations} investorName={data.investor.displayName}
          selected={selectedSubOps} onToggle={toggleSubOp} onClear={clearSubOps} />

        <InvestorProfileSection profile={data.profile}
          onViewRelation={() => document.getElementById('connected')?.scrollIntoView({ behavior: 'smooth' })}
          onUploadDocument={() => showToast('Upload opens the document picker.')} />

        <div className="eb">Investment &amp; Transaction Overview</div>
        <InvestmentRedemptionChart chart={data.chart} subOperations={data.subOperations} selectedSubOps={selectedSubOps} subOpLabel={subOpLabel}
          onClearSubOps={clearSubOps} selectedTypes={selectedTypes} onTypesChange={setSelectedTypes} />
        <HoldingsSection transactions={data.transactions} folios={data.folios} currentValues={data.currentValues} planColors={data.planColors}
          selectedSubOps={selectedSubOps} subOpLabel={subOpLabel} onClearSubOps={clearSubOps}
          onExport={(rows) => showToast(`Exported ${rows.length} transactions.`)} />

        <ConnectedAccountsSection network={data.network} subOperations={data.subOperations} onOpenInvestor={onOpenInvestor} />

        <CaseHistorySection cases={data.cases} selectedSubOps={selectedSubOps} subOpLabel={subOpLabel} onClearSubOps={clearSubOps}
          onOpenCase={onOpenCase} onViewAll={onViewAllCases} />
      </div>

      {initiateOpen ? (
        <InitiateProfileScreeningDialog investor={data.investor} options={data.initiateSubOperations}
          context={arrivedFrom === 'nameScreening' ? screeningContext : null}
          onClose={() => setInitiateOpen(false)} onSubmit={submitInitiate} />
      ) : null}

      <Toast message={toast} />
    </div>
  );
}
