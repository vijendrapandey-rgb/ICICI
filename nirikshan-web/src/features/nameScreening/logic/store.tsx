// Name Screening state shared across its pages: the form, resolutions, outcomes, review batches and open dialogs.
// Page-local state (filters, selection, pagination) stays in each page.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { CHECKER, FORM_SAMPLE, JOB_ID, REVIEWER, SINGLE_ID, nowAt } from '../data/constants';
import { SEED_REVIEWS } from '../data/reviews';
import type { Investor360Request, Resolution, ResolutionRemark, ReviewBatch, ReviewStatus, ScreenMode, ScreeningForm, Step } from '../types';

export interface NsState {
  step: Step;
  mode: ScreenMode;
  form: ScreeningForm;
  /** Bulk-job row whose hits are open, or null for the single search. */
  rec: number | null;
  /** `${kx}:${uid}` → resolution. kx is "s" (single) or "j{row}". */
  res: Record<string, Resolution>;
  remarks: Record<string, ResolutionRemark>;
  /** Outcome submitted, by "s" or row index. */
  done: Record<string, string>;
  /** Batches submitted from this session, by kx. */
  myReviews: Record<string, ReviewBatch>;
  /** Reviewer decisions and resubmits on seeded batches. */
  overrides: Record<string, Partial<ReviewBatch>>;
  /** Review dialog (reviewer view) and returned-remark drawer, by batch key. */
  reviewKey: string | null;
  remarkKey: string | null;
  /** Sync run whose records page is open (step 'syncf') and the page it was opened from. */
  syncRun: number;
  syncFrom: Step;
}

export const kxOf = (rec: number | null) => (rec == null ? 's' : 'j' + rec);
export const doneKeyOf = (rec: number | null) => (rec == null ? 's' : String(rec));
export const srcOf = (rec: number | null) => (rec == null ? SINGLE_ID : JOB_ID);

export interface NsStore {
  s: NsState;
  patch: (p: Partial<NsState> | ((s: NsState) => Partial<NsState>)) => void;
  go: (step: Step, extra?: Partial<NsState>) => void;
  toast: (msg: string, ms?: number) => void;
  toastMsg: string | null;
  allReviews: ReviewBatch[];
  /** Reviewer approves or returns a batch. */
  decide: (k: string, st: Exclude<ReviewStatus, 'sub'>, remark: string) => void;
  /** Submitter resubmits a returned batch with a response. */
  resubmit: (k: string, response: string) => void;
  submitReview: (rec: number | null, name: string, outcome: string, remark: string, totalHits: number, cnt: ReviewBatch['cnt']) => string;
  recall: (rec: number | null) => void;
  openInvestor360: (req: Investor360Request) => void;
}

const Ctx = createContext<NsStore | null>(null);
export const useNs = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNs must be used inside <NameScreeningProvider>');
  return v;
};

export function NameScreeningProvider({ children, onOpenInvestor360, initialStep = 'landing' }: {
  children: ReactNode; onOpenInvestor360?: (req: Investor360Request) => void; initialStep?: Step;
}) {
  const [s, setS] = useState<NsState>({
    step: initialStep, mode: 'single', form: FORM_SAMPLE, rec: null, res: {}, remarks: {}, done: {}, myReviews: {}, overrides: {}, reviewKey: null, remarkKey: null, syncRun: 0, syncFrom: 'landing',
  });
  const [toastMsg, setToast] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const patch = useCallback<NsStore['patch']>((p) => setS((prev) => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) })), []);
  const toast = useCallback((msg: string, ms = 3200) => {
    setToast(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), ms);
  }, []);
  const go = useCallback((step: Step, extra?: Partial<NsState>) => { patch({ step, ...extra }); window.scrollTo(0, 0); }, [patch]);

  const allReviews = useMemo(
    (): ReviewBatch[] => Object.keys(s.myReviews).map((k): ReviewBatch => ({ ...s.myReviews[k], k, mine: true })).concat(SEED_REVIEWS.map((x) => ({ ...x, ...(s.overrides[x.k] || {}) }))),
    [s.myReviews, s.overrides],
  );

  const change = (k: string, ch: Partial<ReviewBatch>) => patch((p) => (p.myReviews[k]
    ? { myReviews: { ...p.myReviews, [k]: { ...p.myReviews[k], ...ch } } }
    : { overrides: { ...p.overrides, [k]: { ...(p.overrides[k] || {}), ...ch } } }));

  const store: NsStore = {
    s, patch, go, toast, toastMsg, allReviews,
    decide: (k, st, remark) => {
      const b = allReviews.find((x) => x.k === k);
      if (!b) return;
      change(k, { st, rat: nowAt(), rrem: remark });
      patch({ reviewKey: null });
      toast(b.id + (st === 'appr' ? ' approved. The audit report can now be downloaded.' : ' returned to ' + b.by.split(' (')[0] + ' for rework.'));
    },
    resubmit: (k, response) => {
      const b = allReviews.find((x) => x.k === k);
      if (!b) return;
      const round = (b.round || 1) + 1;
      change(k, { st: 'sub', at: nowAt(), round, hist: (b.hist || []).concat([{ rrem: b.rrem || '', rat: b.rat || '', resp: response, rsat: nowAt() }]), rrem: '', rat: '' });
      patch({ remarkKey: null });
      toast(b.id + ' resubmitted to ' + REVIEWER + ' for review (round ' + round + ').');
    },
    submitReview: (rec, name, outcome, remark, totalHits, cnt) => {
      const kx = kxOf(rec), id = 'RV-2026-0' + (72 + Object.keys(s.myReviews).length);
      patch((p) => ({
        done: { ...p.done, [doneKeyOf(rec)]: outcome },
        myReviews: { ...p.myReviews, [kx]: { k: kx, id, st: 'sub', at: nowAt(), out: outcome, rem: remark, src: srcOf(rec) + ' · ' + name, n: totalHits, by: CHECKER, cnt } },
      }));
      return id;
    },
    recall: (rec) => patch((p) => {
      const done = { ...p.done }; delete done[doneKeyOf(rec)];
      const myReviews = { ...p.myReviews }; delete myReviews[kxOf(rec)];
      return { done, myReviews };
    }),
    openInvestor360: (req) => (onOpenInvestor360 ? onOpenInvestor360(req) : toast('Opens Investor 360 for ' + req.src + '.')),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
