'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface GlidingTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

interface GlidingTabsProps<T extends string = string> {
  items: GlidingTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
  pillClassName?: string;
  buttonClassName?: string;
  activeTextClassName?: string;
  inactiveTextClassName?: string;
  mobileDropdown?: boolean;
}

/**
 * Tab bar with a single sliding pill indicator on desktop (`sm+`)
 * and an origin-aware dropdown on mobile (`< sm`).
 */
export default function GlidingTabs<T extends string = string>({
  items,
  activeId,
  onChange,
  className = '',
  pillClassName = 'bg-gradient-to-b from-[#262626] to-[#0D0D0D] shadow-[0_2px_10px_rgba(17,17,17,0.22),inset_0_1px_0_rgba(255,255,255,0.15)]',
  buttonClassName = 'px-5 py-2.5 text-[13px] font-semibold rounded-full',
  activeTextClassName = 'text-white',
  inactiveTextClassName = 'text-[#5C5954] hover:text-[#111111] hover:bg-black/[0.04]',
  mobileDropdown = true,
}: GlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({ left: 0, top: 0, width: 0, height: 0, ready: false });

  const activeItem = items.find((i) => i.id === activeId) || items[0];

  const updatePill = () => {
    const activeBtn = buttonRefs.current[activeId];
    if (!activeBtn || activeBtn.offsetWidth === 0) return;
    setPillStyle({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    updatePill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, items.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => updatePill());
    observer.observe(container);
    window.addEventListener('resize', updatePill);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePill);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [mobileOpen]);

  return (
    <>
      {mobileDropdown && activeItem && (
        <div ref={dropdownRef} className="relative sm:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-full bg-[#111111] text-white text-xs font-semibold whitespace-nowrap shadow-sm cursor-pointer active:scale-[0.98] transition-transform"
          >
            <span className="inline-flex items-center gap-1.5">
              {activeItem.icon}
              <span>{activeItem.label}</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-neutral-300 transition-transform duration-200 ${
                mobileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div
            className={`origin-top-left absolute left-0 top-full mt-2 w-56 rounded-2xl bg-white border border-[#E6E2DA] shadow-xl shadow-black/15 py-1.5 z-50 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              mobileOpen
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
            }`}
          >
            {items.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChange(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#F8F7F4] text-[#111111] font-bold'
                      : 'text-[#5C5954] hover:bg-[#F8F7F4] hover:text-[#111111] font-medium'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {isActive && <Check className="w-3.5 h-3.5 text-[#C81E25] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className={`relative ${mobileDropdown ? 'hidden sm:flex' : 'flex'} items-center ${className}`}
      >
        {pillStyle.ready && (
          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(${pillStyle.left}px, ${pillStyle.top}px, 0)`,
              width: `${pillStyle.width}px`,
              height: `${pillStyle.height}px`,
            }}
            className={`pointer-events-none absolute left-0 top-0 rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${pillClassName}`}
          />
        )}

        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                buttonRefs.current[item.id] = el;
              }}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative z-10 shrink-0 whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-1.5 active:scale-[0.97] ${buttonClassName} ${
                isActive ? activeTextClassName : inactiveTextClassName
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
