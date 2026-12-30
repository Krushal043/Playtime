'use client';

import React from 'react';

interface SquashToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  ariaLabel?: string;
  activeColorClass?: string;
}

/**
 * Tactile iOS/Linear-style toggle switch whose thumb stretches on press
 * and lands with a subtle spring squash-and-bounce.
 */
export default function SquashToggle({
  checked,
  onChange,
  label,
  ariaLabel,
  activeColorClass = 'bg-[#111111]',
}: SquashToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label || 'Toggle'}
      onClick={() => onChange(!checked)}
      className="group/toggle inline-flex items-center gap-2.5 cursor-pointer select-none"
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ease-out ${
          checked ? activeColorClass : 'bg-[#D5CFC4]/80 group-hover/toggle:bg-[#C4BDB0]'
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.22)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
      {label && (
        <span className="text-xs font-semibold text-[#111111]">{label}</span>
      )}
    </button>
  );
}
