// Records of a World-Check sync file with the reverse-screening result. Same columns as bulk results (Call 7).
// Used on the sync records page. Every UID opens the World-Check record in the side drawer.
import { Fragment, useState } from 'react';
import { ChevronSmall, MatchInfo, Pill, Two, TypeTags } from './bits';
import type { SyncRecord } from '../types';

export interface SyncRecordsTableProps {
  records: SyncRecord[];
  runLabel: string;
  onToast: (m: string) => void;
  onOpen360: (src: string, uid: string) => void;
  onNotInvestor: (name: string, pan: string) => void;
  /** Open the World-Check record drawer for a UID (parent row or expanded child). */
  onOpenUid: (uid: string) => void;
}

const CASE_LABEL = { case: '#032b50', run: '#9a4a06', queue: '#5c6e89', none: '#1e7a4c' } as const;

export function SyncRecordsTable({ records, runLabel, onToast, onOpen360, onNotInvestor, onOpenUid }: SyncRecordsTableProps) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <div className="ns-tbl-wrap">
      <table className="tbl ns-tbl">
        <thead>
          <tr>
            <th style={{ width: 48 }}><span className="sr-only">Expand</span></th>
            <th>UID</th><th>Investor Name</th><th>Result</th><th>IPru Investor</th><th>Profile Screening</th><th>Match</th><th>Hits</th><th>Place and Date of Birth</th><th>Type</th>
          </tr>
        </thead>
        <tbody>
          {records.map((x) => {
            const isOpen = x.kind === 'multi' && !!open[x.key];
            const caseL = x.caseState === 'case' ? 'Case ' + x.caseId : x.caseState === 'run' ? 'Screening in Progress' : x.caseState === 'queue' ? 'In Queue · Priority' : x.caseState === 'none' ? 'Screened · No Alert' : '';
            return (
              <Fragment key={x.key}>
                <tr className={isOpen ? 'open' : undefined}>
                  <td>
                    {x.kind === 'multi' && (
                      <button type="button" className="ns-acc" aria-expanded={isOpen} aria-label={(isOpen ? 'Collapse ' : 'Expand ') + x.n}
                        onClick={() => setOpen({ ...open, [x.key]: !isOpen })}><ChevronSmall open={isOpen} closedDeg={-90} openDeg={0} /></button>
                    )}
                  </td>
                  <td><button type="button" className="lnk" title="Open World-Check record" onClick={() => onOpenUid(x.uid)}>{x.uid}</button></td>
                  <td>
                    <div className="ns-v">{x.n}</div>
                    {x.kind === 'single' && (
                      <button type="button" className="lnk ns-pan" onClick={() => (x.ipru ? onOpen360('WC sync ' + runLabel, x.uid) : onNotInvestor(x.n, x.pan))}>PAN: {x.pan}</button>
                    )}
                  </td>
                  <td>{x.kind === 'single' ? <Pill color="#b3261e" bg="#fff2f2">Exact Match</Pill> : x.kind === 'multi' ? <Pill color="#9a4a06" bg="#fff4e5">Multiple Hits</Pill> : <Pill color="#1e7a4c" bg="#edf4f1">No Match</Pill>}</td>
                  <td>{x.kind === 'single' ? (x.ipru ? <Pill color="#1e7a4c" bg="#edf4f1">Yes</Pill> : <Pill color="#5c6e89" bg="#f5f5f5">No</Pill>) : <span className="ns-dim">{x.kind === 'multi' ? 'No PAN' : '—'}</span>}</td>
                  <td>
                    {x.caseState === 'case' ? (
                      <button type="button" className="lnk" onClick={() => onToast('Opens profile screening case ' + x.caseId + ' (raised automatically by the system).')}>{caseL}</button>
                    ) : x.caseState ? (
                      <span className="ns-cs" style={{ color: CASE_LABEL[x.caseState] }}
                        title={x.caseState === 'run' ? 'The rule engine is screening this investor now. No need to upload or initiate again.' : x.caseState === 'queue' ? 'Waiting in the priority queue (World-Check sync and LEA uploads go first). No need to upload or initiate again.' : undefined}>
                        {x.caseState === 'run' && <span className="ns-live" aria-hidden="true" />}{caseL}
                      </span>
                    ) : <span className="ns-dim">—</span>}
                  </td>
                  <td>
                    {x.pct ? (
                      <MatchInfo pct={x.pct} rule={x.rule} params={x.why} label={'Matching criteria for UID ' + x.uid}
                        extra={<>
                          <span className="ns-mi-x">Change in This Sync: <b>{x.change}</b></span>
                          {x.note && <span className="ns-mi-x">{x.note}</span>}
                          <span className="ns-mi-src">Source: World-Check file remarks</span>
                        </>} />
                    ) : null}
                  </td>
                  <td><Two a={x.hits + (x.hits === 1 ? ' hit' : ' hits')} b={x.kind === 'single' ? '1 record' : x.kind === 'multi' ? x.hits + ' records' : 'No Record Found'} /></td>
                  <td><Two a={x.dob} b={x.pob} /></td>
                  <td><TypeTags types={x.types} /></td>
                </tr>
                {isOpen && x.kids.map((k) => (
                  <tr key={k.uid} className="ns-kid">
                    <td />
                    <td><button type="button" className="lnk" title="Open World-Check record" onClick={() => onOpenUid(k.uid)}>{k.uid}</button></td>
                    <td><div className="ns-v">{k.n}</div></td>
                    <td><Pill color="#9a4a06" bg="#fff4e5">Possible Match</Pill></td>
                    <td><span className="ns-dim">No PAN</span></td>
                    <td><span className="ns-dim">—</span></td>
                    <td><MatchInfo pct={k.pct} rule={k.rule} params={k.why} label={'Matching criteria for UID ' + k.uid} /></td>
                    <td><div className="ns-v">1 hit</div></td>
                    <td><Two a={k.dob} b={k.pob} /></td>
                    <td><TypeTags types={k.types} /></td>
                  </tr>
                ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
