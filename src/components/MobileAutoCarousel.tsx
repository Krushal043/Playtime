'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MobileAutoCarouselProps {
  children: React.ReactNode;
  desktopGridClass?: string;
  intervalMs?: number;
  breakpoint?: 'sm' | 'md';
  headerLeft?: React.ReactNode;
  className?: string;
}

export default function MobileAutoCarousel({
  children,
  desktopGridClass = 'sm:grid sm:grid-cols-2 lg:grid-cols-4',
  intervalMs = 3800,
  breakpoint = 'sm',
  headerLeft,
  className = '',
}: MobileAutoCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const step = Math.max(260, Math.round(container.clientWidth * 0.92));
    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    if (maxScrollLeft <= 10) return;

    if (direction === 'right') {
      if (container.scrollLeft >= maxScrollLeft - 10) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: step, behavior: 'smooth' });
      }
    } else {
      if (container.scrollLeft <= 10) {
        container.scrollTo({ left: maxScrollLeft, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: -step, behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      scroll('right');
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPaused, intervalMs]);

  const hideArrowsClass = breakpoint === 'md' ? 'md:hidden' : 'sm:hidden';
  const childResetClass =
    breakpoint === 'md'
      ? '[&>*]:w-full [&>*]:shrink-0 [&>*]:snap-center md:[&>*]:w-auto md:[&>*]:shrink'
      : '[&>*]:w-full [&>*]:shrink-0 [&>*]:snap-center sm:[&>*]:w-auto sm:[&>*]:shrink';
  const desktopOverflowClass =
    breakpoint === 'md' ? 'md:overflow-x-visible md:pb-0' : 'sm:overflow-x-visible sm:pb-0';

  return (
    <div className={className}>
      {/* Mobile Arrow Controls Row */}
      <div className={`flex items-center justify-between gap-3 mb-3 ${hideArrowsClass}`}>
        <div className="min-w-0">{headerLeft}</div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="w-8 h-8 rounded-full bg-white border border-[#E6E2DA] text-[#111111] hover:border-[#111111] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="w-8 h-8 rounded-full bg-[#111111] border border-[#111111] text-white hover:bg-[#C81E25] hover:border-[#C81E25] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1-Column Snap Carousel on Mobile -> Multi-Column Grid on Desktop */}
      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className={`flex ${desktopGridClass} gap-4 sm:gap-5 overflow-x-auto ${desktopOverflowClass} snap-x snap-mandatory scrollbar-none touch-pan-x pb-1 ${childResetClass}`}
      >
        {children}
      </div>
    </div>
  );
}
