// Investor history PDF: A4 preview with Download PDF (browser print, only the report pages are printed).
// Page 1: investor details. Then one continuous timeline: per transaction a summary, System Analysis first, then every round.
// In production the server should render this file; the layout and print CSS are ready for that.
import { useEffect } from 'react';
import logo from '@/assets/nirikshan-logo.png';
import { CASE_STATUS_COLORS, KIND_STYLE, dfmt, inr, plural, profileOf, remarkOf, reportLabel, reworksOf, statusColors, systemAnalysisOf, transactionsOf } from '../logic/reports';
import type { Step, Tone } from '../types';
import { LevelTag } from './HistorySteps';
import { DownloadArrow, FlagIcon, InfoIcon, PdfFileIcon, ReworkIcon, WarnIcon } from './icons';

const TONE: Record<Tone, [string, string, string]> = { r: ['#b3261e', '#fff2f2', '#f5c2c0'], g: ['#1e7a4c', '#f0fdf4', '#b5eac5'], a: ['#b4500a', '#fff8f6', '#fbd5b5'], n: ['#0a192f', '#f5f6fa', '#e5e8eb'] };
const DOT: Record<string, string> = { Rework: '#b3261e', Approved: '#1e7a4c', System: '#053c6d', Remark: '#4f6dd0', Committee: '#4f6dd0' };
const GLYPH: Partial<Record<Step['kind'], string>> = { Approved: '✓', Submitted: '↑', Remark: 'i', Committee: 'C' };

const Chip = ({ t, children }: { t: Tone; children: React.ReactNode }) => (
  <span className="pdf-chip" style={{ color: TONE[t][0], background: TONE[t][1], borderColor: TONE[t][2] }}>{children}</span>
);
const Dot = ({ kind, children }: { kind: string; children: React.ReactNode }) => (
  <span className="pdf-dot" style={{ background: DOT[kind] ?? '#9aa7ba', boxShadow: '0 0 0 1px ' + (DOT[kind] ?? '#9aa7ba') }}>{children}</span>
);
const Kv = ({ rows }: { rows: [string, string, string?][] }) => (
  <>{rows.map(([k, v, m]) => <div key={k}><div className="pdf-l">{k}</div><div className="pdf-v">{v}{m ? <span className="pdf-more">{m}</span> : null}</div></div>)}</>
);
const Foot = ({ pan }: { pan: string }) => (
  <div className="pdf-foot"><span>Nirikshan · ICICI Prudential AMC · Investor AML History</span><span>Confidential · For internal AML use only</span><span>PAN {pan}</span></div>
);

