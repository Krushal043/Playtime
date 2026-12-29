'use client';

import React from 'react';
import { SearchX, RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * Reusable empty-state card so users always understand why no items are shown
 * and have a clear one-click action to recover.
 */
export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`bg-white rounded-2xl border border-[#E6E2DA] p-8 sm:p-10 text-center flex flex-col items-center justify-center gap-3 shadow-xs ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-[#F8F7F4] border border-[#E6E2DA] flex items-center justify-center text-[#5C5954]">
        {icon || <SearchX className="w-5 h-5" />}
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-base sm:text-lg font-bold text-[#111111]">{title}</h3>
        <p className="text-xs sm:text-sm text-[#5C5954] leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
