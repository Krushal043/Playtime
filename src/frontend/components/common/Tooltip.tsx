'use client';

import React from 'react';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  label: string;
  position?: TooltipPosition;
  children: React.ReactNode;
  className?: string;
}

const POSITION_CLASSES: Record<TooltipPosition, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

/**
 * Luxury dark-pill tooltip using an isolated `group/tooltip` scope
 * so it never collides with outer card `group` hover states.
 * Hidden on touch/small screens to prevent sticky tap tooltips.
 */
export default function Tooltip({
  label,
  position = 'top',
  children,
  className = '',
}: TooltipProps) {
  if (!label) return <>{children}</>;

  return (
    <span className={`relative inline-flex items-center justify-center group/tooltip ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none hidden sm:block absolute ${POSITION_CLASSES[position]} z-50 whitespace-nowrap rounded-lg bg-[#111111] text-white border border-white/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-lg shadow-black/25 opacity-0 scale-95 group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 group-focus-within/tooltip:opacity-100 group-focus-within/tooltip:scale-100 transition-all duration-150 ease-out`}
      >
        {label}
      </span>
    </span>
  );
}
