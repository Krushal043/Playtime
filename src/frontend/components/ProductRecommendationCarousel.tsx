'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, TrendingUp } from 'lucide-react';
import { Product } from '@/shared/types';
import { ALL_PRODUCTS } from '@/shared/data/products';
import { useCart } from '@/frontend/context/CartContext';
import StoreProductCard from '@/frontend/components/common/StoreProductCard';
import CarouselDots from '@/frontend/components/CarouselDots';
import {
  rankMostViewedProducts,
  resolveRecentlyViewedProducts,
} from '@/frontend/lib/viewHistory';

interface ProductRecommendationCarouselProps {
  mode: 'most-viewed' | 'recently-viewed';
  products?: Product[];
  excludeProductId?: string;
  title?: string;
  subtitle?: string;
  limit?: number;
  autoScroll?: boolean;
}

function formatViews(count?: number): string {
  const n = count || 0;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k views`;
  if (n > 0) return `${n} views`;
  return '';
}

export default function ProductRecommendationCarousel({
  mode,
  products: propProducts,
  excludeProductId,
  title,
  subtitle,
  limit = 8,
  autoScroll = true,
}: ProductRecommendationCarouselProps) {
  const { addToCart } = useCart();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [fetchedProducts, setFetchedProducts] = useState<Product[]>(propProducts || []);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (propProducts && propProducts.length > 0) {
      setFetchedProducts(propProducts);
      return;
    }

    let cancelled = false;
    const url =
      mode === 'most-viewed'
        ? '/api/products?sort=most-viewed&limit=12'
        : '/api/products?limit=24';

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.products) && data.products.length > 0) {
          setFetchedProducts(data.products);
        }
      })
      .catch(() => {
        if (!cancelled) setFetchedProducts(ALL_PRODUCTS);
      });

    return () => {
      cancelled = true;
    };
  }, [propProducts, mode]);

  const pool = fetchedProducts.length > 0 ? fetchedProducts : ALL_PRODUCTS;

  const items = useMemo(() => {
    if (mode === 'recently-viewed') {
      if (!mounted) return [];
      return resolveRecentlyViewedProducts(pool, excludeProductId, limit);
    }
    return rankMostViewedProducts(pool, excludeProductId, limit);
  }, [mode, pool, excludeProductId, limit, mounted]);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const step = Math.max(260, Math.round(container.clientWidth * 0.8));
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
    if (!autoScroll || isPaused || items.length <= 1) return;
    const timer = setInterval(() => {
      scroll('right');
    }, mode === 'most-viewed' ? 4200 : 4800);
    return () => clearInterval(timer);
  }, [autoScroll, isPaused, items.length, mode]);

  if (items.length === 0) {
    return null;
  }

  const defaultTitle =
    mode === 'most-viewed' ? 'Most Viewed Formulations' : 'Recently Viewed';
  const defaultSubtitle =
    mode === 'most-viewed'
      ? 'Trending Ayurvedic essentials ranked by customer views.'
      : 'Pick up right where you left off.';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full">
      {/* Header + Arrow Controls */}
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1">
            {mode === 'most-viewed' ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            <span>{mode === 'most-viewed' ? 'Trending Now' : 'Your History'}</span>
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#111111] tracking-tight">
            {title || defaultTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5954] mt-0.5">
            {subtitle || defaultSubtitle}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="w-9 h-9 rounded-full bg-white border border-[#E6E2DA] text-[#111111] hover:border-[#111111] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label={`Scroll ${defaultTitle} left`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="w-9 h-9 rounded-full bg-[#111111] border border-[#111111] text-white hover:bg-[#C81E25] hover:border-[#C81E25] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label={`Scroll ${defaultTitle} right`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Carousel */}
      <div
        ref={scrollRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none touch-auto pb-2"
      >
        {items.map((product) => {
          const viewText = mode === 'most-viewed' ? formatViews(product.viewCount) : null;

          return (
            <StoreProductCard
              key={product.id}
              product={product}
              onAddToCart={(p, chosenPack) => addToCart(p, chosenPack, 1)}
              className="w-[76%] max-w-[270px] sm:w-[270px] lg:w-[290px] shrink-0 snap-center sm:snap-start"
              imageAspectClass="aspect-[4/3.5]"
              imageSizes="290px"
              viewBadgeText={viewText}
            />
          );
        })}
      </div>

      <CarouselDots
        containerRef={scrollRef}
        count={items.length}
        className="sm:hidden"
      />
    </section>
  );
}
