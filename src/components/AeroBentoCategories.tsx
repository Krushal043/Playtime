'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { ArrowRight, ShoppingBag, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { CategoryType, Product, ProductPack } from '@/types';
import { LAUNCH_PRODUCTS } from '@/data/products';

interface AeroBentoCategoriesProps {
  onSelectCategory: (cat: CategoryType) => void;
  onAddToCart?: (product: Product, pack: ProductPack) => void;
}

interface BentoCategoryItem {
  id: CategoryType;
  productId: string;
  categoryTag: string;
  title: string;
  subtitle: string;
  price: number;
  rating: number;
  image: string;
}

export default function AeroBentoCategories({
  onSelectCategory,
  onAddToCart,
}: AeroBentoCategoriesProps) {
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
    }, 4000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const bentoItems: BentoCategoryItem[] = [
    {
      id: 'extend' as CategoryType,
      productId: 'pt-extend-spray',
      categoryTag: 'Endurance Protocol',
      title: 'Climax & Intimacy Endurance',
      subtitle:
        'Standardized clove extract & Pudina Satva for transfer-free performance in 10 minutes.',
      price: 499,
      rating: 4.9,
      image:
        'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451357/raftaar/images/aye5knuj7kz8jbs7lprc.jpg',
    },
    {
      id: 'supplements' as CategoryType,
      productId: 'pt-shilajit-gold',
      categoryTag: 'Himalayan Vitality',
      title: 'Pure Shilajit & Core Energy',
      subtitle:
        '24K Gold Swarna Bhasma resin harvested at 18,000+ ft with >75% active Fulvic Acid.',
      price: 999,
      rating: 5.0,
      image:
        'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451359/raftaar/images/yhnktgilotbs8qows5er.jpg',
    },
    {
      id: 'lubes' as CategoryType,
      productId: 'pt-extend-spray',
      categoryTag: 'Botanical Glide',
      title: 'Organic Lubes & Hydration',
      subtitle:
        'Water-soluble aloe and Irish seaweed hydration. pH-balanced and zero synthetic fragrance.',
      price: 399,
      rating: 4.8,
      image:
        'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451384/raftaar/images/aafomnjf20wsj2neik1m.jpg',
    },
    {
      id: 'couples' as CategoryType,
      productId: 'pt-power-duo-bundle',
      categoryTag: 'Couples Ritual • Save 35%',
      title: 'Couples & Date Night Kits',
      subtitle:
        'Curated two-step intimacy kits pairing endurance spray with Himalayan Gold resin.',
      price: 1299,
      rating: 4.9,
      image:
        'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451375/raftaar/images/sp4kqcmpfjxodwjuufbl.jpg',
    },
  ];

  const handleQuickAdd = (e: React.MouseEvent, item: BentoCategoryItem) => {
    e.stopPropagation();
    if (!onAddToCart) return;
    const prod =
      LAUNCH_PRODUCTS.find((p) => p.id === item.productId) || LAUNCH_PRODUCTS[0];
    const pack = prod.packs?.[0] || {
      packSize: 1,
      label: 'Single Pack',
      price: item.price,
      originalPrice: Math.round(item.price * 1.35),
      discount: 'Special Deal',
    };
    onAddToCart(prod, pack);
  };

  return (
    <section
      id="bento-categories"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full"
    >
      {/* Section Header */}
      <div className="flex items-end justify-between gap-4 mb-6 sm:mb-7">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25] mb-1.5">
            Targeted Collections
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
            Formulated by concern
          </h2>
          <p className="hidden sm:block text-xs sm:text-sm text-[#5C5954] max-w-md mt-1">
            Explore clean, doctor-reviewed Ayurvedic essentials tailored to your routine.
          </p>
        </div>

        {/* Mobile Arrow Scroll Controls */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="w-8 h-8 rounded-full bg-white border border-[#E6E2DA] text-[#111111] hover:border-[#111111] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Previous collection"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="w-8 h-8 rounded-full bg-[#111111] border border-[#111111] text-white hover:bg-[#C81E25] hover:border-[#C81E25] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Next collection"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1-Column Arrow-Scroll on Mobile -> 2x2 Editorial Grid on Tablet/Desktop */}
      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex md:grid md:grid-cols-2 gap-4 sm:gap-5 overflow-x-auto md:overflow-x-visible snap-x snap-mandatory scrollbar-none touch-pan-x pb-1 md:pb-0"
      >
        {bentoItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectCategory(item.id)}
            className="group relative rounded-2xl overflow-hidden bg-[#111111] border border-[#E6E2DA] min-h-[220px] sm:aspect-[16/9.5] cursor-pointer w-full md:w-auto shrink-0 md:shrink snap-center"
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-center opacity-85 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

            {/* Top Row */}
            <div className="absolute top-3.5 left-3.5 right-3.5 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#111111] text-[10px] sm:text-[11px] font-semibold">
                {item.categoryTag}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[11px] font-medium">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {item.rating.toFixed(1)}
              </span>
            </div>

            {/* Bottom Content */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3 text-white">
              <div className="min-w-0 max-w-md">
                <h3 className="text-base sm:text-xl font-bold tracking-tight truncate sm:whitespace-normal">
                  {item.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-white/80 mt-0.5 sm:mt-1 line-clamp-2 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onAddToCart && (
                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, item)}
                    className="px-3.5 py-2 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#111111] backdrop-blur-sm border border-white/25 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>₹{item.price}</span>
                  </button>
                )}
                <span className="w-9 h-9 rounded-full bg-white text-[#111111] group-hover:bg-[#C81E25] group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
