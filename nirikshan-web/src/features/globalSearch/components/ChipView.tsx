import { ChevronDown } from '@/shared/components/icons';
import { TYPE_LABEL, alternatives, formatValue } from '../logic/classify';
import type { Chip, DetailType } from '../types';

export interface ChipViewProps {
  chip: Chip;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onSetType: (t: DetailType) => void;
  onRemove: () => void;
}

/** A confirmed detail. The caret opens every type this value's format allows. */
export function ChipView({ chip, menuOpen, onToggleMenu, onSetType, onRemove }: ChipViewProps) {
  const alts = alternatives(chip.t);
  const v = formatValue(chip.type, chip.t);
  return (
    <span className="gs-chip-wrap">
      <span className="gs-chip">
        <span className="gs-chip-l">{TYPE_LABEL[chip.type]}</span>
        {v}
        {alts.length > 1 && (
          <button type="button" className="gs-chip-btn" aria-haspopup="menu" aria-expanded={menuOpen}
            aria-label={'Change type of “' + chip.t + '” (now ' + TYPE_LABEL[chip.type] + ')'} title="Change Type" onClick={onToggleMenu}>
            <ChevronDown size={14} style={{ transition: 'transform .15s', transform: menuOpen ? 'rotate(180deg)' : undefined }} />
          </button>
        )}
        <button type="button" className="gs-chip-btn grey" aria-label={'Remove ' + TYPE_LABEL[chip.type] + ' ' + chip.t} title="Remove" onClick={onRemove}>
          <XSmall />
        </button>
      </span>
      {menuOpen && (
        <div role="menu" className="popover gs-chip-menu">
          <div className="gs-menu-h">Search “{v}” as</div>
          {alts.map((x) => (
            <button key={x} type="button" role="menuitemradio" aria-checked={x === chip.type}
              className={'gs-menu-it' + (x === chip.type ? ' cur' : '')} onClick={() => onSetType(x)}>
              <span className="gs-menu-mark">{x === chip.type ? '✓' : ''}</span>{TYPE_LABEL[x]}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

export const XSmall = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
