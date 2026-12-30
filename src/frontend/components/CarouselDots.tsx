'use client';

import React, { useEffect, useState } from 'react';

interface CarouselDotsProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  count: number;
  className?: string;
}

export default function CarouselDots({
  containerRef,
  count,
  className = 'sm:hidden',
}: CarouselDotsProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || count <= 1) return;

    const handleScroll = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      const ratio = el.scrollLeft / maxScroll;
      const idx = Math.round(ratio * (count - 1));
      setActiveIndex(Math.max(0, Math.min(count - 1, idx)));
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [containerRef, count]);

  if (count <= 1) return null;

  const jumpTo = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const targetLeft = (idx / (count - 1)) * maxScroll;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  return (
    <div
      className={`flex items-center justify-center gap-1.5 mt-3.5 ${className}`}
      aria-label="Slide pagination"
    >
      {Array.from({ length: count }).map((_, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => jumpTo(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              isActive ? 'w-5 bg-[#111111]' : 'w-1.5 bg-[#D5CFC4] hover:bg-[#8E8980]'
            }`}
          />
        );
      })}
    </div>
  );
}