export function HistoryPdf({ pan, onClose, generatedBy }: { pan: string | null; onClose: () => void; generatedBy: string }) {
  useEffect(() => {
    if (!pan) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pan, onClose]);
  if (!pan) return null;
  const rows = transactionsOf(pan);
  if (!rows.length) return null;
  const P = profileOf(pan, rows);
  const now = new Date();
  const stamp = dfmt(now.toISOString().slice(0, 10)) + ', ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  const key = pan.replace(/\W/g, '');
  const file = 'Nirikshan_History_' + key + '.pdf';
  const repId = 'NRK-HIS-' + key + '-' + now.toISOString().slice(0, 10).replace(/-/g, '');
  const tiles: [string, number, Tone][] = [
    ['Transactions', rows.length, 'n'], ['Alerts', rows.reduce((a, r) => a + r.alerts.length, 0), 'n'], ['Review Rounds', rows.reduce((a, r) => a + r.rounds.length, 0), 'n'],
    ['Reworks', rows.reduce((a, r) => a + reworksOf(r), 0), 'r'], ['Open Cases', rows.filter((r) => /Under Review/i.test(r.status)).length, 'a'],
  ];
  const print = () => { const t = document.title; document.title = file.replace(/\.pdf$/, ''); try { window.print(); } finally { document.title = t; } };

  return (
    <div id="nk-pdf" role="dialog" aria-modal="true" aria-label="History PDF preview">
      <div className="pdf-bar">
        <PdfFileIcon color="#ef7f1a" size={24} arrow={false} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 800 }}>{file}</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#c9ccd1' }}>A4 · Page 1 investor details, then the history timeline</div>
        </div>
        <span style={{ flex: 1 }} />
        <button type="button" className="pdf-dl" onClick={print}><DownloadArrow color="#fff" />Download PDF</button>
        <button type="button" className="pdf-close" onClick={onClose}>✕ Close</button>
      </div>

      <div className="pdf-scroll">
        {/* ---------------- page 1: investor details */}
        <article className="pdf-sheet" aria-label="Investor details">
          <header style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src={logo} alt="Nirikshan" style={{ width: 96, height: 'auto', display: 'block' }} />
            <span style={{ flex: 1 }} />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 16, fontWeight: 900 }}>Investor AML History Report</div>
              <div className="pdf-meta" style={{ marginTop: 2 }}>Report {repId} · Generated {stamp} · {generatedBy}</div>
            </div>
          </header>
          <div className="pdf-rule" />
          {P.part && <div className="pdf-proto">Prototype: the full profile is filled for one sample investor only. Other investors show the fields this sample data holds.</div>}

          <section className="pdf-avoid pdf-id">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="pdf-av">{P.ini}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 17, fontWeight: 900, lineHeight: 1.2 }}>{P.name}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                  <span className="pdf-chip" style={{ color: '#053c6d', background: '#fff', borderColor: '#c7d2e6', fontWeight: 800 }}>PAN {pan}</span>
                  <span className="pdf-chip" style={{ color: '#0a192f', background: '#fff', borderColor: '#e5e8eb' }}>{P.type}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {tiles.map(([l, n, t]) => (
                  <div key={l} className="pdf-tile">
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 15, fontWeight: 900, lineHeight: 1, color: t === 'n' ? '#0a192f' : TONE[t][0] }}>{n}</span>
                      {l === 'Reworks' && <ReworkIcon size={10} />}
                    </span>
                    <div className="pdf-l" style={{ fontSize: 8, marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="pdf-g4"><Kv rows={[['Investor Since', P.since], ['Entities', P.ents], ['Sub-Operations', P.subs], ['Customer ID', P.cid]]} /></div>
          </section>

          <section className="pdf-avoid pdf-sec">
            <h2 className="pdf-h"><span className="pdf-n">01</span>Risk Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,1fr)', gap: 12, alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {P.hl.length > 0 && (
                  <div className="pdf-row"><span className="pdf-row-l"><WarnIcon /><span>Investor Risk Highlights</span></span>
                    {P.hl.map((h) => <span key={h} className="pdf-chip" style={{ color: '#b3261e', background: 'rgba(255,235,238,.6)', borderColor: 'transparent', fontWeight: 800 }}><FlagIcon color="#b3261e" size={10} />{h}</span>)}
                  </div>
                )}
                <div className="pdf-row"><span className="pdf-row-l"><InfoIcon /><span>Compliance &amp; Risk Status</span></span>
                  {P.comp.map(([k, v, t]) => <Chip key={k} t={t}><span style={{ fontWeight: 600 }}>{k}:</span><b>{v}</b></Chip>)}
                </div>
                {P.pf.length > 0 && (
                  <div className="pdf-row"><span className="pdf-row-l"><FlagIcon /><span>Profile Flags</span></span>
                    {P.pf.map(([k, v, t]) => <Chip key={k} t={t}><span style={{ fontWeight: 600 }}>{k}:</span><b>{v}</b></Chip>)}
                  </div>
                )}
                <div className="pdf-box" style={{ display: 'flex', gap: 10 }}>
                  <div style={{ flex: 1, textAlign: 'center' }}><div className="pdf-l">Transaction Risk</div><div style={{ fontSize: 18, fontWeight: 900, color: '#b4500a' }}>{P.txnScore}</div><div className="pdf-meta">At time of alert · {P.txnRisk}</div></div>
                  <div style={{ width: 1, background: '#eef0f2' }} />
                  <div style={{ flex: 1, textAlign: 'center' }}><div className="pdf-l">Profile Risk</div><div style={{ fontSize: 18, fontWeight: 900, color: '#b3261e' }}>{P.score}<span style={{ fontSize: 9, color: '#5c6e89' }}> / 4</span></div><div className="pdf-meta">Current · {P.risk}</div></div>
                </div>
              </div>
              {P.factors.length > 0 && (
                <table className="pdf-t">
                  <thead><tr><th>Risk Factor</th><th>Weight</th><th style={{ textAlign: 'right' }}>Contribution</th></tr></thead>
                  <tbody>{P.factors.map(([f, w, c]) => <tr key={f}><td>{f}</td><td style={{ color: '#5c6e89' }}>{w}</td><td style={{ textAlign: 'right', fontWeight: 800, color: '#b3261e' }}>{c}</td></tr>)}</tbody>
                </table>
              )}
            </div>
          </section>

          <section className="pdf-avoid pdf-sec"><h2 className="pdf-h"><span className="pdf-n">02</span>Personal Details</h2><div className="pdf-g4"><Kv rows={P.personal} /></div></section>
          <div className="pdf-g2" style={{ alignItems: 'start' }}>
            <section className="pdf-avoid pdf-sec"><h2 className="pdf-h"><span className="pdf-n">03</span>Contact Details</h2>
              {P.contact.length > 0 ? <div className="pdf-g2"><Kv rows={P.contact} /></div> : <div className="pdf-meta">Not in this sample.</div>}
            </section>
            <section className="pdf-avoid pdf-sec"><h2 className="pdf-h"><span className="pdf-n">04</span>Bank Accounts</h2>
              <table className="pdf-t">
                <thead><tr><th>Bank</th><th>Account No.</th><th>IFSC</th><th>Note</th></tr></thead>
                <tbody>{P.banks.map(([b, a, i, n]) => <tr key={b + a}><td style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{b}</td><td>{a}</td><td>{i}</td><td style={{ color: '#5c6e89' }}>{n || '—'}</td></tr>)}</tbody>
              </table>
            </section>
          </div>
          {P.kyc.length > 0 && <section className="pdf-avoid pdf-sec"><h2 className="pdf-h"><span className="pdf-n">05</span>KYC Status</h2><div className="pdf-g4"><Kv rows={P.kyc} /></div></section>}
          <Foot pan={pan} />
        </article>

        {/* ---------------- pages 2+: history timeline */}
        <article className="pdf-sheet" aria-label="History timeline">
          <header style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 8, borderBottom: '1px solid #eef0f2' }}>
            <img src={logo} alt="" style={{ width: 24, height: 'auto', display: 'block' }} />
            <span style={{ fontSize: 11, fontWeight: 800 }}>History Timeline</span><span style={{ flex: 1 }} />
            <span className="pdf-meta">{P.name} · PAN {pan}</span>
          </header>
          <div className="pdf-meta" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {([['#053c6d', 'System'], ['#9aa7ba', 'Submitted'], ['#b3261e', 'Rework'], ['#1e7a4c', 'Approved'], ['#4f6dd0', 'Remark / Committee']] as [string, string][]).map(([c, l]) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />{l}</span>
            ))}
          </div>

          {rows.map((r, ti) => {
            const sy = systemAnalysisOf(r), sus = /^Suspicious/.test(sy.concl), st = statusColors(r.status);
            const first = r.rounds[0]?.steps[0] ? r.rounds[0].steps[0].dt.split(',')[0] : dfmt(r.iso);
            const bankParts = r.bank.split('••');
            return (
              <section key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="pdf-avoid pdf-txn">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="pdf-n">T{ti + 1}</span><b style={{ fontSize: 13, fontWeight: 900 }}>{r.kind} · {inr(r.amt)}</b>
                    <span className="pdf-meta" style={{ fontWeight: 600 }}>{dfmt(r.iso)}</span><span style={{ flex: 1 }} />
                    <span className="pdf-status" style={{ color: st[0], background: st[1] }}>{r.status}</span>
                  </div>
                  <div className="pdf-g6">
                    {([['Folio', r.folio], ['Scheme', r.scheme], ['Broker', r.broker], ['Bank Account', bankParts[0].trim() + ' · ********' + (bankParts[1] || '')], ['Report', reportLabel(r.type)], ['Risk Rating', r.risk]] as [string, string][]).map(([k, v]) => (
                      <div key={k}><div className="pdf-l" style={{ fontSize: 8.5 }}>{k}</div><div style={{ fontSize: 10.5, fontWeight: 700, marginTop: 1, overflowWrap: 'anywhere' }}>{v}</div></div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className="pdf-l">Alerts</span>
                    {r.alerts.map((a) => <span key={a[2]} className="pdf-alert"><b style={{ color: '#053c6d' }}>{a[0]}</b>{a[1]}<span style={{ color: '#5c6e89' }}>· {a[2]} · {a[3]}</span></span>)}
                  </div>
                </div>
                <div className="pdf-l" style={{ margin: '2px 0 0 26px' }}>History Chain · {plural(r.rounds.length, 'round')} · {plural(reworksOf(r), 'rework')}</div>

                <div className="pdf-tl pdf-avoid">
                  <div className="pdf-rail"><Dot kind="System">S</Dot><i /></div>
                  <div className="pdf-card" style={{ borderColor: '#c7d2e6', background: '#f8faff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 9.5, fontWeight: 800, padding: '1px 7px', borderRadius: 999, color: '#fff', background: '#053c6d' }}>System Analysis</span>
                      <b style={{ fontSize: 11, fontWeight: 800 }}>Rule Engine · Nirikshan</b>
                      {r.alerts.map((a) => <span key={a[2]} style={{ fontSize: 9.5, fontWeight: 800, padding: '0 6px', borderRadius: 4, color: '#053c6d', background: 'rgba(0,114,199,.08)' }}>{a[0]}</span>)}
                      <span style={{ flex: 1 }} /><span className="pdf-meta" style={{ whiteSpace: 'nowrap' }}>{first}, 09:15</span>
                    </div>
                    <div className="pdf-txt"><b style={{ color: '#0a192f' }}>About rule:</b> {sy.rl}</div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}><span style={{ flex: 'none' }}><Chip t={sus ? 'r' : 'g'}>{sy.concl}</Chip></span><span className="pdf-txt" style={{ color: '#0a192f' }}>{sy.c}</span></div>
                  </div>
                </div>

                {r.rounds.map((g, gi) => (
                  <div key={g.l}>
                    <div className="pdf-meta pdf-round-h"><span className="pdf-round-l">{g.l}</span><LevelTag lv={g.lv} /><span>{g.why}</span></div>
                    {g.steps.map((s, si) => {
                      const x = remarkOf(r.id, gi, si, s), [kc, kb, kd] = KIND_STYLE[s.kind];
                      const members = s.members ?? [], nA = members.filter((m) => m[1] === 'Approved').length, passed = nA > members.length / 2;
                      const csC = x ? CASE_STATUS_COLORS[x[0]] ?? ['#334155', '#f5f5f5'] : null;
                      return (
                        <div key={si} className="pdf-tl pdf-avoid">
                          <div className="pdf-rail"><Dot kind={s.kind}>{s.kind === 'Rework' ? <ReworkIcon size={10} color="#fff" /> : GLYPH[s.kind]}</Dot><i /></div>
                          <div className="pdf-card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <span className="pdf-kind" style={{ color: kc, background: kb, borderColor: kd }}>{s.kind === 'Rework' && <ReworkIcon size={9} />}{s.kind}</span>
                              <b style={{ fontSize: 11, fontWeight: 800 }}>{s.persona} · {s.name}</b><span className="pdf-meta" style={{ fontWeight: 600 }}>{s.ref}</span>
                              <span style={{ flex: 1 }} /><span className="pdf-meta" style={{ whiteSpace: 'nowrap' }}>{s.dt}</span>
                            </div>
                            {s.scope && <div style={{ color: '#b3261e', fontSize: 10, fontWeight: 700 }}>↩ {s.scope}</div>}
                            {x && csC && (
                              <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                                  <span className="pdf-l">Case Status</span><span className="pdf-kind" style={{ color: csC[0], background: csC[1], borderColor: 'transparent' }}>{x[0]}</span>
                                  <span className="pdf-l" style={{ marginLeft: 6 }}>Flags</span>
                                  {(x[1].length ? x[1] : ['None']).map((f) => <span key={f} className="pdf-flag">{f}</span>)}
                                </div>
                                <div className="pdf-txt">{x[2]}</div>
                              </>
                            )}
                            {!x && !s.members && <div className="pdf-txt">{s.remark}</div>}
                            {s.members && (
                              <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                  <Chip t={passed ? 'g' : 'r'}>Committee Outcome: {passed ? 'Approved' : 'Not Approved'}</Chip>
                                  <span className="pdf-meta" style={{ fontWeight: 600 }}>{nA} of {members.length} approved{members.length - nA ? ' · ' + (members.length - nA) + ' not approved' : ''}</span>
                                </div>
                                {members.map((m) => (
                                  <div key={m[0]} className="pdf-txt"><b style={{ color: '#0a192f' }}>{m[0]}</b> <Chip t={m[1] === 'Approved' ? 'g' : 'r'}>{m[1]}</Chip> <span className="pdf-meta" style={{ fontWeight: 600 }}>{m[2]}</span> — {m[3]}</div>
                                ))}
                              </>
                            )}
                            {s.batch && <div style={{ color: '#4f6dd0', fontSize: 10, fontWeight: 700 }}>⇢ {s.batch}</div>}
                            {s.ch.length > 0 && (
                              <div className="pdf-txt" style={{ background: '#fafbfc', borderRadius: 6, padding: '4px 8px' }}>
                                <span className="pdf-l">Changed</span>{' '}
                                {s.ch.map((c) => <span key={c[0]} style={{ marginRight: 10 }}><b style={{ color: '#0a192f' }}>{c[0]}:</b> <span style={{ color: '#9aa7ba', textDecoration: 'line-through' }}>{c[1]}</span> → <span style={{ color: '#0a192f', fontWeight: 700 }}>{c[2]}</span></span>)}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
                {!r.rounds.length && <div className="pdf-txt pdf-none">No rework on this transaction. The case was decided at the first review.</div>}
              </section>
            );
          })}
          <Foot pan={pan} />
        </article>
      </div>
    </div>
  );
}
