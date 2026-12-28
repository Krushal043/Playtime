'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, Heart, ShoppingBag, Check, ChevronLeft, ChevronRight, ArrowRight, Eye } from 'lucide-react';
import { Product, ProductPack } from '@/types';
import { ProductCardSkeleton } from '@/components/Skeleton';

interface AeroBestsellersRowProps {
  products: Product[];
  onAddToCart: (product: Product, pack: ProductPack) => void;
  onQuickView?: (product: Product) => void;
  loading?: boolean;
}

export default function AeroBestsellersRow({
  products,
  onAddToCart,
  onQuickView,
  loading = false,
}: AeroBestsellersRowProps) {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [selectedPackIndexMap, setSelectedPackIndexMap] = useState<Record<string, number>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -280 : 280;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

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
    <section id="flagship-section" className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 w-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-2xl font-black text-[#0A0A0A] uppercase tracking-tight truncate">
              BESTSELLER FORMULATIONS
            </h2>
            <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#EB1B23]/15 text-[#EB1B23]">
              {products.length} Items
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
            Signature Ayurvedic solutions with 100% plain box delivery
          </p>
        </div>

        <Link
          href="/#flagship-section"
          className="hidden sm:flex shrink-0 text-xs font-black text-[#0A0A0A] hover:text-[#EB1B23] transition-colors items-center gap-1 cursor-pointer icon-spin-hover"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Single-Row Horizontal Carousel on Mobile with Floating Edge Arrows, Grid on Tablet/Desktop */}
      <div className="relative">
        <button
          type="button"
          onClick={() => scroll('left')}
          className="sm:hidden absolute left-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 text-[#0A0A0A] flex items-center justify-center shadow-lg active:scale-90 transition-all cursor-pointer"
          aria-label="Previous products"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => scroll('right')}
          className="sm:hidden absolute right-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 text-[#0A0A0A] flex items-center justify-center shadow-lg active:scale-90 transition-all cursor-pointer"
          aria-label="Next products"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div
          ref={scrollContainerRef}
          className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 overflow-x-auto sm:overflow-x-visible pb-2 sm:pb-0 snap-x snap-mandatory scrollbar-none touch-pan-x"
        >
        {loading ? (
          <>
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
          </>
        ) : (
          products.map((product, idx) => {
          const packs = product.packs && product.packs.length > 0 ? product.packs : [{
            packSize: 1,
            label: 'Single Pack',
            price: product.basePrice || 499,
            originalPrice: product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
            discount: 'Special Deal',
          }];
          const currentPackIdx = selectedPackIndexMap[product.id] ?? 0;
          const pack = packs[currentPackIdx] || packs[0];
          const isFav = favorites[product.id];
          const isAdded = addedIds[product.id];

          return (
            <div
              key={product.id}
              className="product-card-3d group relative rounded-3xl bg-white border border-slate-200/90 p-3.5 sm:p-5 shadow-xs flex flex-col justify-between w-[76vw] max-w-[280px] sm:w-auto sm:max-w-none snap-start shrink-0 sm:shrink perspective-container animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              {/* 3D depth shine overlay */}
              <div className="card-3d-shine" />

              <div className="relative z-10">
                {/* Card Top: Badges & Favorite Heart Button */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    {product.badge ? (
                      <span className="shimmer-badge px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#0A0A0A] text-white shadow-xs">
                        {product.badge.split('•')[0]}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs">
                        Ayurvedic
                      </span>
                    )}
                    {pack.discount && (
                      <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 shadow-xs">
                        {pack.discount}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFav(product.id)}
                    className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-all hover:scale-125 active:scale-90"
                    aria-label="Wishlist"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 transition-all duration-300 ${
                        isFav ? 'fill-[#EB1B23] text-[#EB1B23] scale-110' : 'text-slate-400'
                      }`}
                    />
                  </button>
                </div>

                {/* 3D Product Image Stage */}
                <div className="relative w-full h-40 sm:h-48 my-2 flex items-center justify-center bg-gradient-to-b from-slate-50/50 via-white to-slate-100/50 rounded-2xl overflow-hidden group/img img-zoom-container">
                  <Link
                    href={`/products/${product.id}`}
                    className="relative w-full h-full p-3 sm:p-4 flex items-center justify-center"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 80vw, 300px"
                      className="object-contain drop-shadow-md transition-transform duration-700"
                    />
                  </Link>

                  {/* Quick View Button on Hover (always visible on mobile touch) */}
                  {onQuickView && (
                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-slate-800 border border-slate-200 shadow-md flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover/img:opacity-100 transition-all cursor-pointer hover:bg-slate-100 hover:scale-110 active:scale-90"
                      title="Quick View"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#0A0A0A]" />
                    </button>
                  )}
                </div>

                {/* Title & Active Herb */}
                <div className="mt-3">
                  <Link href={`/products/${product.id}`} className="block group/title">
                    <h3 className="text-sm font-black text-[#0A0A0A] group-hover/title:text-[#EB1B23] transition-colors line-clamp-1 tracking-tight">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="hidden sm:block text-[11px] text-slate-500 line-clamp-1 mt-0.5 font-medium">
                    {product.tagline}
                  </p>

                  {/* Quick Pack Size Pills directly on Card */}
                  {packs.length > 1 && (
                    <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-slate-100">
                      <span className="text-[9px] font-black uppercase text-slate-400">Pack:</span>
                      {packs.map((p, pIdx) => (
                        <button
                          key={p.packSize}
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSelectedPackIndexMap((prev) => ({ ...prev, [product.id]: pIdx }));
                          }}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-black cursor-pointer transition-all ${
                            currentPackIdx === pIdx
                              ? 'bg-[#0A0A0A] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {p.packSize}x
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Stock Scarcity & Dispatch Alert (desktop/tablet only) */}
                  <div className="hidden sm:flex items-center gap-1.5 mt-2 text-[10px] text-amber-700 font-bold bg-amber-50/80 px-2 py-0.5 rounded-md border border-amber-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span>Only 6 left in stock • Same-day plain dispatch</span>
                  </div>
                </div>
              </div>

              {/* Bottom: Price, Rating & Action */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 relative z-10">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-black text-[#0A0A0A]">
                      ₹{pack.price.toLocaleString('en-IN')}
                    </span>
                    {pack.originalPrice > pack.price && (
                      <span className="text-[11px] text-slate-400 line-through font-semibold">
                        ₹{pack.originalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-[11px] font-bold text-slate-600">{product.rating}</span>
                  </div>
                </div>

                {/* Add to Bag with ripple */}
                <button
                  type="button"
                  onClick={() => handleAdd(product, pack)}
                  className={`ripple-container py-2.5 px-4 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all duration-300 active:scale-95 magnetic-btn btn-press-pulse ${
                    isAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gradient-to-r from-[#0A0A0A] via-[#C4121A] to-[#EB1B23] hover:from-[#0A0A0A] hover:to-[#EB1B23] text-white shadow-sm hover:shadow-md'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3 h-3" />
                      <span>Bag</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          );
        }))}
        </div>
      </div>
    </section>
  );
}
