// Reports types: MIS (transactions as they stand) and History MIS (rework trail per case).

/** Report type filter: Transaction Monitoring, Profile Screening, Watchlist, Batches, FIU Reports. */
export type ReportType = 'tm' | 'ps' | 'wl' | 'bt' | 'fiu';
export type SubOperation = 'MF' | 'SIF' | 'AIF' | 'PMS';
export type RiskRating = 'High' | 'Medium' | 'Low';
export type ReportMode = 'data' | 'hist';

/** Alert on a transaction: code, name, case id, case status. */
export type Alert = [code: string, name: string, caseId: string, status: string];

/** Approval chain stage: persona, state, optional note (batch id, "4 of 5 approved"). */
export type JourneyState = 'done' | 'current' | 'pending' | 'skip';
export type JourneyStage = [persona: string, state: JourneyState, note?: string];

export type StepKind = 'Submitted' | 'Rework' | 'Approved' | 'Remark' | 'Committee';
/** AML Committee member vote: name, decision, date-time, remark. */
export type CommitteeVote = [name: string, decision: 'Approved' | 'Not Approved', at: string, remark: string];

/** One step of a review round. */
export interface Step {
  kind: StepKind;
  persona: string;
  name: string;
  ref: string;
  dt: string;
  /** Free-text remark (comment steps). Analyst remarks use `ar` instead. */
  remark: string;
  /** What changed: field, before, after. */
  ch: [string, string, string][];
  /** Key into ANALYST_REMARKS for a structured analyst remark. */
  ar?: string;
  /** Batch-level rework scope, e.g. "Whole batch BT-2024-131 (12 cases) returned". */
  scope?: string;
  /** Batch hand-off, e.g. "Added to batch BT-2024-131 · 12 cases". */
  batch?: string;
  members?: CommitteeVote[];
}

export interface Round {
  l: string;
  lv: 'case' | 'batch';
  why: string;
  steps: Step[];
}

export interface Txn {
  id: string;
  inv: string;
  pan: string;
  /** Negative for redemptions. */
  amt: number;
  iso: string;
  kind: string;
  type: ReportType;
  sub: SubOperation;
  folio: string;
  scheme: string;
  broker: string;
  /** "Bank name ••last4". */
  bank: string;
  status: string;
  risk: RiskRating;
  alerts: Alert[];
  journey?: JourneyStage[];
  rounds: Round[];
}

/** Structured analyst remark: case status, alert flags, conclusion, about rule, about transaction, about investor. */
export type AnalystRemark = [caseStatus: string, flags: string[], conclusion: string, aboutRule: string, aboutTxn: string, aboutInvestor: string];

/** Rule engine's analysis, shown as the first step of the history chain. */
export interface SystemAnalysis { concl: string; rl: string; tx: string; inv: string; c: string }

/** Tone for PDF chips: red, green, amber, neutral. */
export type Tone = 'r' | 'g' | 'a' | 'n';

/** Investor profile for the history PDF. */
export interface Profile {
  name: string;
  ini: string;
  type: string;
  cid: string;
  since: string;
  ents: string;
  subs: string;
  risk: string;
  score: string;
  txnScore: string;
  txnRisk: string;
  personal: [string, string][];
  /** Label, value, "+N more". */
  contact: [string, string, string][];
  /** Bank, account, IFSC, note. */
  banks: [string, string, string, string][];
  kyc: [string, string][];
  hl: string[];
  comp: [string, string, Tone][];
  pf: [string, string, Tone][];
  /** Factor, weight, contribution. */
  factors: [string, string, string][];
  /** Only the fields in the MIS row are known (prototype fallback). */
  part?: boolean;
}
