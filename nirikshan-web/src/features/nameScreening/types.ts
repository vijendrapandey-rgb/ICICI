// Name Screening types.

/** World-Check record types (key data). */
export type WcType = 'S' | 'PEP' | 'LE' | 'SIC' | 'OB' | 'RE';
/** How one parameter compared: x exact identifier, y matches, p partial/fuzzy, n does not match, u not available. */
export type MatchState = 'x' | 'y' | 'p' | 'n' | 'u';
export type MatchParam = [field: string, state: MatchState];
/** Resolution of one hit. */
export type Resolution = 'un' | 'pos' | 'poss' | 'fal';
/** System suggestion: hi potential match, rv review, fp likely false positive. */
export type Suggestion = 'hi' | 'rv' | 'fp';

export type Step = 'landing' | 'history' | 'hits' | 'job' | 'synch' | 'syncf' | 'rvall';
export type ScreenMode = 'single' | 'bulk';

/** Single screening form. */
export interface ScreeningForm {
  ent: 'ind' | 'ent' | 'u';
  name: string;
  alts: string[];
  pan: string;
  g: 'm' | 'f' | 'u';
  d: string; m: string; y: string;
  pob: string; ctry: string; cit: string;
  uid: string; idt: string; iss: string; idn: string;
}

/** One hit: a World-Check record that matched the screened name. */
export interface Hit {
  /** Index into the hit template table, used by the drawer's prev/next. */
  i: number;
  uid: string;
  str: number;
  cat: Suggestion;
  catL: string;
  rule: string;
  name: string;
  alias: string;
  types: WcType[];
  dob: string;
  cit: string;
  mo: MatchParam[];
  /** Connected individuals / companies on the record. */
  ci: number;
  cc: number;
  sub: string;
  /** History note: earlier confirmed true / false match. */
  note: string;
  exact: boolean;
  /** Sanctions + strong identity: blocks "Close · No True Match" unless marked False. */
  mand: boolean;
}

/** A resolution remark recorded when a hit is marked. */
export interface ResolutionRemark { r: string; m: string; at: string }

/** Which screening the hits belong to: a single search or a bulk-job row. */
export interface HitsContext { rec: number | null }

/** Flat record used by the World-Check style filters. */
export interface FilterRecord {
  res: string; band: string; type: string[]; cit: string; ent: string; nt: string;
  gender: string; yob: string; idf: string; pob: string; ctry: string; cat: string;
}
export type FilterKey = keyof FilterRecord;
export type FilterState = Partial<Record<FilterKey, string[]>>;

export type ReviewStatus = 'sub' | 'appr' | 'ret';
export interface ReviewRound { rrem: string; rat: string; resp: string; rsat: string }
/** A batch of resolutions sent to the reviewer. */
export interface ReviewBatch {
  k: string;
  id: string;
  src: string;
  by: string;
  at: string;
  n: number;
  cnt: { pos: number; poss: number; fal: number };
  out: string;
  rem: string;
  st: ReviewStatus;
  /** Reviewer decision time and remark. */
  rat?: string;
  rrem?: string;
  round?: number;
  hist?: ReviewRound[];
  /** Submitted from this session's screening (its rows come from the live hits). */
  mine?: boolean;
}

/** One World-Check delta run: at, file, ok|fail, added, modified, deleted, IPru investor matches. */
export type SyncRun = [at: string, file: string, status: 'ok' | 'fail', added: number, modified: number, deleted: number, ipru: number];
export type SyncTab = 'add' | 'mod' | 'del';

/** One record of a sync file with its reverse-screening result. */
export interface SyncRecord {
  key: string;
  uid: string;
  n: string;
  kind: 'single' | 'multi' | 'none';
  pan: string;
  dob: string;
  pob: string;
  ipru: boolean;
  pct: string;
  rule: string;
  change: string;
  note: string;
  types: WcType[];
  why: MatchParam[];
  hits: number;
  /** Profile screening raised automatically for an IPru investor match. */
  caseState: 'case' | 'run' | 'queue' | 'none' | null;
  caseId: string;
  kids: SyncKid[];
}
export interface SyncKid { uid: string; n: string; dob: string; pob: string; pct: string; rule: string; types: WcType[]; why: MatchParam[] }

/** Bulk-job row: name, PAN, ex|pr|no, ?, weak hits, top %, types. */
export type JobRow = [name: string, pan: string, result: 'ex' | 'pr' | 'no', n: number, weak: number, top: number, types: WcType[]];

/** Screening history row. */
export interface HistoryRow {
  id: string; n: string; type: 'Single' | 'Bulk'; result: number; exact: number; multiple: number; by: string; daysAgo: number; time: string; opens: '' | 'hits' | 'job';
}

/** Where the page asks the app to go. */
export interface Investor360Request { src: string; uid: string }
