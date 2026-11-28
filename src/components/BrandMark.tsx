import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Custom architectural weight-gauge emblem:
 * a calibrated balance beam with asymmetric mass blocks and a vermilion fulcrum dot.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-7 h-7' }) => {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="5"
        fill="var(--ink)"
      />
      {/* Calibrated horizontal ruler / beam */}
      <line
        x1="6"
        y1="14"
        x2="22"
        y2="14"
        stroke="var(--bg-surface)"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
      {/* Heavy mass block on left */}
      <rect x="6" y="7" width="6.5" height="5" rx="1" fill="var(--bg-surface)" />
      {/* Lighter counter block on right */}
      <rect x="16.5" y="9" width="5.5" height="3" rx="1" fill="var(--bg-surface)" fillOpacity="0.65" />
      {/* Precision scale ticks below */}
      <line x1="7" y1="19" x2="7" y2="21.5" stroke="var(--bg-surface)" strokeOpacity="0.45" strokeWidth="1.25" />
      <line x1="10.5" y1="19" x2="10.5" y2="20.75" stroke="var(--bg-surface)" strokeOpacity="0.45" strokeWidth="1.25" />
      <line x1="17.5" y1="19" x2="17.5" y2="20.75" stroke="var(--bg-surface)" strokeOpacity="0.45" strokeWidth="1.25" />
      <line x1="21" y1="19" x2="21" y2="21.5" stroke="var(--bg-surface)" strokeOpacity="0.45" strokeWidth="1.25" />
      {/* Signal vermilion center fulcrum */}
      <circle cx="14" cy="19.5" r="2.2" fill="var(--accent)" />
    </svg>
  );
};
