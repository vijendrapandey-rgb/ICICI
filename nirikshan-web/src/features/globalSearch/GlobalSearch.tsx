// Global Search: the header search box and its panel.
//
// Flow: type a detail → pick its type (Enter or two spaces) → it becomes a chip → add up to 5 → confirm → results.
// A single exact ID (full PAN, full case ID, 10-digit folio) skips the confirm step.
// Weak details alone (city, PIN, gender, birth year, age range) never search: they need a name or an ID.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from '@/shared/components/icons';
import { Toast } from '@/shared/components/ui';
import { ChipView, XSmall } from './components/ChipView';
import { ResultRow } from './components/ResultRow';
import { MAX_CHIPS, TYPE_LABEL, classify, formatValue, isUnique } from './logic/classify';
import { needsAnchor, noResultReasons, runSearch, signature } from './logic/search';
import type { Chip, DetailType, RecentSearch, SearchInvestor, SearchState } from './types';
import './styles/globalSearch.css';

export interface GlobalSearchProps {
  /** A result was opened. The prototype always opens the sample investor. */
  onOpenInvestor: (investor: SearchInvestor, ctx: { caseId: string | null; chips: Chip[] }) => void;
  /** "n Transaction Cases" in a result: open the Transaction Alert list filtered to this PAN. */
  onOpenTransactionCases?: (pan: string) => void;
  /** "n Profile Cases" in a result: open the Profile Screening list filtered to this PAN. */
  onOpenProfileCases?: (pan: string) => void;
  initialRecent?: RecentSearch[];
  /** Simulated search latency (ms) for the loading state. */
  loadingMs?: number;
}

const HOWTO: { t: string; d: string; tag: string; direct: boolean }[] = [
  { t: 'PAN', d: '10 characters, e.g. ABCP*****R', tag: 'Direct', direct: true },
  { t: 'Case ID', d: 'e.g. CSE-2024-9201', tag: 'Direct', direct: true },
  { t: 'Folio Number', d: '10 digits', tag: 'Direct', direct: true },
  { t: 'Mobile · Email', d: '10-digit mobile or full email', tag: 'Exact', direct: false },
  { t: 'Name', d: '3+ letters. Add another detail to narrow', tag: 'List', direct: false },
  { t: 'City · PIN Code', d: 'Use with a name, e.g. r***** + mumbai', tag: 'Narrow', direct: false },
  { t: 'Gender · Birth Year · Age Range', d: 'e.g. male, 1976, 50-60', tag: 'Narrow', direct: false },
];

interface Msg { title: string; text: string; tone: 'info' | 'warn' }

