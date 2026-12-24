// SVG icons shared by every feature, copied from the prototype.
import type { CSSProperties } from 'react';

export interface IconProps {
  size?: number | string;
  color?: string;
  open?: boolean;
  style?: CSSProperties;
  detailed?: boolean;
  exit?: boolean;
  score?: number;
}

export const BackCircleIcon = ({ size = 24 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 -960 960 960" aria-hidden="true">
    <path d="m480-320 56-56-64-64h168v-80H472l64-64-56-56-160 160 160 160Zm0 240q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" fill="#e77817" />
  </svg>
);

export const CloseIcon = () => (
  <svg width="24" height="24" viewBox="0 -960 960 960" aria-hidden="true">
    <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" fill="#0a192f" />
  </svg>
);

export const ChevronDown = ({ size = 14, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" style={style}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const ChevronRight = ({ size = 22, open, color = '#5c6e89' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true"
    style={{ flex: 'none', transition: 'transform .2s', transform: `rotate(${open ? 90 : 0}deg)` }}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const ExternalIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
  </svg>
);

export const FilterIcon = ({ color = 'currentColor' }: IconProps) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
    <path d="M3 5h18l-7 8v6l-4 2v-8z" />
  </svg>
);

export const DocIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc6009" strokeWidth="2" aria-hidden="true">
    <path d="M14 3H6v18h12V7z" /><path d="M14 3v4h4" />
  </svg>
);

export const EyeIcon = ({ size = 18, color = '#5c6e89' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
  </svg>
);

export const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5c6e89" strokeWidth="2" aria-hidden="true">
    <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" />
  </svg>
);

export const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5c6e89" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
);

export const SchemeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#073b78" strokeWidth="2" aria-hidden="true">
    <path d="M4 19V9m5 10V5m5 14v-7m5 7V8" />
  </svg>
);

export const FolioIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc6009" strokeWidth="2" aria-hidden="true">
    <path d="M3 7h6l2 2h10v10H3z" />
  </svg>
);

/** Person / organisation glyph. size accepts px or a percentage string. */
export const PersonIcon = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

export const OrgIcon = ({ size = 14, color = 'currentColor', detailed = false }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
    <path d={detailed ? 'M4 21V5l8-3v19M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2M2 21h20' : 'M4 21V5l8-3v19M12 9h8v12M2 21h20'} />
  </svg>
);

export const RecentreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /><path d="M12 1v3M12 20v3M1 12h3M20 12h3" />
  </svg>
);

export const ExpandIcon = ({ exit }: IconProps) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d={exit ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'} />
  </svg>
);

/** Semi-circle risk gauge shown in the investor header. */
export const RiskGauge = ({ score = 0 }: IconProps) => (
  <svg width="104" height="62" viewBox="0 0 150 84" role="img" aria-label={`Composite risk score ${score} of 4`}>
    <defs>
      <linearGradient id="i360-rg" x1="0" x2="1">
        <stop offset="0" stopColor="#be2a2a" /><stop offset="1" stopColor="#ef7f1a" />
      </linearGradient>
    </defs>
    <path d="M12 78a63 63 0 0 1 126 0" fill="none" stroke="#eef0f2" strokeWidth="13" strokeLinecap="round" />
    <path d="M12 78a63 63 0 0 1 112-40" fill="none" stroke="url(#i360-rg)" strokeWidth="13" strokeLinecap="round" />
    <text x="75" y="76" textAnchor="middle" fontSize="34" fontWeight="900" fill="#b3261e" fontFamily="Mulish">{score}</text>
  </svg>
);
