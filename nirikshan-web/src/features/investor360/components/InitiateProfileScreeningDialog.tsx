// "Initiate Profile Screening" modal, opened from the header ("Initiate Profile Screening" / "Initiate PS").
// Inputs: the investor's PAN (fixed) + one or more sub-operations. Submits to the rule engine.
import type { InitiateOption, InitiatePayload, Investor, ScreeningContext } from '../types';
import { useState } from 'react';
import { CloseIcon } from '@/shared/components/icons';
import { CheckBox } from '@/shared/components/ui';

/**
 * @param investor      data.investor
 * @param options       data.initiateSubOperations
 * @param context       optional { source, uid } when the page was opened from Name Screening
 * @param onClose       () => void
 * @param onSubmit      ({ pan, subOperations, context }) => void
 */
export interface InitiateProfileScreeningDialogProps {
  investor: Investor;
  options: InitiateOption[];
  context: ScreeningContext | null;
  onClose: () => void;
  onSubmit: (payload: InitiatePayload) => void | Promise<void>;
}

export default function InitiateProfileScreeningDialog({ investor, options, context, onClose, onSubmit }: InitiateProfileScreeningDialogProps) {
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [error, setError] = useState('');
  const codes = Object.keys(picked).filter((k) => picked[k]);
  const allOn = options.every((o) => picked[o.code]);
  const toggleAll = () => {
    const next: Record<string, boolean> = {};
    if (!allOn) options.forEach((o) => (next[o.code] = true));
    setPicked(next);
    setError('');
  };

  const submit = () => {
    if (!codes.length) { setError('Select at least one sub-operation.'); return; }
    onSubmit({ pan: investor.pan, subOperations: codes, context });
  };

  return (
    <>
      <div onClick={onClose} aria-hidden="true" style={{ position: 'fixed', inset: 0, background: 'rgba(10,25,47,.45)', zIndex: 69, animation: 'i360Fade .15s' }} />
      <div role="dialog" aria-modal="true" aria-label="Initiate Profile Screening"
        style={{ position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'min(560px,calc(100vw - 48px))', maxHeight: 'calc(100vh - 48px)', overflow: 'auto', background: '#fff', borderRadius: 16, zIndex: 70, boxShadow: '0 24px 60px rgba(10,25,47,.3)', display: 'flex', flexDirection: 'column', animation: 'i360Fade .15s' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 40px' }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0a192f' }}>Initiate Profile Screening</h2>
          <button onClick={onClose} style={{ border: 0, background: 'none', display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700, color: '#0a192f' }}><CloseIcon /> Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '24px 40px 28px', borderTop: '1px solid #eef0f2' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><div style={{ fontSize: 12, fontWeight: 600, color: '#5c6e89' }}>Investor</div><div style={{ fontSize: 14, fontWeight: 700, color: '#0a192f', marginTop: 4 }}>{investor.name}</div></div>
            <div><div style={{ fontSize: 12, fontWeight: 600, color: '#5c6e89' }}>PAN</div><div style={{ fontSize: 14, fontWeight: 700, color: '#0a192f', marginTop: 4 }}>{investor.pan}</div></div>
          </div>
          {context ? (
            <div style={{ padding: '12px 14px', borderRadius: 10, background: '#f5f6fa', fontSize: 14, fontWeight: 700, color: '#0a192f' }}>
              ↳ Raised from Name Screening {context.source}{context.uid ? ' · World-Check UID ' + context.uid : ''}
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#5c6e89', marginTop: 2 }}>Attached to the case as the reason it was raised</span>
            </div>
          ) : null}
          <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
            <legend style={{ fontSize: 14, fontWeight: 700, color: '#0a192f', padding: 0, marginBottom: 12 }}>Sub-operation*</legend>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button role="checkbox" aria-checked={allOn} onClick={toggleAll}
                style={{ display: 'flex', alignItems: 'center', gap: 12, border: 0, borderBottom: '1px solid #eef0f2', background: 'none', padding: '2px 0 10px', marginBottom: 2, textAlign: 'left' }}>
                <CheckBox on={allOn} />
                <span style={{ fontSize: 14, fontWeight: 700, color: '#0a192f' }}>Select all</span>
              </button>
              {options.map((o) => (
                <button key={o.code} role="checkbox" aria-checked={!!picked[o.code]} onClick={() => { setPicked({ ...picked, [o.code]: !picked[o.code] }); setError(''); }}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, border: 0, background: 'none', padding: '2px 0', textAlign: 'left' }}>
                  <CheckBox on={!!picked[o.code]} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0a192f', width: 48 }}>{o.code}</span>
                  <span style={{ fontSize: 14, fontWeight: 500, color: '#5c6e89' }}>{o.name}</span>
                </button>
              ))}
            </div>
            {error ? <div role="alert" style={{ marginTop: 10, fontSize: 13, fontWeight: 700, color: '#b3261e' }}>{error}</div> : null}
          </fieldset>
          <p style={{ margin: 0, fontSize: 13, color: '#5c6e89', fontWeight: 500, lineHeight: 1.45 }}>
            The PAN and sub-operation go to the rule engine. It raises the alert on the Profile Screening page as Exact match, Partial match or No match.
          </p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '16px 40px', borderTop: '1px solid #eef0f2', background: '#fafbfc', borderRadius: '0 0 16px 16px' }}>
          <button className="vd-btn" onClick={onClose}>Cancel</button>
          <button className="vd-btn vd-btnp" onClick={submit} style={{ minWidth: 150 }}>Initiate</button>
        </div>
      </div>
    </>
  );
}
