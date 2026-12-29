'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import LazyVideo from '@/components/common/LazyVideo';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Clock,
  TrendingUp,
  Star,
  ShoppingBag,
  Check,
} from 'lucide-react';
import { Product, ProductPack } from '@/types';
import { ALL_PRODUCTS } from '@/data/products';
import { useCart } from '@/context/CartContext';
import ProductBadges from '@/components/ProductBadges';
import CarouselDots from '@/components/CarouselDots';
import {
  rankMostViewedProducts,
  resolveRecentlyViewedProducts,
} from '@/lib/viewHistory';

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

  const handleQuickAdd = (product: Product, pack: ProductPack) => {
    addToCart(product, pack, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1800);
  };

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
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none touch-pan-x pb-2"
      >
        {items.map((product) => {
          const pack: ProductPack =
            product.packs && product.packs.length > 0
              ? product.packs[0]
              : {
                  packSize: 1,
                  label: 'Single Pack',
                  price: product.basePrice || 499,
                  originalPrice:
                    product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
                  discount: 'Special Deal',
                };
          const isAdded = addedIds[product.id];
          const viewText = mode === 'most-viewed' ? formatViews(product.viewCount) : '';

          return (
            <div
              key={product.id}
              className="w-[82%] sm:w-[270px] lg:w-[290px] shrink-0 snap-start rounded-2xl bg-white border border-[#E6E2DA] hover:border-[#D5CFC4] p-4 flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3 min-h-[24px]">
                  <ProductBadges product={product} pack={pack} />
                  {viewText && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5C5954] bg-[#F1EFEA] px-2 py-0.5 rounded-full shrink-0">
                      <Eye className="w-3 h-3" />
                      {viewText}
                    </span>
                  )}
                </div>

                <Link
                  href={`/products/${product.id}`}
                  className="relative aspect-[4/3.5] w-full rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] overflow-hidden block"
                >
                  {product.coverVideo && product.videoUrl ? (
                    <LazyVideo
                      src={product.videoUrl}
                      poster={product.image}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="290px"
                      className="object-contain p-2.5 group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </Link>

                <div className="mt-3">
                  <Link href={`/products/${product.id}`}>
                    <h3 className="text-sm font-bold text-[#111111] group-hover:text-[#C81E25] transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-[#5C5954] line-clamp-1 mt-0.5">
                    {product.tagline}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E6E2DA] flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-[#111111]">
                      ₹{pack.price.toLocaleString('en-IN')}
                    </span>
                    {pack.originalPrice > pack.price && (
                      <span className="text-[11px] text-[#8E8980] line-through">
                        ₹{pack.originalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span className="text-[11px] font-medium text-[#5C5954]">
                      {product.rating}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickAdd(product, pack)}
                  className={`py-2 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isAdded
                      ? 'bg-[#1F5E43] text-white'
                      : 'bg-[#111111] hover:bg-[#C81E25] text-white'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </>
                  )}
                </button>
              </div>
            </div>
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
