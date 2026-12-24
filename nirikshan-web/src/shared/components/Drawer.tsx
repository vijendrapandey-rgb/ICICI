// Right-side drawer: used for sync records, reviewer remarks and other detail lists.
// Opens over a dimmed backdrop; closes on the backdrop, ✕ or Esc.
import { useEffect, useRef, type ReactNode } from 'react';
import { CloseIcon } from './icons';

export function Drawer({
  open, title, subtitle, onClose, actions, width = 'min(1400px, calc(100vw - 48px))', children, ariaLabel,
}: {
  open: boolean;
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  /** Buttons placed left of ✕ in the header (e.g. Download Excel). */
  actions?: ReactNode;
  width?: string;
  children: ReactNode;
  ariaLabel: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="drawer-scrim" aria-hidden="true" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={ariaLabel} className="drawer" style={{ width }}>
        <header className="drawer-head">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="drawer-title">{title}</h2>
            {subtitle ? <div className="drawer-sub">{subtitle}</div> : null}
          </div>
          {actions}
          <button ref={closeRef} type="button" className="icon-btn" aria-label="Close" onClick={onClose}><CloseIcon /></button>
        </header>
        <div className="drawer-body">{children}</div>
      </aside>
    </>
  );
}
