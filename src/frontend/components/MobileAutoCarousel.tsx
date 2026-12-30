'use client';

import React, { useRef, useState, useEffect } from 'react';
import CarouselDots from '@/frontend/components/CarouselDots';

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
      {headerLeft && (
        <div className={`mb-3 ${hideArrowsClass}`}>
          {headerLeft}
        </div>
      )}

      {/* 1-Column Snap Carousel on Mobile -> Multi-Column Grid on Desktop */}
      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className={`flex ${desktopGridClass} gap-4 sm:gap-5 overflow-x-auto ${desktopOverflowClass} snap-x snap-mandatory scrollbar-none touch-auto pb-1 ${childResetClass}`}
      >
        {children}
      </div>

      <CarouselDots
        containerRef={scrollContainerRef}
        count={React.Children.count(children)}
        className={hideArrowsClass}
      />
    </div>
  );
}
