'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ShieldCheck, EyeOff, Sparkles, Zap, Leaf, Stethoscope, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { TechnologyGridSkeleton } from '@/components/Skeleton';

export default function AeroTechnologyGrid() {
  const { standardsGrid, loading } = useSettings();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const step = Math.max(240, Math.round(container.clientWidth * 0.85));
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
    }, 3400);
    return () => clearInterval(timer);
  }, [isPaused]);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShieldCheck': return ShieldCheck;
      case 'Sparkles': return Sparkles;
      case 'EyeOff': return EyeOff;
      case 'Stethoscope': return Stethoscope;
      case 'Leaf': return Leaf;
      case 'Zap':
      default: return Zap;
    }
  };

  if (loading) {
    return <TechnologyGridSkeleton />;
  }

  return (
    <section id="tech-grid" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full">
      {/* Section Header */}
      <div className="flex items-end justify-between gap-4 mb-6 sm:mb-7">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1.5">
            Clinical Standards
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
            Ayurvedic science, verified
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5954] mt-1">
            Every batch is NABL lab-tested for purity, potency, and zero heavy metals.
          </p>
        </div>

        {/* Mobile Arrow Scroll Controls */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="w-8 h-8 rounded-full bg-white border border-[#E6E2DA] text-[#111111] hover:border-[#111111] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Previous standard"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="w-8 h-8 rounded-full bg-[#111111] border border-[#111111] text-white hover:bg-[#C81E25] hover:border-[#C81E25] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Next standard"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1-Column Arrow-Scroll on Mobile -> 3/6-Column Grid on Tablet/Desktop */}
      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4 overflow-x-auto sm:overflow-x-visible snap-x snap-mandatory scrollbar-none touch-pan-x pb-1 sm:pb-0"
      >
        {standardsGrid.map((item) => {
          const Icon = getIcon(item.iconName);
          if (loading) {
    return <TechnologyGridSkeleton />;
  }

  return (
            <div
              key={item.id || item.title}
              className="w-full sm:w-auto shrink-0 sm:shrink snap-center rounded-2xl bg-white border border-[#E6E2DA] p-4 sm:p-5 flex flex-col items-start text-left justify-between hover:border-[#D5CFC4] transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] flex items-center justify-center mb-3.5">
                <Icon className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#111111] mb-1 leading-snug">
                  {item.title}
                </h4>
                <p className="text-[11px] text-[#5C5954] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
