// Resolution reviews (Call 8): maker / checker submit → reviewer approves or returns → audit report unlocks.
import type { ReviewBatch } from '../types';

const SEED: ReviewBatch[] = [
  { k: 'x31', id: 'RV-2026-071', src: 'NS-2026-00398 · S**** K******', by: 'P**** S***** (Maker)', at: '22-Dec-2026 16:10', n: 12, cnt: { pos: 0, poss: 1, fal: 11 }, out: 'Close · No True Match', rem: 'All 11 false hits differ on DOB and nationality; 1 possible kept for watchlist review.', st: 'sub' },
  { k: 'x29', id: 'RV-2026-069', src: 'JOB-2026-112 · PMS_Dec_Batch.xlsx', by: 'A*** K**** (Checker)', at: '21-Dec-2026 11:05', n: 148, cnt: { pos: 2, poss: 3, fal: 143 }, out: 'Create Profile Screening Case', rem: '2 positives are existing PMS investors; PS cases requested.', st: 'appr', rat: '21-Dec-2026 17:40', rrem: 'Checked the 2 positives against KYC. Approved.' },
  { k: 'x27', id: 'RV-2026-067', src: 'NS-2026-00371 · I**** Q******', by: 'P**** S***** (Maker)', at: '19-Dec-2026 12:20', n: 6, cnt: { pos: 0, poss: 0, fal: 6 }, out: 'Close · No True Match', rem: 'No match on PAN.', st: 'ret', rat: '19-Dec-2026 15:02', rrem: 'World-Check has no PAN for this record, so “PAN didn’t match” is not a valid reason. Recheck DOB and place of birth.' },
];
const NAMES = ['K***** J****', 'A***** N***', 'G***** T****** LLP', 'PMS_Nov_Batch.xlsx', 'M**** I***', 'H******* K***', 'Employees_Q4.xlsx', 'A**** D*******', 'V***** S**** R******', 'LEA_Notice_118.xlsx', 'S***** G****', 'S**** A******', 'AIF_Investors_Dec.xlsx', 'I**** S*****', 'D***** S*****', 'Nov_Redemptions.xlsx', 'R***** B*******', 'F***** Q******', 'L* W**', 'O*** H*****'];
const BY = ['P**** S***** (Maker)', 'A*** K**** (Checker)', 'B****** (Maker)', 'J***** (Maker)'];
const RETURN_REMARKS = [
  'Two false hits cite only “name differs”; add the DOB or nationality that rules them out.',
  'The possible match needs the place-of-birth check noted before it can be closed.',
  'Remarks are copied across 40 rows; give a reason per hit or per reason group.',
];
const p2 = (n: number) => String(n).padStart(2, '0');

/** 47 seeded batches, newest first. */
export const SEED_REVIEWS: ReviewBatch[] = SEED.concat(
  Array.from({ length: 44 }, (_, j) => NAMES[j % NAMES.length]).map((n, j): ReviewBatch => {
    const bulk = /\.xlsx$/.test(n), h = bulk ? 40 + ((j * 37) % 180) : 3 + (j * 5) % 14, pos = bulk ? j % 3 : j % 5 === 0 ? 1 : 0, poss = (j * 3) % 4;
    const st = j % 5 === 2 ? 'ret' : j % 4 === 0 ? 'sub' : 'appr', old = j > 25;
    const dd = p2(old ? 30 - Math.floor((j - 26) / 2) : 20 - Math.floor(j / 2)), mon = old ? 'Nov' : 'Dec', tm = p2(9 + (j * 3) % 8) + ':' + p2((j * 17) % 60);
    return {
      k: 'g' + j, id: 'RV-2026-0' + p2(66 - j), src: (bulk ? 'JOB-2026-' + (111 - j) : 'NS-2026-00' + (370 - j * 4)) + ' · ' + n, by: BY[j % 4], at: dd + '-' + mon + '-2026 ' + tm,
      n: h, cnt: { pos, poss, fal: Math.max(0, h - pos - poss) },
      out: pos ? 'Create Profile Screening Case' : 'Close · No True Match',
      rem: pos ? pos + ' positive' + (pos > 1 ? 's are' : ' is an') + ' existing investor' + (pos > 1 ? 's' : '') + '; PS case requested.' : 'All hits ruled out on DOB, nationality or place of birth.',
      st, rat: st === 'sub' ? '' : dd + '-' + mon + '-2026 ' + p2(13 + (j % 5)) + ':' + p2((j * 7) % 60),
      rrem: st === 'ret' ? RETURN_REMARKS[j % 3] : st === 'appr' ? 'Checked a sample against KYC and World-Check. Approved.' : '',
    };
  }),
);
