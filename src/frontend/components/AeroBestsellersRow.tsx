'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Product, ProductPack } from '@/shared/types';
import { ProductCardSkeleton } from '@/frontend/components/Skeleton';
import StoreProductCard from '@/frontend/components/common/StoreProductCard';
import CarouselDots from '@/frontend/components/CarouselDots';
import EmptyState from '@/frontend/components/common/EmptyState';

interface AeroBestsellersRowProps {
  products: Product[];
  onAddToCart: (product: Product, pack: ProductPack) => void;
  onQuickView?: (product: Product) => void;
  loading?: boolean;
  searchQuery?: string;
  selectedCategory?: string;
  onResetFilters?: () => void;
}

export default function AeroBestsellersRow({
  products,
  onAddToCart,
  onQuickView,
  loading = false,
  searchQuery = '',
  selectedCategory = 'all',
  onResetFilters,
}: AeroBestsellersRowProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  // Show only 4 products on the homepage
  const visibleProducts = products.slice(0, 4);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const step = Math.max(260, Math.round(container.clientWidth * 0.9));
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
    if (isPaused || visibleProducts.length <= 1) return;
    const timer = setInterval(() => {
      scroll('right');
    }, 4000);
    return () => clearInterval(timer);
  }, [isPaused, visibleProducts.length]);

  const handleAdd = (product: Product, selectedPack?: ProductPack) => {
    const fallbackPack = {
      packSize: 1,
      label: 'Single Pack',
      price: product.basePrice || 499,
      originalPrice: product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
      discount: 'Special Deal',
    };
    const pack = selectedPack || (product.packs && product.packs[0]) || fallbackPack;
    onAddToCart(product, pack);
  };

  return (
    <section id="flagship-section" className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 w-full">
      {/* Header */}
      <div className="mb-5 sm:mb-8">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-lg sm:text-3xl font-bold text-[#111111] tracking-tight leading-tight">
              Bestseller Formulations
            </h2>
            <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1EFEA] text-[#5C5954] border border-[#E6E2DA]">
              {visibleProducts.length}
            </span>
          </div>

          <Link
            href="/catalog"
            className="group/viewall shrink-0 inline-flex items-center sm:gap-2.5 px-3 py-1 sm:pl-4 sm:pr-1.5 sm:py-1.5 rounded-full bg-white border border-[#E2DDD3] hover:border-[#111111] shadow-2xs hover:shadow-md transition-all duration-300 cursor-pointer active:scale-[0.97]"
          >
            <span className="text-[11px] sm:text-xs font-bold tracking-wide text-[#111111] group-hover/viewall:text-[#C81E25] transition-colors whitespace-nowrap">
              View All
            </span>
            <span className="hidden sm:flex w-7 h-7 rounded-full bg-[#111111] group-hover/viewall:bg-[#C81E25] text-white items-center justify-center transition-colors duration-300">
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/viewall:translate-x-0.5" />
            </span>
          </Link>
        </div>

        <p className="text-[11px] sm:text-sm text-[#5C5954] mt-1 truncate">
          AYUSH-certified botanicals shipped in unmarked plain packaging
        </p>
      </div>

      {/* Mobile: 1-Column Arrow-Scroll Carousel | Desktop: 4-Column Grid */}
      {!loading && visibleProducts.length === 0 ? (
        <EmptyState
          title={
            searchQuery.trim()
              ? `No formulations found for "${searchQuery.trim()}"`
              : 'No formulations in this category'
          }
          description={
            searchQuery.trim() || selectedCategory !== 'all'
              ? 'Try another keyword or reset your filters to view all Ayurvedic formulations.'
              : 'Formulations are currently being restocked. Please check back shortly.'
          }
          actionLabel={onResetFilters ? 'Show All Formulations' : undefined}
          onAction={onResetFilters}
        />
      ) : (
      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-x-visible snap-x snap-mandatory scrollbar-none touch-auto pb-1 sm:pb-0"
      >
        {loading ? (
          <>
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
          </>
        ) : (
          visibleProducts.map((product) => (
            <StoreProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAdd}
              onQuickView={onQuickView}
              className="w-[76%] max-w-[270px] sm:w-auto sm:max-w-none shrink-0 sm:shrink snap-center"
            />
          ))
        )}
      </div>
      )}

      {!loading && visibleProducts.length > 0 && (
        <CarouselDots
          containerRef={scrollContainerRef}
          count={visibleProducts.length}
          className="sm:hidden"
        />
      )}
    </section>
  );
}
