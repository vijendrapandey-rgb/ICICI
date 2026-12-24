// Centred dialog for short decisions (reason, review, audit report). Long detail lists use Drawer instead.
import { useEffect, useRef, type ReactNode } from 'react';
import { CloseIcon } from './icons';

export function Modal({
  open, title, subtitle, onClose, footer, width = 640, children, ariaLabel,
}: {
  open: boolean;
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  width?: number | string;
  children: ReactNode;
  ariaLabel?: string;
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
      <div className="modal-scrim" aria-hidden="true" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={ariaLabel ?? (typeof title === 'string' ? title : undefined)} className="modal" style={{ width }}>
        <header className="modal-head">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="drawer-title">{title}</h2>
            {subtitle ? <div className="drawer-sub">{subtitle}</div> : null}
          </div>
          <button ref={closeRef} type="button" className="icon-btn" aria-label="Close" onClick={onClose}><CloseIcon /></button>
        </header>
        <div className="modal-body">{children}</div>
        {footer ? <footer className="modal-foot">{footer}</footer> : null}
      </div>
    </>
  );
}
