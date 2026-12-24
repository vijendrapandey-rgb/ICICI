// Name Screening: landing (single + bulk screening, data sync, reviews), hits, bulk job and the three sub-pages.
import { useEffect, useState } from 'react';
import { Toast } from '@/shared/components/ui';
import { NameScreeningProvider, kxOf, useNs } from './logic/store';
import { LandingPage } from './pages/LandingPage';
import { HitsPage } from './pages/HitsPage';
import { BulkJobPage } from './pages/BulkJobPage';
import { HistoryPage, ReviewsPage, SyncHistoryPage } from './pages/ListPages';
import { NotInvestorDialog, ReviewDialog, ReviewerRemarkDrawer } from './dialogs/ReviewDialogs';
import { SyncRecordsPage } from './pages/SyncRecordsPage';
import { ALL_RUNS } from './data/sync';
import type { Investor360Request, Step } from './types';
import './styles/nameScreening.css';

export interface NameScreeningPageProps {
  /** Open Investor 360 for an IPru investor (PAN link, Open Investor 360). */
  onOpenInvestor360?: (req: Investor360Request) => void;
  /** Breadcrumb trail for the app header, e.g. ["Dashboard", "Name Screening", "Resolution Reviews"]. */
  onCrumbs?: (crumbs: string[]) => void;
  initialStep?: Step;
}

const CRUMB: Partial<Record<Step, string>> = { synch: 'Name Screening Data Sync', syncf: 'Name Screening Data Sync', rvall: 'Resolution Reviews', history: 'Screening History', job: 'Bulk Job', hits: 'Hits' };
const SUB: Partial<Record<Step, string>> = {
  landing: 'Screen an investor or entity against World-Check, one at a time or in bulk.',
  job: 'Bulk screening job · one row per uploaded name. Open an IPru investor in Investor 360 to initiate a profile screening case.',
};

export function NameScreeningPage(props: NameScreeningPageProps) {
  return (
    <NameScreeningProvider onOpenInvestor360={props.onOpenInvestor360} initialStep={props.initialStep}>
      <Inner onCrumbs={props.onCrumbs} />
    </NameScreeningProvider>
  );
}

function Inner({ onCrumbs }: { onCrumbs?: (c: string[]) => void }) {
  const ns = useNs();
  const { s, toastMsg } = ns;
  const openSyncFile = (k: number) => ns.go('syncf', { syncRun: k, syncFrom: s.step });
  const [notInv, setNotInv] = useState<{ n: string; pan: string } | null>(null);

  const file = s.step === 'syncf' ? ALL_RUNS[s.syncRun][1] : '';
  useEffect(() => { onCrumbs?.(['Dashboard', 'Name Screening'].concat(CRUMB[s.step] ? [CRUMB[s.step] as string] : [], file ? [file] : [])); }, [s.step, file, onCrumbs]);

  const subPage = s.step === 'synch' || s.step === 'syncf' || s.step === 'rvall' || s.step === 'history' || s.step === 'hits';
  return (
    <div className="ns">
      {s.step === 'synch' && <SyncHistoryPage onOpenSyncFile={openSyncFile} />}
      {s.step === 'syncf' && <SyncRecordsPage onNotInvestor={(n, pan) => setNotInv({ n, pan })} />}
      {s.step === 'hits' && <HitsPage key={kxOf(s.rec)} />}
      {s.step === 'rvall' && <ReviewsPage />}
      {s.step === 'history' && <HistoryPage />}
      {!subPage && (
        <div className="ns-body">
          <div className="ns-h1">
            <h1>Name Screening</h1>
            <p>{SUB[s.step]}</p>
          </div>
          {s.step === 'landing' && <LandingPage onOpenSyncFile={openSyncFile} />}
          {s.step === 'job' && <BulkJobPage />}
        </div>
      )}
      <NotInvestorDialog who={notInv} onClose={() => setNotInv(null)} />
      <ReviewDialog />
      <ReviewerRemarkDrawer />
      <Toast message={toastMsg} />
    </div>
  );
}
