// World-Check record drawer ("Screening Details"): summary, why this hit matched, tabs or single page, resolution.
import { useState } from 'react';
import { Drawer } from '@/shared/components/Drawer';
import { MATCH_ICON, MATCH_TEXT, RESOLUTION, WC_TYPES } from '../data/constants';
import { ChevronSmall, SuggestionTag, TypeTags } from '../components/bits';
import type { Hit, MatchState, Resolution, ScreeningForm } from '../types';

type TabKey = 'pi' | 'fi' | 'pr' | 'rl' | 'kw';
const TABS: [TabKey, string][] = [['pi', 'Personal Identification'], ['fi', 'Further Information'], ['pr', 'Professional'], ['rl', 'Relationships & Links'], ['kw', 'Keywords']];

export interface RecordDrawerProps {
  hit: Hit | null;
  /** Hit indexes in list order, for prev / next. */
  nav: number[];
  onNavigate: (i: number) => void;
  onClose: () => void;
  subject: { name: string; pan: string; fromJob: boolean };
  form: ScreeningForm;
  resolution: Resolution;
  /** Hide the comparison (opened from a World-Check UID only). */
  uidOnly?: boolean;
  showResolution: boolean;
  onMark: (to: Exclude<Resolution, 'un'>) => void;
  /** Bulk-job context: IPru investor line and Investor 360 button. */
  job?: { ipru: boolean; label: string; onOpen360: () => void } | null;
  onToast: (m: string) => void;
}

const Cmp = ({ st }: { st: MatchState }) => <span className="ns-mc big" data-s={st}>{MATCH_ICON[st]} {MATCH_TEXT[st]}</span>;

