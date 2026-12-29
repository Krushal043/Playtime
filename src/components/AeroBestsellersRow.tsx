'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, Heart, ShoppingBag, Check, ArrowRight, Eye } from 'lucide-react';
import { Product, ProductPack } from '@/types';
import { ProductCardSkeleton } from '@/components/Skeleton';
import ProductBadges from '@/components/ProductBadges';
import CarouselDots from '@/components/CarouselDots';
import LazyVideo from '@/components/common/LazyVideo';
import EmptyState from '@/components/common/EmptyState';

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
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [selectedPackIndexMap, setSelectedPackIndexMap] = useState<Record<string, number>>({});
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

  const toggleFav = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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

    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1400);
  };

  return (
    <section id="flagship-section" className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 w-full">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-3xl font-bold text-[#111111] tracking-tight truncate">
              Bestseller Formulations
            </h2>
            <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1EFEA] text-[#5C5954] border border-[#E6E2DA]">
              {visibleProducts.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5C5954] mt-0.5 sm:mt-1 truncate">
            AYUSH-certified botanicals shipped in unmarked plain packaging
          </p>
        </div>

        <Link
          href="/catalog"
          className="shrink-0 text-xs font-semibold text-[#111111] hover:text-[#C81E25] transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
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
        className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-x-visible snap-x snap-mandatory scrollbar-none touch-pan-x pb-1 sm:pb-0"
      >
        {loading ? (
          <>
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
          </>
        ) : (
          visibleProducts.map((product) => {
            const packs =
              product.packs && product.packs.length > 0
                ? product.packs
                : [
                    {
                      packSize: 1,
                      label: 'Single Pack',
                      price: product.basePrice || 499,
                      originalPrice:
                        product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
                      discount: 'Special Deal',
                    },
                  ];
            const currentPackIdx = selectedPackIndexMap[product.id] ?? 0;
            const pack = packs[currentPackIdx] || packs[0];
            const isFav = favorites[product.id];
            const isAdded = addedIds[product.id];

            return (
              <div
                key={product.id}
                className="w-full sm:w-auto shrink-0 sm:shrink snap-center group relative rounded-2xl bg-white border border-[#E6E2DA] hover:border-[#D5CFC4] p-4 shadow-[0_1px_2px_rgba(17,17,17,0.03)] hover:shadow-[0_12px_28px_-12px_rgba(17,17,17,0.12)] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Top Row: Badges & Wishlist */}
                  <div className="flex items-start justify-between gap-2 mb-3 min-h-[26px]">
                    <ProductBadges product={product} pack={pack} />

                    <button
                      type="button"
                      onClick={() => toggleFav(product.id)}
                      className="w-7 h-7 rounded-full hover:bg-[#F1EFEA] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                      aria-label="Wishlist"
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${
                          isFav ? 'fill-[#C81E25] text-[#C81E25]' : 'text-[#8E8980]'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Product Image Stage */}
                  <div className="relative w-full aspect-[4/3.4] sm:aspect-[4/3.6] rounded-xl bg-[#F1EFEA] overflow-hidden img-zoom-container">
                    <Link
                      href={`/products/${product.id}`}
                      className="relative w-full h-full block"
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
                          sizes="(max-width: 640px) 92vw, 300px"
                          className="object-cover object-center"
                        />
                      )}
                    </Link>

                    {onQuickView && (
                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-[#111111] border border-[#E6E2DA] shadow-xs flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-[#111111] hover:text-white"
                        title="Quick View"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Title & Tagline */}
                  <div className="mt-3.5">
                    <Link href={`/products/${product.id}`} className="block">
                      <h3 className="text-sm font-semibold text-[#111111] group-hover:text-[#C81E25] transition-colors line-clamp-1 leading-snug">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-[#5C5954] line-clamp-1 mt-0.5">
                      {product.tagline}
                    </p>

                    {/* Pack Size Pills */}
                    {packs.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-3">
                        {packs.map((p, pIdx) => (
                          <button
                            key={p.packSize}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setSelectedPackIndexMap((prev) => ({
                                ...prev,
                                [product.id]: pIdx,
                              }));
                            }}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              currentPackIdx === pIdx
                                ? 'bg-[#111111] text-white'
                                : 'bg-[#F1EFEA] text-[#5C5954] hover:text-[#111111]'
                            }`}
                          >
                            {p.packSize}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom: Price, Rating & Add Button */}
                <div className="mt-4 pt-3 border-t border-[#E6E2DA] flex items-center justify-between gap-2.5">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-bold text-[#111111]">
                        ₹{pack.price.toLocaleString('en-IN')}
                      </span>
                      {pack.originalPrice > pack.price && (
                        <span className="text-xs text-[#8E8980] line-through">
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
                    onClick={() => handleAdd(product, pack)}
                    className={`py-2.5 px-5 sm:py-2 sm:px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-200 active:scale-[0.98] ${
                      isAdded
                        ? 'bg-[#1F5E43] text-white'
                        : 'bg-[#111111] hover:bg-[#C81E25] text-white'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Bag</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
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
