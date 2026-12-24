// Investor 360 data types. They follow the sample data exactly; the API responses must keep these field names.
import type * as data from './data/investor360Data';

export type SubOpCode = 'MF' | 'SIF' | 'AIF' | 'PMS';

export type Investor = typeof data.investor;
export type Kpi = (typeof data.kpis)[number];
export type SubOperation = (typeof data.subOperations)[number];
export type ChartData = typeof data.chart;
export type TransactionType = ChartData['transactionTypes']['investment'][number];
export type Folio = (typeof data.folios)[number];
export type Transaction = (typeof data.transactions)[number];
export type CurrentValue = (typeof data.currentValues)[number];
export type PlanColors = typeof data.planColors;
export type Profile = typeof data.profile;
type RawNetwork = typeof data.network;
/** Nodes with flags widened to string[] (some sample nodes have none, which TypeScript reads as never[]). */
export type NetworkNode = Omit<RawNetwork['nodes'][number], 'flags'> & { flags: string[] };
export type Network = Omit<RawNetwork, 'nodes'> & { nodes: NetworkNode[] };
export type InvestorCase = (typeof data.cases)[number];
export type InitiateOption = (typeof data.initiateSubOperations)[number];

/** Which screen opened Investor 360. Sets the Back target, tooltip and breadcrumb. */
export type ArrivedFrom = 'case' | 'search' | 'nameScreening' | 'reports';

/** Name Screening run and World-Check UID, attached to a Profile Screening case started from Name Screening. */
export interface ScreeningContext {
  source: string;
  uid: string;
}

export interface InitiatePayload {
  pan: string;
  subOperations: string[];
  context: ScreeningContext | null;
}

/** { [transactionTypeKey]: selected } */
export type TypeSelection = Record<string, boolean>;
