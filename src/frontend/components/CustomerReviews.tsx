'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { useSettings } from '@/frontend/context/SettingsContext';
import { ReviewsSkeleton } from '@/frontend/components/Skeleton';
import { Star, CheckCircle2 } from 'lucide-react';
import CarouselDots from '@/frontend/components/CarouselDots';

export default function CustomerReviews() {
  const { testimonials, loading } = useSettings();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const step = Math.max(280, Math.round(container.clientWidth * 0.92));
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
    }, 4200);
    return () => clearInterval(timer);
  }, [isPaused]);

  if (loading) {
    return <ReviewsSkeleton />;
  }

  return (
    <section id="reviews" className="py-6 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 w-full">
      {/* Header with aggregate score on one line */}
      <div className="flex items-end justify-between gap-3 sm:gap-5 mb-4 sm:mb-7 pb-3.5 sm:pb-5 border-b border-[#E6E2DA]">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-0.5 sm:mb-1">
            Verified Reviews
          </p>
          <h2 className="text-lg sm:text-3xl font-bold text-[#111111] tracking-tight truncate">
            Loved by 5,00,000+ couples
          </h2>
          <p className="hidden sm:block text-xs sm:text-sm text-[#5C5954] mt-1">
            Real feedback on performance, quality, and plain-box delivery discretion.
          </p>
        </div>

        {/* Compact Mobile Pill -> Full Score Card on Desktop */}
        <div className="flex items-center gap-1.5 sm:gap-3.5 px-2.5 py-1.5 sm:px-4 sm:py-3 rounded-full sm:rounded-2xl bg-white border border-[#E6E2DA] shrink-0">
          <div className="flex items-center gap-1 sm:hidden">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span className="text-xs font-bold text-[#111111]">4.9</span>
            <span className="text-[10px] text-[#5C5954]">(18.4k)</span>
          </div>

          <div className="hidden sm:block text-3xl font-bold text-[#111111]">4.9</div>
          <div className="hidden sm:block space-y-0.5">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <p className="text-[11px] font-medium text-[#5C5954]">18,400+ verified reviews</p>
          </div>
        </div>
      </div>

      {/* 1-Column Infinite Auto-Scroll on Mobile -> 3-Column Grid on Desktop */}
      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-x-visible snap-x snap-mandatory scrollbar-none touch-auto pb-1 md:pb-0"
      >
        {testimonials.map((review, idx) => (
          <div
            key={review.id || idx}
            className="w-full md:w-auto shrink-0 md:shrink snap-center bg-white border border-[#E6E2DA] hover:border-[#D5CFC4] p-3.5 sm:p-6 rounded-2xl flex flex-col justify-between transition-colors"
          >
            <div>
              {/* Star rating & Verified Badge */}
              <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                <div className="flex text-amber-500">
                  {[...Array(review.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <span className="text-[10px] text-[#1F5E43] font-semibold flex items-center gap-1 bg-[#1F5E43]/10 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              </div>

              {/* Review Text */}
              <p className="text-xs sm:text-sm text-[#111111] leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none mb-3 sm:mb-4">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>

            {/* Author Footer */}
            <div className="pt-2.5 sm:pt-4 border-t border-[#E6E2DA] flex items-center gap-2.5 sm:gap-3">
              <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#E6E2DA] shrink-0 bg-[#F1EFEA]">
                <Image
                  src={
                    review.avatar ||
                    'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451365/raftaar/images/ibyz3fyxtw0k3g3ctfez.jpg'
                  }
                  alt={review.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-semibold text-[#111111] truncate">
                  {review.name}{' '}
                  <span className="sm:hidden font-normal text-[#5C5954]">
                    &bull; {review.location}
                  </span>
                </h4>
                <p className="hidden sm:block text-[11px] text-[#5C5954]">{review.location}</p>
                <p className="text-[10px] text-[#C81E25] font-medium truncate mt-0.5">
                  {review.product}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <CarouselDots
        containerRef={scrollContainerRef}
        count={testimonials.length}
        className="md:hidden"
      />
    </section>
  );
}