export function GlobalSearch({ onOpenInvestor, onOpenTransactionCases, onOpenProfileCases, initialRecent = [], loadingMs = 900 }: GlobalSearchProps) {
  const [chips, setChips] = useState<Chip[]>([]);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [ranSig, setRanSig] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [gi, setGi] = useState(0); // active result
  const [pi, setPi] = useState(0); // active type option
  const [menu, setMenu] = useState<number | null>(null); // chip whose type menu is open
  const [recent, setRecent] = useState<RecentSearch[]>(initialRecent);
  const [helpTyping, setHelpTyping] = useState(true); // help shown by default while empty/typing
  const [helpOther, setHelpOther] = useState(false); // and hidden by default elsewhere
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<{ load?: number; toast?: number }>({});

  useEffect(() => () => { window.clearTimeout(timers.current.load); window.clearTimeout(timers.current.toast); }, []);
  // "/" focuses search from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(el.tagName) && !el.isContentEditable) { e.preventDefault(); inputRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (m: string, ms = 3200) => {
    setToast(m);
    window.clearTimeout(timers.current.toast);
    timers.current.toast = window.setTimeout(() => setToast(null), ms);
  };
  const focusBox = () => window.setTimeout(() => inputRef.current?.focus(), 0);

  const qt = q.trim();
  const K = classify(qt);
  const ran = ranSig === signature(chips) && chips.length > 0;

  // ---- state machine
  const { st, msg, results, reasons } = useMemo(() => {
    let st: SearchState, msg: Msg | null = null, results: SearchInvestor[] = [];
    let reasons: ReturnType<typeof noResultReasons> = [];
    if (qt) st = 'typing';
    else if (!chips.length) st = 'empty';
    else if (needsAnchor(chips)) {
      st = 'msg';
      msg = {
        tone: 'info', title: 'Add a Name or an ID',
        text: chips.map((c) => TYPE_LABEL[c.type]).join(' and ') + ' on ' + (chips.length > 1 ? 'their' : 'its') + ' own would list thousands of investors. Add a name, PAN, folio, mobile or email, e.g. a name plus age range 50-60.',
      };
    } else if (!ran) st = 'confirm';
    else if (loading) st = 'loading';
    else {
      results = runSearch(chips);
      if (results.length) st = 'results';
      else {
        st = 'none';
        reasons = noResultReasons(chips);
        const u = chips.find(isUnique);
        msg = {
          tone: 'warn',
          title: 'No Investor Matches All ' + (chips.length > 1 ? chips.length + ' Details' : 'of This'),
          text: reasons.length ? 'One of the details is removing every match. Here is what each change would find:'
            : u ? 'Check the ' + TYPE_LABEL[u.type] + '. Exact IDs give a direct match when they are right.'
            : 'Check the spelling, or change a detail’s type on its chip.',
        };
      }
    }
    return { st, msg, results, reasons };
  }, [qt, chips, ran, loading]);

  // ---- actions
  const doRun = (next: Chip[]) => {
    setChips(next); setQ(''); setRanSig(signature(next)); setLoading(true); setGi(0); setMenu(null); setPi(0);
    window.clearTimeout(timers.current.load);
    timers.current.load = window.setTimeout(() => setLoading(false), loadingMs);
    focusBox();
  };
  const addChip = (type: DetailType | undefined, txt?: string) => {
    const t = (txt ?? qt).trim();
    if (!t || !type) return;
    if (chips.length >= MAX_CHIPS) { showToast('Use up to ' + MAX_CHIPS + ' details. Remove one to add another.'); return; }
    const next = chips.concat([{ t, type }]);
    if (next.length === 1 && isUnique(next[0])) { doRun(next); return; } // a single exact ID needs no confirmation
    setChips(next); setQ(''); setGi(0); setPi(0); setMenu(null); focusBox();
  };
  const removeChip = (i: number) => { setChips(chips.filter((_, j) => j !== i)); setMenu(null); setGi(0); focusBox(); };
  const setType = (i: number, type: DetailType) => { setChips(chips.map((c, j) => (j === i ? { t: c.t, type } : c))); setMenu(null); setGi(0); focusBox(); };
  const clear = () => { setQ(''); setChips([]); setRanSig(null); setMenu(null); setGi(0); setLoading(false); setOpen(true); focusBox(); };
  const close = () => { setOpen(false); setMenu(null); inputRef.current?.blur(); };

  const openRow = (d: SearchInvestor, caseId: string | null) => {
    const label = chips.map((c) => formatValue(c.type, c.t)).join(' · ');
    const rec: RecentSearch = { q: label, t: chips.map((c) => TYPE_LABEL[c.type]).join(' + '), chips };
    setRecent([rec, ...recent.filter((x) => x.q.toLowerCase() !== label.toLowerCase())].slice(0, 5));
    const used = chips;
    setOpen(false); setQ(''); setChips([]); setRanSig(null); setMenu(null); setGi(0);
    inputRef.current?.blur();
    onOpenInvestor(d, { caseId, chips: used });
  };

  // ---- type picker
  const pickIdx = Math.min(pi, Math.max(K.c.length - 1, 0));
  const typingMsg: Msg | null = K.bad ? { tone: 'warn', title: 'Can’t Read That Detail', text: K.bad } : K.wait ? { tone: 'info', title: 'Keep Typing', text: K.wait } : null;
  const activeResult = Math.max(0, Math.min(gi, results.length - 1));

  const onInput = (v: string) => {
    // two spaces after a term adds it with the highlighted type
    if (/\S {2}$/.test(v)) {
      const t2 = v.trim(), k2 = classify(t2);
      if (k2.c.length && !k2.wait && !k2.bad) {
        const ty = k2.c[Math.min(pi, k2.c.length - 1)];
        if (chips.length < MAX_CHIPS) {
          const next = chips.concat([{ t: t2, type: ty }]);
          if (next.length === 1 && isUnique(next[0])) doRun(next);
          else { setChips(next); setQ(''); setPi(0); setGi(0); setOpen(true); }
        }
        return;
      }
    }
    setQ(v); setGi(0); setPi(0); setOpen(true); setMenu(null);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const k = e.key, live = e.currentTarget.value.trim();
    if (live && k === 'Enter') {
      e.preventDefault();
      const kl = classify(live);
      if (kl.wait || kl.bad || !kl.c.length) return;
      addChip(live === qt && K.c[pickIdx] ? K.c[pickIdx] : kl.c[0], live);
      return;
    }
    if (st === 'typing') {
      if (k === 'ArrowDown') { e.preventDefault(); setPi(Math.min(pickIdx + 1, Math.max(K.c.length - 1, 0))); return; }
      if (k === 'ArrowUp') { e.preventDefault(); setPi(Math.max(pickIdx - 1, 0)); return; }
    }
    if (k === 'Backspace' && !q && chips.length) { e.preventDefault(); removeChip(chips.length - 1); return; }
    if (st === 'results') {
      if (k === 'ArrowDown') { e.preventDefault(); setOpen(true); setGi(Math.min(activeResult + 1, results.length - 1)); return; }
      if (k === 'ArrowUp') { e.preventDefault(); setGi(Math.max(activeResult - 1, 0)); return; }
      if (k === 'Enter' && results[activeResult]) {
        e.preventDefault();
        const d = results[activeResult], cs = chips.find((c) => c.type === 'case');
        const norm = (v: string) => v.replace(/[-\s]/g, '').toUpperCase();
        openRow(d, cs ? d.transactionCases.find((c) => norm(c).indexOf(norm(cs.t)) === 0) ?? null : null);
        return;
      }
    }
    if (st === 'confirm' && k === 'Enter') { e.preventDefault(); doRun(chips); return; }
    if (k === 'Escape') { if (menu !== null) { setMenu(null); return; } close(); }
  };

  // ---- derived display
  const unique = chips.find(isUnique), caseChip = chips.find((c) => c.type === 'case');
  const nameOnly = chips.length === 1 && chips[0].type === 'name';
  const total = nameOnly && results.length >= 4 ? Math.round(results.length * 13.2) : results.length; // prototype: a common name has many more matches
  const broad = st === 'results' && total > results.length;
  const countText = unique || caseChip ? (results.length === 1 ? 'Direct Match' : results.length + ' matches')
    : broad ? 'Top ' + results.length + ' of ' + total + ' investors matching “' + chips[0].t + '”'
    : results.length + ' investor' + (results.length > 1 ? 's' : '') + ' found';
  const cityCount: Record<string, number> = {};
  results.forEach((d) => { cityCount[d.city] = (cityCount[d.city] || 0) + 1; });
  const narrow = Object.keys(cityCount).sort((a, b) => cityCount[b] - cityCount[a]).slice(0, 3);
  const helpShown = st === 'empty' || st === 'typing' ? helpTyping : helpOther;
  const toggleHelp = () => (st === 'empty' || st === 'typing' ? setHelpTyping(!helpTyping) : setHelpOther(!helpOther));
  const activeId = st === 'results' && results.length ? 'gs-opt-' + activeResult : st === 'typing' && K.c.length && !K.wait ? 'gs-pick-' + pickIdx : undefined;
  const placeholder = chips.length ? (chips.length >= MAX_CHIPS ? 'Up to ' + MAX_CHIPS + ' details' : 'Add another detail, then Enter') : 'Search name, PAN, folio, case ID, mobile…';
  const kEnter = st === 'typing' ? 'Add Detail' : st === 'confirm' ? 'Search' : 'Open';

  return (
    <div className={'gs' + (open ? ' open' : '')}>
      <label className="gs-box">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5c6e89" strokeWidth="2" aria-hidden="true" style={{ flex: 'none' }}>
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <input ref={inputRef} id="gsInput" role="combobox" aria-label="Global search" aria-expanded={open} aria-controls="gs-list"
          aria-autocomplete="list" aria-activedescendant={activeId} autoComplete="off" spellCheck={false}
          placeholder={placeholder} value={q} onChange={(e) => onInput(e.target.value)} onFocus={() => setOpen(true)} onKeyDown={onKey} />
        {(q.length > 0 || chips.length > 0) && (
          <button type="button" className="gs-clear" aria-label="Clear search" title="Clear Search" onClick={(e) => { e.preventDefault(); clear(); }}>
            <XSmall />
          </button>
        )}
        {!open && !q && !chips.length && <span className="kb" title="Press / to search">/</span>}
      </label>

      {open && (
        <>
          <div className="gs-scrim" onClick={close} aria-hidden="true" />
          <div role="dialog" aria-label="Global search" className="gs-panel">
            {st === 'loading' && <div role="progressbar" aria-label="Searching investor records" className="gs-bar-track"><div className="gs-bar" /></div>}

            {chips.length > 0 && (
              <div className="gs-chips">
                <span className="gs-small">Searching by</span>
                {chips.map((c, i) => (
                  <ChipView key={i + c.type + c.t} chip={c} menuOpen={menu === i} onToggleMenu={() => setMenu(menu === i ? null : i)}
                    onSetType={(t) => setType(i, t)} onRemove={() => removeChip(i)} />
                ))}
                <span style={{ flex: 1 }} />
                <span className="gs-small">{chips.length} of {MAX_CHIPS} details</span>
              </div>
            )}

            <div className="gs-scroll">
              {st === 'empty' && (
                <>
                  <div className="gs-head-row">
                    <span className="gs-cap">Recent Searches</span>
                    {recent.length > 0 && <button type="button" className="lnk" onClick={() => setRecent([])}>Clear</button>}
                  </div>
                  {recent.map((r, i) => (
                    <button key={i} type="button" className="gs-recent" onClick={() => doRun(r.chips)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5c6e89" strokeWidth="2" aria-hidden="true" style={{ flex: 'none' }}>
                        <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
                      </svg>
                      <b>{r.q}</b><span className="gs-small">{r.t}</span>
                    </button>
                  ))}
                  {!recent.length && <div className="gs-note">No recent searches.</div>}
                  <div style={{ height: 12 }} />
                </>
              )}

              {st === 'typing' && (
                <>
                  {typingMsg && <MessageBlock msg={typingMsg} />}
                  {!typingMsg && K.c.length > 0 && (
                    <>
                      <div className="gs-cap pad">Add “{qt}” as</div>
                      <div role="listbox" aria-label="Detail type" style={{ paddingBottom: 6 }}>
                        {K.c.map((c, i) => (
                          <button key={c} id={'gs-pick-' + i} type="button" role="option" aria-selected={i === pickIdx}
                            className={'gs-pick' + (i === pickIdx ? ' on' : '')} onClick={() => addChip(c)} onMouseEnter={() => setPi(i)}>
                            <span className="gs-chip-l">{TYPE_LABEL[c]}</span>
                            <b>{formatValue(c, qt)}</b>
                            <span style={{ flex: 1 }} />
                            {i === pickIdx && <span className="kb">Enter</span>}
                          </button>
                        ))}
                      </div>
                      {K.hint && <div className="gs-small pad-x">{K.hint}</div>}
                      <div className="gs-small pad-x" style={{ padding: '2px 20px 14px', lineHeight: 1.5 }}>
                        Press Enter (or two spaces) to add it as a detail. Nothing is searched until you confirm.
                      </div>
                    </>
                  )}
                </>
              )}

              {st === 'confirm' && (
                <div className="gs-confirm">
                  {ranSig && !ran && <div className="gs-stale">Details changed since your last search.</div>}
                  <div className="gs-confirm-q">
                    Search investors with{' '}
                    {chips.map((c, i) => (
                      <span key={i}>
                        {i === 0 ? '' : i === chips.length - 1 ? ' and ' : ', '}
                        <span className="v">{TYPE_LABEL[c.type]} </span><b>“{formatValue(c.type, c.t)}”</b>
                      </span>
                    ))}
                    ?
                  </div>
                  <div className="gs-confirm-act">
                    <button type="button" className="btn btnp" onClick={() => doRun(chips)}>Search</button>
                    <span className="gs-small"><span className="kb">Enter</span>to search · check each detail’s type first</span>
                  </div>
                </div>
              )}

              {st === 'msg' && msg && <MessageBlock msg={msg} />}

              {st === 'none' && msg && (
                <>
                  <MessageBlock msg={msg} />
                  {reasons.length > 0 && (
                    <div className="gs-reasons">
                      {reasons.map((x, i) => (
                        <div key={i} className="gs-reason">
                          <span>{x.text}</span>
                          <button type="button" className="lnk" onClick={() => doRun(x.chips)}>{x.action}</button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {st === 'loading' && (
                <div aria-busy="true" aria-label="Searching" style={{ padding: '8px 0' }}>
                  <div className="gs-note b">Searching investor records…</div>
                  {['42%', '55%', '36%'].map((w) => (
                    <div key={w} className="gs-skel-row">
                      <div className="gs-skel" style={{ width: 36, height: 36, borderRadius: '50%', flex: 'none' }} />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="gs-skel" style={{ height: 12, width: w }} /><div className="gs-skel" style={{ height: 10, width: '60%' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {st === 'results' && (
                <>
                  <div className="gs-count">
                    <span>{countText}</span>
                    {results.length === 1 && <span className="gs-enter-hint">Press Enter to Open</span>}
                  </div>
                  {broad && (
                    <div className="gs-broad">
                      <div>Too many investors share this name to scan. Add one more detail to narrow it down:</div>
                      <div className="gs-broad-act">
                        {narrow.map((c) => (
                          <button key={c} type="button" className="gs-narrow" onClick={() => { setChips(chips.concat([{ t: c, type: 'city' }])); setGi(0); focusBox(); }}>
                            + City {c}
                          </button>
                        ))}
                        <span className="gs-small">or add age range, PIN, mobile or PAN</span>
                      </div>
                    </div>
                  )}
                  <ul id="gs-list" role="listbox" aria-label="Search results" className="gs-list">
                    {results.map((d, i) => (
                      <ResultRow key={d.pan} investor={d} chips={chips} index={i} active={i === activeResult} onHover={setGi} onOpen={openRow}
                        onOpenTransactionCases={(pan) => { close(); onOpenTransactionCases?.(pan); }}
                        onOpenProfileCases={(pan) => (onOpenProfileCases ? (close(), onOpenProfileCases(pan)) : showToast('Profile Screening list, filtered to PAN ' + pan + ', is not in this prototype yet.', 3800))} />
                    ))}
                  </ul>
                  {broad && (
                    <div className="gs-small pad-x" style={{ padding: '0 20px 14px', lineHeight: 1.5 }}>
                      Showing the {results.length} closest matches. Investors with open cases and higher risk come first. Refine instead of scrolling further.
                    </div>
                  )}
                </>
              )}
            </div>

            {helpShown && (
              <section id="gs-help" aria-label="How search works" className="gs-help">
                <div className="gs-help-h">
                  <b>How Search Works?</b>
                  <button type="button" className="icon-btn" aria-label="Minimise How Search works" title="Minimise" onClick={toggleHelp}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
                  </button>
                </div>
                <div className="gs-howto">
                  {HOWTO.map((x) => (
                    <div key={x.t}>
                      <span className="gs-howto-t">{x.t}<span className={'gs-howto-tag' + (x.direct ? ' direct' : '')}>{x.tag}</span></span>
                      <span className="gs-small">{x.d}</span>
                    </div>
                  ))}
                </div>
                <div className="gs-help-foot">
                  Type a detail and press <b>Enter</b> to add it, e.g. <b>r***** ↵ mumbai ↵</b>. Each detail becomes a chip; fix its type there if we
                  guessed wrong. Then confirm to search. Up to 5 details. A full PAN, folio or case ID searches straight away.
                </div>
              </section>
            )}

            <div className="gs-foot">
              <span><span className="kb">↑</span><span className="kb">↓</span>Move</span>
              <span><span className="kb">Enter</span>{kEnter}</span>
              <span><span className="kb">⌫</span>Remove Last</span>
              <span><span className="kb">Esc</span>Close</span>
              <span style={{ flex: 1 }} />
              <button type="button" className="gs-help-toggle" aria-expanded={helpShown} aria-controls="gs-help" onClick={toggleHelp}>
                How Search Works?
                <ChevronDown size={14} style={{ transition: 'transform .2s', transform: helpShown ? undefined : 'rotate(180deg)' }} />
              </button>
            </div>
          </div>
        </>
      )}
      <Toast message={toast} />
    </div>
  );
}

function MessageBlock({ msg }: { msg: Msg }) {
  return (
    <div className="gs-msg">
      <div className={'gs-msg-icon ' + msg.tone} aria-hidden="true">{msg.tone === 'warn' ? '!' : 'i'}</div>
      <div>
        <div className="gs-msg-t">{msg.title}</div>
        <div className="gs-msg-x">{msg.text}</div>
      </div>
    </div>
  );
}
