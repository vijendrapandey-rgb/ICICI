// Sticky sub-page header: Back · title + description · actions. Sits under the global header (design rule, 24 Dec).
import type { ReactNode } from 'react';
import { BackCircleIcon } from './icons';

export function SubHeader({ title, description, onBack, actions }: { title: string; description?: string; onBack: () => void; actions?: ReactNode }) {
  return (
    <section className="subhead">
      <button type="button" className="back-btn" onClick={onBack} title="Back">
        <span className="back-circle"><BackCircleIcon /></span>Back
      </button>
      <div style={{ flex: 1, minWidth: 220 }}>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions}
    </section>
  );
}
