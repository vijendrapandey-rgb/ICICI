// Global Search types.

/** Every kind of detail a chip can be. CKYC is not a search criterion (removed 24 Dec 2026). */
export type DetailType = 'name' | 'city' | 'pin' | 'pan' | 'folio' | 'case' | 'mobile' | 'email' | 'gender' | 'year' | 'age';

/** One confirmed detail in the search box. `t` is what the analyst typed. */
export interface Chip {
  t: string;
  type: DetailType;
}

export type RiskLevel = 'High' | 'Medium' | 'Low';
export type WorldCheckFlag = 'Sanction' | 'PEP' | 'Negative News' | 'LEA';

/** One investor in the search index. */
export interface SearchInvestor {
  name: string;
  pan: string;
  /** "** *** ****"; for a non-individual, the incorporation date. */
  dob: string;
  city: string;
  state: string;
  customerId: string;
  folios: string[];
  subOperations: string[];
  risk: string;
  riskScore: number;
  /** Open Transaction Alert case IDs. */
  transactionCases: string[];
  type: string;
  gender: string;
  mobile: string;
  email: string;
  inception: string;
  pin: string;
  kycStatus: string;
  kycDate: string;
  minor: boolean;
  /** World-Check hits matched on this investor's PAN. */
  worldCheck: string[];
  /** Open Profile Screening cases. */
  profileCases: number;
}

/** What a typed term could be. */
export interface Classification {
  /** Possible types, most likely first. Empty when the term can't be read. */
  c: DetailType[];
  /** The term is a complete identifier (full PAN, full case ID, 10 digits). */
  full?: boolean;
  /** Short explanation under the type picker. */
  hint?: string;
  /** "Keep typing": not enough characters yet. */
  wait?: string;
  /** "Can't read that detail": no type fits. */
  bad?: string;
}

/** A suggested fix when nothing matches. */
export interface Reason {
  text: string;
  action: string;
  chips: Chip[];
}

export interface RecentSearch {
  /** "r***** · Mumbai" */
  q: string;
  /** "Name + City" */
  t: string;
  chips: Chip[];
}

export type SearchState = 'empty' | 'typing' | 'confirm' | 'msg' | 'loading' | 'results' | 'none';
