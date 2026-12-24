// Bulk job JOB-2026-118 (Investor_Screening_Oct.xlsx): the 11 sample rows shown in the prototype.
import type { HistoryRow, JobRow } from '../types';

export const JOB_ROWS: JobRow[] = [
  ['R***** K. M*******', 'ABCP*****K', 'ex', 9, 12, 100, ['S', 'LE', 'PEP']],
  ['S**** A******', 'TRCP*****R', 'ex', 4, 6, 100, ['PEP']],
  ['I**** S*****', 'BQWP*****L', 'ex', 3, 5, 100, ['LE', 'SIC']],
  ['A**** D*******', 'AJKP*****M', 'pr', 7, 15, 95, ['PEP', 'SIC']],
  ['V***** S**** R******', '', 'pr', 12, 40, 90, ['LE']],
  ['F***** Q******', 'CKLP*****A', 'pr', 5, 9, 95, ['S', 'OB']],
  ['M**** I***', 'DPLP*****C', 'pr', 3, 8, 70, ['RE']],
  ['H******* K***', '', 'pr', 2, 11, 60, ['SIC']],
  ['A***** N***', 'EOPP*****Q', 'no', 0, 3, 0, []],
  ['K***** J****', 'FRTP*****H', 'no', 0, 0, 0, []],
  ['S***** G****', 'GHTP*****K', 'no', 0, 2, 0, []],
];

/** Is the exact-match PAN in the IPru investor database (Call 6)? */
export const IN_IPRU: Record<number, boolean> = { 0: true, 1: false, 2: true };

export type JobFilter = 'all' | 'ex' | 'ip' | 'pr' | 'no';
export const JOB_TILES: [JobFilter, string, string, string, string][] = [
  ['all', 'All Names', '100', '98 valid rows screened', '#0a192f'],
  ['ex', 'Exact Match', '3', 'Only 1 record with the name', '#b3261e'],
  ['ip', 'IPru Investor', '2', 'Exact match · PAN in IPru investor DB', '#032b50'],
  ['pr', 'Multiple Hits', '19', 'Several records share the name', '#dc6009'],
  ['no', 'No Match', '78', 'No record at or above 50%', '#1e7a4c'],
];
export const JOB_RESULT: Record<JobRow[2], [string, string, string]> = {
  ex: ['Exact Match', '#b3261e', '#fff2f2'], pr: ['Multiple Hits', '#9a4a06', '#fff4e5'], no: ['No Match', '#1e7a4c', '#edf4f1'],
};
export const JOB_SHOWING: Record<JobFilter, string> = {
  all: 'Showing 11 of 100 names', ex: 'Showing 3 of 3', ip: 'Showing 2 of 2', pr: 'Showing 5 of 19 names', no: 'Showing 3 of 78 names',
};

/** Screening history (View All). */
export const HISTORY: HistoryRow[] = ([
  ['NS-2026-00412', 'R***** K. M*******', 'Single', 12, 1, 0, 'P**** S*****', 0, '10:42', 'hits'],
  ['JOB-2026-118', 'Investor_Screening_Oct.xlsx', 'Bulk', 100, 3, 19, 'P**** S*****', 0, '09:15', 'job'],
  ['NS-2026-00409', 'M**** I***', 'Single', 8, 0, 0, 'A*****', 1, '17:20', ''],
  ['NS-2026-00405', 'G***** T****** LLP', 'Single', 3, 0, 0, 'P**** S*****', 1, '11:05', ''],
  ['JOB-2026-117', 'Nov_Redemptions.xlsx', 'Bulk', 240, 6, 41, 'B******', 2, '15:48', ''],
  ['NS-2026-00401', 'I**** S*****', 'Single', 5, 1, 0, 'J*****', 3, '12:30', ''],
  ['NS-2026-00398', 'S**** A******', 'Single', 1, 1, 0, 'P**** S*****', 4, '10:10', ''],
  ['NS-2026-00391', 'K***** J****', 'Single', 0, 0, 0, 'K*******', 5, '16:02', ''],
  ['JOB-2026-116', 'New_Clients_Week49.xlsx', 'Bulk', 58, 0, 7, 'A*****', 6, '09:40', ''],
  ['NS-2026-00384', 'V***** S**** R******', 'Single', 40, 0, 0, 'P**** S*****', 8, '14:15', ''],
  ['NS-2026-00377', 'H******* K***', 'Single', 11, 0, 0, 'B******', 11, '11:55', ''],
  ['JOB-2026-115', 'Employees_Annual.xlsx', 'Bulk', 4012, 2, 186, 'J*****', 14, '10:00', ''],
  ['NS-2026-00369', 'F***** Q******', 'Single', 9, 1, 0, 'K*******', 18, '13:22', ''],
  ['NS-2026-00360', 'A***** N***', 'Single', 3, 0, 0, 'P**** S*****', 23, '15:31', ''],
  ['JOB-2026-114', 'Reverse_Screening_Nov.xlsx', 'Bulk', 1260, 4, 52, 'A*****', 27, '08:50', ''],
  ['NS-2026-00352', 'S***** G****', 'Single', 2, 0, 0, 'J*****', 34, '12:12', ''],
] as const).map(([id, n, type, result, exact, multiple, by, daysAgo, time, opens]) => ({ id, n, type, result, exact, multiple, by, daysAgo, time, opens }));