export function RecordDrawer({ hit, nav, onNavigate, onClose, subject, form, resolution, uidOnly, showResolution, onMark, job, onToast }: RecordDrawerProps) {
  const [tab, setTab] = useState<TabKey>('pi');
  const [single, setSingle] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});
  if (!hit) return null;
  const pos = nav.indexOf(hit.i);
  const mo: Record<string, MatchState> = Object.fromEntries(hit.mo);
  const srcDob = subject.fromJob ? '' : [form.d, form.m, form.y].filter(Boolean).join('-');
  const srcCit = subject.fromJob ? 'India' : form.cit;
  const cmp: [string, string, string, MatchState][] = [
    ['Name', subject.name, hit.name, mo.Name || 'p'],
    ['Alias', subject.fromJob ? '' : form.alts.join(', '), hit.alias, mo.Alias || 'n'],
    ['Date of Birth', srcDob, hit.dob, mo.DOB || (hit.dob === '—' ? 'u' : 'n')],
    ['Nationality', srcCit, hit.cit, mo.Nationality || (hit.cit === srcCit ? 'y' : 'n')],
    ['PAN / ID', subject.pan, hit.exact ? subject.pan : '', hit.exact ? 'x' : 'n'],
  ];
  const ln = subject.name.replace(/\./g, '').trim().split(/\s+/).slice(-1)[0].toUpperCase();
  const nameParts = hit.name.split(' ');
  const pi: [string, string][] = [
    ['Title', '—'], ['First Name', nameParts.slice(0, -1).join(' ')], ['Last Name', nameParts.slice(-1)[0]], ['Date of Birth', hit.dob],
    ['Age', hit.dob.length > 4 && hit.dob !== '—' ? '**' : '—'], ['Age Date (As of Date)', '23-May-2026'], ['Gender', 'Male'], ['Citizenship', hit.cit.toUpperCase()],
    ['Deceased', '—'], ['Identification', hit.exact ? 'PAN ' + subject.pan : '—'], ['Countries', hit.cit.toUpperCase()], ['Place of Birth', '—'],
  ];
  const further: [string, string][] = [
    ['UN Security Council Consolidated List', 'Listed under resolution 1267 (fictional sample). PRIMARY NAME: ' + hit.name + '. Date of Birth: ' + hit.dob + '. Citizenship: ' + hit.cit + '. Additional information: associated with a designated entity; asset freeze and travel ban apply.'],
    ['OFAC SDN List', 'Mar 2022 – addition. PRIMARY NAME: ' + hit.name + ' (born ' + hit.dob + ').'],
    ['India – MHA UAPA Designated Individuals', 'Notified under Schedule IV (fictional sample). Identifying information: DOB ' + hit.dob + ', nationality ' + hit.cit + '. Statement of reasons available in the source notification.'],
  ];
  const links = ['https://www.un.org/securitycouncil/content/un-sc-consolidated-list', 'https://sanctionssearch.ofac.treas.gov/', 'https://www.mha.gov.in/en/banned-organisations', 'https://www.example-news.in/archive/2019/04/m*******-probe'];
  const individuals: [string, string, string, Hit['types']][] = [['578108', 'A**** ' + ln, 'Associate', ['S', 'SIC', 'PEP']], ['646824', 'N*** ' + ln, 'Spouse', ['PEP']], ['646825', 'K**** ' + ln, 'Son', ['OB', 'SIC']]];
  const companies: [string, string, Hit['types']][] = ([['880211', 'M******* E****** Pvt Ltd', ['SIC']], ['880219', 'N******** H******* FZE', ['S', 'OB']], ['880230', 'P***** A*** T****** LLP', ['RE']]] as [string, string, Hit['types']][]).slice(0, Math.max(0, hit.cc));
  const show = (k: TabKey) => single || tab === k;

  return (
    <Drawer open ariaLabel={'Screening details UID ' + hit.uid} onClose={onClose} width="min(1100px, calc(100vw - 48px))"
      title="Screening Details"
      actions={<>
        <div className="ns-dnav">
          <button type="button" className="ns-dnav-b" aria-label="Previous hit" disabled={pos <= 0} onClick={() => onNavigate(nav[pos - 1])}><ChevronSmall open={false} closedDeg={90} /></button>
          <span className="ns-v">UID:&nbsp;{hit.uid}</span>
          <button type="button" className="ns-dnav-b" aria-label="Next hit" disabled={pos < 0 || pos >= nav.length - 1} onClick={() => onNavigate(nav[pos + 1])}><ChevronSmall open={false} closedDeg={-90} /></button>
          {pos >= 0 && <span className="ns-meta">{pos + 1} of {nav.length}</span>}
        </div>
        <label className="ns-toggle">Single Page
          <button type="button" role="switch" aria-checked={single} className={'ns-switch' + (single ? ' on' : '')} onClick={() => setSingle(!single)}><span /></button>
        </label>
      </>}>
      <div className="card" style={{ gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <span className="h3">{hit.name}</span><span className="ns-meta">World-Check Record</span>
        </div>
        {job && (
          <div className={'ns-jobline' + (job.ipru ? ' ip' : '')}>
            <span>{job.label}</span>
            {job.ipru ? <button type="button" className="btn" onClick={job.onOpen360}>Open Investor 360</button> : <span className="ns-meta">Investor 360 and Profile Screening are not available</span>}
          </div>
        )}
        <div className="ns-meta-grid four">
          {[['Entered Date', '26-Oct-2000'], ['Last Modified Date', '07-Jul-2026'], ['Deleted Date', '—'], ['Category', 'INDIVIDUAL'], ['Sub-Category', hit.sub], ['Entity/Individual', 'Individual'], ['Update Category', 'C4']]
            .map(([k, v]) => <div key={k}><div className="ns-k">{k}</div><div className="ns-v">{v}</div></div>)}
          <div><div className="ns-k">Key Data</div><TypeTags types={hit.types} /></div>
        </div>
      </div>

      {!uidOnly && (
        <section className="card" style={{ gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h3 className="h3">Why This Hit Matched</h3>
            <span className="ns-v">{hit.rule}</span>
            <span className="ns-mi-pct">{hit.str}%</span>
            <SuggestionTag cat={hit.cat}>● {hit.catL}</SuggestionTag>
          </div>
          {hit.note && <div className="ns-note">↺ {hit.note}</div>}
          {hit.mand && <div className="ns-warn">Sanctions hit with a strong identity match: mandatory review and escalation. This investor cannot be closed as "no true match" unless this hit is marked False.</div>}
          <div className="ns-tbl-wrap">
            <table className="tbl"><thead><tr><th>Field</th><th>You Screened</th><th>World-Check Record</th><th>Result</th></tr></thead>
              <tbody>{cmp.map(([f, a, b, st]) => <tr key={f}><td>{f}</td><td>{a || '—'}</td><td>{b || '—'}</td><td><Cmp st={st} /></td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      <div className="card" style={{ gap: 20 }}>
        {!single && (
          <div className="tabs" role="tablist">
            {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={'tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}
          </div>
        )}
        {show('pi') && (
          <div className="ns-sec"><h3 className="h3">Personal Identification</h3>
            <div className="ns-pi">{pi.map(([k, v]) => <div key={k} className="ns-pi-r"><span className="ns-k">{k}</span><span className="ns-v">{v}</span></div>)}</div>
          </div>
        )}
        {show('fi') && (
          <div className="ns-sec"><h3 className="h3">Further Information</h3>
            {further.map(([h, t], i) => {
              const on = !collapsed[i];
              return (
                <div key={h} className="grp" style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="ns-v" style={{ flex: 1 }}>{h}</span>
                    <button type="button" className="ns-acc" aria-expanded={on} aria-label={(on ? 'Collapse ' : 'Expand ') + h} onClick={() => setCollapsed({ ...collapsed, [i]: on })}><ChevronSmall open={on} /></button>
                  </div>
                  {on && <p className="sub" style={{ marginTop: 8 }}>{t}</p>}
                </div>
              );
            })}
          </div>
        )}
        {show('pr') && (
          <div className="ns-sec"><h3 className="h3">Professional</h3>
            <table className="tbl"><thead><tr><th>Position</th><th>Organisation</th><th>From</th><th>To</th></tr></thead>
              <tbody><tr><td>Member</td><td>State Legislative Assembly (sample)</td><td>2011</td><td>2016</td></tr><tr><td>Director</td><td>M******* E****** Pvt Ltd (sample)</td><td>2014</td><td>Present</td></tr></tbody>
            </table>
          </div>
        )}
        {show('rl') && (
          <div className="ns-sec">
            <h3 className="h3">External Sources</h3>
            <table className="tbl"><thead><tr><th>Source Link</th><th style={{ width: 100 }}>Action</th></tr></thead>
              <tbody>{links.map((u) => <tr key={u}><td>{u}</td><td><button type="button" className="lnk" onClick={() => onToast('Opens the source in a new tab (external link).')}>Open</button></td></tr>)}</tbody>
            </table>
            <h3 className="h3">Connections to Individuals</h3>
            {hit.ci > 0 ? (
              <table className="tbl"><thead><tr><th>UID</th><th>Name</th><th>Connection</th><th>Type</th><th>Category</th></tr></thead>
                <tbody>{individuals.map(([uid, n, rel, ty]) => <tr key={uid}><td><button type="button" className="lnk" onClick={() => onToast('Opens World-Check record ' + uid + '.')}>{uid}</button></td><td>{n}</td><td>{rel}</td><td><TypeTags types={ty} /></td><td>INDIVIDUAL</td></tr>)}</tbody>
              </table>
            ) : <div className="ns-meta">Not found · no connected individuals on this record</div>}
            <h3 className="h3">Associated Companies</h3>
            {companies.length ? (
              <table className="tbl"><thead><tr><th>UID</th><th>Name</th><th>Type</th><th>Category</th></tr></thead>
                <tbody>{companies.map(([uid, n, ty]) => <tr key={uid}><td><button type="button" className="lnk" onClick={() => onToast('Opens World-Check record ' + uid + '.')}>{uid}</button></td><td>{n}</td><td><TypeTags types={ty} /></td><td>ENTITY</td></tr>)}</tbody>
              </table>
            ) : <div className="ns-meta">Not found · no associated companies on this record</div>}
          </div>
        )}
        {show('kw') && (
          <div className="ns-sec"><h3 className="h3">Keywords</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{hit.types.map((k) => WC_TYPES[k]).concat(['Asset Freeze', 'India']).map((t) => <span key={t} className="tag">{t}</span>)}</div>
          </div>
        )}
      </div>

      {showResolution && !uidOnly && (
        <div className="ns-dfoot">
          <span className="ns-k">Resolution*</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['pos', 'poss', 'fal'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={resolution === k} className="ns-mark"
                style={resolution === k ? { borderColor: RESOLUTION[k][1], color: RESOLUTION[k][1], background: RESOLUTION[k][2] } : undefined}
                onClick={() => onMark(k)}>{RESOLUTION[k][0]}</button>
            ))}
          </div>
          <span style={{ flex: 1 }} />
          <button type="button" className="btn" onClick={() => (pos >= 0 && pos < nav.length - 1 ? onNavigate(nav[pos + 1]) : onToast('This is the last hit in the list.'))}>Next Hit ›</button>
        </div>
      )}
    </Drawer>
  );
}
