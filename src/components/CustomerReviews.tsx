'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { useSettings } from '@/context/SettingsContext';
import { ReviewsSkeleton } from '@/components/Skeleton';
import { Star, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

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
    <section id="reviews" className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 w-full">
      {/* Header with aggregate score & mobile arrows */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7 pb-5 border-b border-[#E6E2DA]">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1.5">
              Verified Reviews
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
              Loved by 5,00,000+ couples
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5954] mt-1">
              Real feedback on performance, quality, and plain-box delivery discretion.
            </p>
          </div>

          {/* Mobile Arrow Scroll Controls */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scroll('left')}
              className="w-8 h-8 rounded-full bg-white border border-[#E6E2DA] text-[#111111] hover:border-[#111111] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              aria-label="Previous review"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              className="w-8 h-8 rounded-full bg-[#111111] border border-[#111111] text-white hover:bg-[#C81E25] hover:border-[#C81E25] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              aria-label="Next review"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Aggregate Score Card */}
        <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-white border border-[#E6E2DA] w-fit">
          <div className="text-2xl sm:text-3xl font-bold text-[#111111]">4.9</div>
          <div className="space-y-0.5">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <p className="text-[11px] font-medium text-[#5C5954]">Based on 18,400+ reviews</p>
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
        className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-x-visible snap-x snap-mandatory scrollbar-none touch-pan-x pb-1 md:pb-0"
      >
        {testimonials.map((review, idx) => (
          <div
            key={review.id || idx}
            className="w-full md:w-auto shrink-0 md:shrink snap-center bg-white border border-[#E6E2DA] hover:border-[#D5CFC4] p-5 sm:p-6 rounded-2xl flex flex-col justify-between transition-colors"
          >
            <div>
              {/* Star rating & Verified Badge */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex text-amber-500">
                  {[...Array(review.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <span className="text-[10px] text-[#1F5E43] font-semibold flex items-center gap-1 bg-[#1F5E43]/10 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified Buyer
                </span>
              </div>

              {/* Review Text */}
              <p className="text-xs sm:text-sm text-[#111111] leading-relaxed mb-4">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>

            {/* Author Footer */}
            <div className="pt-4 border-t border-[#E6E2DA] flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#E6E2DA] shrink-0 bg-[#F1EFEA]">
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
                <h4 className="text-xs font-semibold text-[#111111] truncate">{review.name}</h4>
                <p className="text-[11px] text-[#5C5954]">{review.location}</p>
                <p className="text-[10px] text-[#C81E25] font-medium truncate mt-0.5">
                  {review.product}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
