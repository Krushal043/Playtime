'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import Tooltip from '@/frontend/components/common/Tooltip';

interface ExpandingSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  variant?: 'light' | 'dark';
  align?: 'left' | 'right';
  expandedWidthClass?: string;
  onSubmit?: (value: string) => void;
  onExpandChange?: (expanded: boolean) => void;
}

/**
 * Circular search icon that smoothly expands leftward into a pill search bar
 * without shifting surrounding layout elements.
 */
export default function ExpandingSearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  variant = 'light',
  align = 'right',
  expandedWidthClass = 'w-full sm:w-64',
  onSubmit,
  onExpandChange,
}: ExpandingSearchBarProps) {
  const [isExpanded, setIsExpanded] = useState(Boolean(value));
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLFormElement>(null);

  const updateExpanded = (next: boolean) => {
    setIsExpanded(next);
    onExpandChange?.(next);
  };

  useEffect(() => {
    if (value && !isExpanded) {
      updateExpanded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (!isExpanded) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 120);
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        !value.trim()
      ) {
        updateExpanded(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        updateExpanded(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExpanded, value]);

  const isDark = variant === 'dark';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  const searchWrapper = (
    <form
      ref={containerRef}
      onSubmit={handleFormSubmit}
      className={`relative h-9 shrink-0 flex items-center rounded-full border transition-all duration-300 ease-out overflow-hidden ${
        isExpanded
          ? `${expandedWidthClass} pl-3.5 pr-1.5 ${
              isDark
                ? 'bg-[#1A1A1A] border-white/25 focus-within:border-white/50 shadow-xl shadow-black/40'
                : 'bg-white border-[#D5CFC4] focus-within:border-[#111111] shadow-md shadow-black/5'
            }`
          : `w-9 justify-center ${
              isDark
                ? 'bg-white/10 hover:bg-[#C81E25] border-white/15 hover:border-[#C81E25]'
                : 'bg-white hover:bg-[#111111] border-[#D5CFC4] hover:border-[#111111] text-[#111111] hover:text-white shadow-2xs'
            }`
      }`}
    >
        {isExpanded ? (
          <>
            <Search
              className={`w-3.5 h-3.5 shrink-0 mr-2 ${
                isDark ? 'text-neutral-300' : 'text-[#8E8980]'
              }`}
            />
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              aria-label={ariaLabel}
              style={{ outline: 'none', boxShadow: 'none' }}
              className={`w-full bg-transparent text-xs border-none ${
                isDark
                  ? 'text-white placeholder:text-neutral-400'
                  : 'text-[#111111] placeholder:text-[#8E8980]'
              }`}
            />
            <button
              type="button"
              onClick={() => {
                if (value) {
                  onChange('');
                  inputRef.current?.focus();
                } else {
                  updateExpanded(false);
                }
              }}
              aria-label="Clear or close search"
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                isDark
                  ? 'hover:bg-white/15 text-neutral-300 hover:text-white'
                  : 'hover:bg-[#F1EFEA] text-[#8E8980] hover:text-[#111111]'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => updateExpanded(true)}
            aria-label={ariaLabel}
            className="w-full h-full flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        )}
      </form>
  );

  if (!isExpanded) {
    return (
      <Tooltip label={ariaLabel} position="bottom">
        {searchWrapper}
      </Tooltip>
    );
  }

  return searchWrapper;
}
