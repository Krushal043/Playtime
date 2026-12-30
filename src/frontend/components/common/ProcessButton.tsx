'use client';

import React from 'react';
import { Check, Loader2 } from 'lucide-react';

interface ProcessButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  success?: boolean;
  loadingLabel?: string;
  successLabel?: string;
  children: React.ReactNode;
}

/**
 * Tactile action button with smooth loading spinner, progress shimmer,
 * and optional success confirmation state.
 */
export default function ProcessButton({
  loading = false,
  success = false,
  loadingLabel = 'Processing...',
  successLabel = 'Done',
  children,
  className = '',
  disabled,
  ...props
}: ProcessButtonProps) {
  return (
    <button
      disabled={Boolean(disabled || loading)}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed ${
        success ? '!bg-emerald-600 !text-white' : ''
      } ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-raftaar-shimmer"
        />
      )}

      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{loadingLabel}</span>
        </>
      ) : success ? (
        <>
          <Check className="w-4 h-4 shrink-0" />
          <span>{successLabel}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
