// App shell: side navigation, sticky global header (breadcrumb · Global Search · profile) and the feature routes.
// Routing is in-memory state; swap for your router (React Router, TanStack) when the app grows.
import { useCallback, useState } from 'react';
import { GlobalSearch } from '@/features/globalSearch';
import Investor360Page from '@/features/investor360/Investor360Page';
import type { ArrivedFrom, ScreeningContext } from '@/features/investor360/types';
import { NameScreeningPage } from '@/features/nameScreening';
import { ReportsPage } from '@/features/reports';
import logo from '@/assets/nirikshan-logo.png';
import './app.css';

type Route = 'nameScreening' | 'investor360' | 'reports';
const HEADER_H = 85;

const NAV: { k: Route | 'dashboard' | 'alerts'; label: string; d: string }[] = [
  { k: 'dashboard', label: 'Dashboard', d: 'M4 13h6V4H4zm0 7h6v-5H4zm8 0h8v-9h-8zm0-16v5h8V4z' },
  { k: 'alerts', label: 'Transaction Alerts', d: 'M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2m6-6V11c0-3.07-1.64-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1z' },
  { k: 'nameScreening', label: 'Name Screening', d: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14' },
  { k: 'investor360', label: 'Investor 360', d: 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4m0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4' },
  { k: 'reports', label: 'Reports', d: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2M9 17H7v-7h2zm4 0h-2V7h2zm4 0h-2v-4h2z' },
];

export function AppShell() {
  const [route, setRoute] = useState<Route>('nameScreening');
  const [navOpen, setNavOpen] = useState(true);
  const [nsCrumbs, setNsCrumbs] = useState<string[]>(['Dashboard', 'Name Screening']);
  const [i360From, setI360From] = useState<ArrivedFrom>('search');
  const [i360Ctx, setI360Ctx] = useState<ScreeningContext | null>(null);
  const [i360Key, setI360Key] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const onCrumbs = useCallback((c: string[]) => setNsCrumbs(c), []);

  const say = (m: string) => { setToast(m); window.setTimeout(() => setToast(null), 3200); };
  const openInvestor = (from: ArrivedFrom, ctx: ScreeningContext | null = null) => {
    setI360From(from); setI360Ctx(ctx); setI360Key((k) => k + 1); setRoute('investor360'); window.scrollTo(0, 0);
  };
  const crumbs = route === 'nameScreening' ? nsCrumbs
    : route === 'reports' ? ['Dashboard', 'Reports']
    : i360From === 'reports' ? ['Dashboard', 'Reports', 'Investor 360']
    : i360From === 'nameScreening' ? ['Dashboard', 'Name Screening', 'Investor 360'] : ['Dashboard', 'Investor 360'];

  return (
    <div className="nk app" style={{ ['--nk-header-h' as string]: HEADER_H + 'px' }}>
      <nav className={'app-nav' + (navOpen ? '' : ' closed')} aria-label="Main">
        <div className="app-logo"><img src={logo} alt="Nirikshan" /></div>
        {NAV.map((n) => {
          const cur = n.k === route;
          return (
            <button key={n.k} type="button" className={'nav-it' + (cur ? ' cur' : '')} aria-current={cur ? 'page' : undefined} title={n.label}
              onClick={() => (n.k === 'nameScreening' || n.k === 'reports' ? (setRoute(n.k), window.scrollTo(0, 0)) : n.k === 'investor360' ? openInvestor('search') : say(n.label + ' is not part of this package.'))}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}><path d={n.d} fill="currentColor" /></svg>
              {navOpen && <span>{n.label}</span>}
            </button>
          );
        })}
        <span style={{ flex: 1 }} />
        <button type="button" className="nav-it" onClick={() => setNavOpen(!navOpen)} aria-expanded={navOpen} title={navOpen ? 'Collapse Side Panel' : 'Expand Side Panel'}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ flex: 'none' }}>
            <rect x="3" y="4.5" width="18" height="15" rx="3" /><path d={navOpen ? 'M9 4.5v15' : 'M15 4.5v15'} />
          </svg>
          {navOpen && <span>Collapse Side Panel</span>}
        </button>
      </nav>

      <main className="app-main">
        <header className="app-head" style={{ height: HEADER_H }}>
          <nav aria-label="Breadcrumb" className="app-crumb">
            {crumbs.slice(0, -1).map((c) => <span key={c}>{c} / </span>)}<b>{crumbs[crumbs.length - 1]}</b>
          </nav>
          <GlobalSearch
            onOpenInvestor={() => openInvestor('search')}
            onOpenTransactionCases={(pan) => say('Opens the Transaction Alert list filtered to PAN ' + pan + '.')}
            initialRecent={[
              { q: 'r***** · Mumbai', t: 'Name + City', chips: [{ t: 'r*****', type: 'name' }, { t: 'mumbai', type: 'city' }] },
              { q: 'ABCP*****R', t: 'PAN', chips: [{ t: 'ABCP*****R', type: 'pan' }] },
            ]} />
          <div className="app-user" title="P**** S***** · AML Analyst">
            <div className="app-av">PS</div>
            <div className="app-user-t"><div className="ns-v">P**** S*****</div><div className="ns-meta">AML Analyst</div></div>
          </div>
        </header>

        {route === 'nameScreening' && (
          <NameScreeningPage onCrumbs={onCrumbs} onOpenInvestor360={(r) => openInvestor('nameScreening', { source: r.src, uid: r.uid })} />
        )}
        {route === 'reports' && <ReportsPage onOpenInvestor360={() => openInvestor('reports')} />}
        {route === 'investor360' && (
          <Investor360Page key={i360Key} arrivedFrom={i360From} screeningContext={i360Ctx} stickyTop={HEADER_H}
            onBack={() => setRoute(i360From === 'reports' ? 'reports' : 'nameScreening')}
            onInitiateScreening={(p) => say('Profile Screening case created for ' + p.pan + ' · ' + p.subOperations.join(', ') + '.')} />
        )}
      </main>
      {toast && <div role="status" className="toast">{toast}</div>}
    </div>
  );
}
