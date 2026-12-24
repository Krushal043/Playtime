'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { 
  ArrowRight, 
  ArrowLeft, 
  ArrowUpRight, 
  Heart, 
  ShoppingBag, 
  Star, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Leaf,
  Clock,
  Zap
} from 'lucide-react';
import { CategoryType, Product, ProductPack } from '@/types';
import { LAUNCH_PRODUCTS } from '@/data/products';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface AeroBentoCategoriesProps {
  onSelectCategory: (cat: CategoryType) => void;
  onAddToCart?: (product: Product, pack: ProductPack) => void;
}

interface BentoCategoryItem {
  id: CategoryType;
  productId: string;
  categoryTag: string;
  title: string;
  formulationName: string;
  subtitle: string;
  detailedBenefit: string;
  botanicalActives: string;
  bullets: string[];
  price: number;
  originalPrice: number;
  discount: string;
  rating: number;
  reviewCount: number;
  badge: string;
  image: string;
  actionText: string;
}

export default function AeroBentoCategories({ onSelectCategory, onAddToCart }: AeroBentoCategoriesProps) {
  const sectionRef = useScrollReveal<HTMLElement>();
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const bentoItems: BentoCategoryItem[] = [
    {
      id: 'extend' as CategoryType,
      productId: 'pt-extend-spray',
      categoryTag: 'Targeted Protocol • Flagship 01',
      title: 'Climax & Intimacy Endurance',
      formulationName: 'Extend Long Last Delay Spray (50g)',
      subtitle: 'Transfer-free Ayurvedic micro-absorption sprays engineered for prolonged duration.',
      detailedBenefit: 'Standardized clove extract (>85% Eugenol) & Pudina Satva desensitize hyper-responsive nerve endings naturally in 10 minutes without chemical numbness.',
      botanicalActives: '98% Pure Eugenol • Lavang • Mentha Leaf',
      bullets: [
        'Zero partner transfer — 100% safe for oral contact',
        'Preserves natural erection firmness & peak sensation',
        'Fast 10-minute non-greasy micro-absorption'
      ],
      price: 499,
      originalPrice: 699,
      discount: '28% OFF',
      rating: 4.9,
      reviewCount: 3840,
      badge: 'Micro-Absorption',
      image: 'https://images.unsplash.com/photo-1608248597358-1e4e69d7634f?w=800&auto=format&fit=crop&q=80',
      actionText: 'Explore Extend Protocol',
    },
    {
      id: 'supplements' as CategoryType,
      productId: 'pt-shilajit-gold',
      categoryTag: 'Ayurvedic Vitality • 18,000+ ft',
      title: 'Himalayan Shilajit & Core Vitality',
      formulationName: 'Pure Himalayan Shilajit Gold Resin (20g)',
      subtitle: 'Pure 24K Gold Swarna Bhasma resin harvested at 18,000+ ft for core cellular energy.',
      detailedBenefit: 'Purified through classical Agnitapi Shodhana. Enriched with nano Swarna Bhasma and >75% active Fulvic Acid to supercharge cellular ATP and physical stamina.',
      botanicalActives: '24K Swarna Bhasma • >75% Fulvic Acid • Ashwagandha',
      bullets: [
        'Increases cellular ATP energy & physical stamina',
        'NABL 3rd-party lab certified: 0% heavy metals',
        'Includes handcrafted brass dosing spoon'
      ],
      price: 999,
      originalPrice: 1399,
      discount: '29% OFF',
      rating: 5.0,
      reviewCount: 3420,
      badge: '24K Gold Swarna',
      image: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=800&auto=format&fit=crop&q=80',
      actionText: 'Explore Shilajit Protocol',
    },
    {
      id: 'lubes' as CategoryType,
      productId: 'pt-extend-spray', // fallback
      categoryTag: 'Sensual Care • 100% Botanical',
      title: 'Organic Botanical Lubes & Glides',
      formulationName: 'Silk Touch Organic Aloe Hydration Glide (100ml)',
      subtitle: 'Silk-smooth botanical hydration formulated with aloe and seaweed. Zero irritation.',
      detailedBenefit: 'Ultra-pure water-soluble glide enriched with Aloe Vera and Irish Seaweed. pH-balanced for intimate harmony with zero parabens, glycerin, or synthetic fragrances.',
      botanicalActives: 'Organic Aloe Vera • Irish Seaweed • Vitamin E',
      bullets: [
        '100% condom compatible & ultra long-lasting slip',
        'Hypoallergenic, non-sticky & rinses cleanly with water',
        'Gynecologically & dermatologically approved'
      ],
      price: 399,
      originalPrice: 599,
      discount: '33% OFF',
      rating: 4.8,
      reviewCount: 1960,
      badge: 'Zero Irritation',
      image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=80',
      actionText: 'Explore Organic Glides',
    },
    {
      id: 'couples' as CategoryType,
      productId: 'pt-power-duo-bundle',
      categoryTag: 'Couples Ritual • Save 35%',
      title: 'Couples & Date Night Discovery Kits',
      formulationName: 'The Power Duo Bedroom Kit (Extend + Shilajit)',
      subtitle: 'Curated intimate discovery boxes designed for couples to explore deeper together.',
      detailedBenefit: 'Complete two-step clinical synergy pairing Extend Micro-Absorption Spray for prolonged duration with Himalayan Gold Resin for core energy and mutual intimate connection.',
      botanicalActives: 'Dual-Action Synergy • Delay Spray + Gold Resin',
      bullets: [
        'Curated bedroom synergy for synchronized climax',
        'Includes complimentary discreet intimate guide',
        'Pre-packed in confidential luxury plain dispatch box'
      ],
      price: 1299,
      originalPrice: 1999,
      discount: '35% OFF',
      rating: 4.9,
      reviewCount: 2180,
      badge: 'Complete Ritual',
      image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&auto=format&fit=crop&q=80',
      actionText: 'Explore Couples Kits',
    },
  ];

  const categoryPills = [
    { label: 'All Solutions', value: 'All' },
    { label: 'Climax & Endurance', value: 'extend' },
    { label: 'Shilajit & Vitality', value: 'supplements' },
    { label: 'Organic Lubes & Glides', value: 'lubes' },
    { label: 'Couples & Date Night', value: 'couples' },
  ];

  const currentFeatured = bentoItems[activeSlideIndex % bentoItems.length];

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSlideIndex((prev) => (prev === 0 ? bentoItems.length - 1 : prev - 1));
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSlideIndex((prev) => (prev === bentoItems.length - 1 ? 0 : prev + 1));
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectCategoryItem = (cat: CategoryType) => {
    onSelectCategory(cat);
  };

  const handleQuickAdd = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onAddToCart) {
      onSelectCategory('all');
      return;
    }
    const prod = LAUNCH_PRODUCTS.find((p) => p.id === productId) || LAUNCH_PRODUCTS[0];
    if (prod && prod.packs?.[0]) {
      onAddToCart(prod, prod.packs[0]);
    }
  };

  return (
    <section ref={sectionRef} id="bento-categories" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full">
      
      {/* Outer Bento Container Shell matching luxury spatial UI */}
      <div className="reveal rounded-[2.5rem] bg-gradient-to-b from-[#f8f9fc] to-[#eef2f6] border border-slate-200/90 p-5 sm:p-7 lg:p-9 shadow-[0_10px_40px_-15px_rgba(10,10,10,0.06)] relative overflow-hidden">
        
        {/* ========================================================
            TOP SECTION HEADER & CATEGORY PILL FILTER BAR
           ======================================================== */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            {/* Top pill badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/85 border border-slate-200/90 shadow-2xs mb-2.5 animate-badge-pop">
              <Sparkles className="w-3.5 h-3.5 text-[#007BA7]" />
              <span className="text-[11px] font-black uppercase tracking-wider text-[#0A0A0A]">
                Targeted Formulations &bull; Clinically Proven
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D95] animate-pulse" />
              <span className="text-[10px] font-bold text-slate-500">AYUSH Approved</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0A0A0A] tracking-tight">
              Explore Targeted Intimacy Solutions
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl font-medium">
              Ayurvedic formulations engineered for prolonged stamina, cellular energy, and deeper mutual connection.
            </p>
          </div>

          {/* Horizontal scrollable category pill chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categoryPills.map((pill) => {
              const isActive = selectedFilter === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => {
                    setSelectedFilter(pill.value);
                    if (pill.value !== 'All') {
                      const idx = bentoItems.findIndex((item) => item.id === pill.value);
                      if (idx !== -1) setActiveSlideIndex(idx);
                      onSelectCategory(pill.value as CategoryType);
                    }
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                    isActive
                      ? 'bg-[#0A0A0A] text-white shadow-xs'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/80 hover:text-[#0A0A0A] shadow-2xs'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            BENTO GRID (Matching user reference layout)
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* ------------------------------------------------------
              LEFT TALL CARD: Featured Formulation Spotlight
              With 3D product stage, frosted card & slider controls
             ------------------------------------------------------ */}
          <div className="lg:col-span-4 bg-white rounded-[2rem] p-6 sm:p-7 border border-slate-200/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between min-h-[580px] relative overflow-hidden group">
            
            {/* Card Header */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#007BA7] bg-[#007BA7]/10 border border-[#007BA7]/20 px-2.5 py-0.5 rounded-full">
                  {currentFeatured.categoryTag}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-black shadow-2xs">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{currentFeatured.rating}</span>
                  <span className="text-[10px] text-amber-700 font-semibold">({currentFeatured.reviewCount.toLocaleString()})</span>
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight leading-tight">
                  {currentFeatured.title}
                </h3>
                <p className="text-xs font-semibold text-slate-500 line-clamp-1">
                  {currentFeatured.formulationName}
                </p>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="text-2xl font-black text-[#0A0A0A]">
                    ₹{currentFeatured.price}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 line-through">
                    ₹{currentFeatured.originalPrice}
                  </span>
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    {currentFeatured.discount}
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Center Stage: 3D Product Image + Layered Frosted Glass Card */}
            <div 
              onClick={() => handleSelectCategoryItem(currentFeatured.id)}
              className="relative my-4 flex-1 flex flex-col items-center justify-center cursor-pointer min-h-[260px]"
            >
              {/* Product cutout image with soft ambient glow */}
              <div className="relative w-full h-52 transition-transform duration-700 ease-out group-hover:scale-105">
                <div className="absolute inset-0 bg-radial from-[#007BA7]/10 via-transparent to-transparent blur-xl pointer-events-none" />
                <Image
                  src={currentFeatured.image}
                  alt={currentFeatured.title}
                  fill
                  className="object-contain drop-shadow-xl"
                  sizes="(max-width: 768px) 100vw, 35vw"
                />
              </div>

              {/* Frosted Glass Overlay Card (as shown in reference) */}
              <div className="w-full bg-white/90 backdrop-blur-md rounded-2xl p-4 border border-white/90 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.08)] mt-2 transition-all group-hover:bg-white">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#0A0A0A] text-white">
                    {currentFeatured.badge}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">&bull;</span>
                  <span className="text-[10px] font-bold text-slate-500">{currentFeatured.botanicalActives}</span>
                </div>

                <p className="text-xs text-slate-600 font-medium line-clamp-2 leading-relaxed">
                  {currentFeatured.detailedBenefit}
                </p>

                {/* Bullets */}
                <div className="space-y-1 my-2">
                  {currentFeatured.bullets.slice(0, 2).map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-1.5 text-[11px] text-slate-700 font-medium">
                      <CheckCircle2 className="w-3 h-3 text-[#007BA7] shrink-0" />
                      <span className="truncate">{bullet}</span>
                    </div>
                  ))}
                </div>

                {/* Interactive Action Row on Frosted Card */}
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(currentFeatured.productId, e)}
                    className="px-3.5 py-1.5 rounded-full bg-[#0A0A0A] hover:bg-[#007BA7] text-white text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    <span>Quick Add &bull; ₹{currentFeatured.price}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(currentFeatured.id, e)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
                    title="Save to favorites"
                  >
                    <Heart 
                      className={`w-4 h-4 transition-colors ${
                        favorites[currentFeatured.id] ? 'fill-[#FF2D95] text-[#FF2D95]' : 'text-slate-500 hover:text-[#FF2D95]'
                      }`} 
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Slider Navigation: [← Prev] 01 / 04 [Next →] */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handlePrevSlide}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                title="Previous formulation"
              >
                <ArrowLeft className="w-4 h-4 text-slate-700" />
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-[#0A0A0A] tracking-wider select-none">
                  0{((activeSlideIndex % bentoItems.length) + 1)} / 0{bentoItems.length}
                </span>
                <span className="text-[11px] font-bold text-slate-400">&bull; Browse Solutions</span>
              </div>

              <button
                type="button"
                onClick={handleNextSlide}
                className="w-10 h-10 rounded-full bg-[#0A0A0A] hover:bg-[#007BA7] text-white shadow-md active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                title="Next formulation"
              >
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

          </div>

          {/* ------------------------------------------------------
              RIGHT SECTION: Top 2 Cards + Bottom Popular Formulations
             ------------------------------------------------------ */}
          <div className="lg:col-span-8 flex flex-col gap-6">

            {/* TOP ROW: Himalayan Shilajit (Wide) + Couples Kits (Compact) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
              
              {/* TOP LEFT WIDE CARD: Himalayan Shilajit & Vitality */}
              <div 
                onClick={() => handleSelectCategoryItem('supplements')}
                className="sm:col-span-7 bg-white rounded-[2rem] p-6 sm:p-7 border border-slate-200/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden group cursor-pointer hover:shadow-[0_15px_35px_rgb(0,0,0,0.08)] transition-all min-h-[250px]"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-[260px]">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200">
                        18,000+ ft Altitude
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-600">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>5.0</span>
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight leading-tight">
                      Himalayan Shilajit &amp; Vitality
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      Pure 24K Gold Swarna Bhasma resin harvested at 18,000+ ft for core cellular energy.
                    </p>

                    {/* Feature Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-700">
                        &gt;75% Fulvic Acid
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-700">
                        24K Gold Dust
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-700">
                        0% Heavy Metals
                      </span>
                    </div>
                  </div>

                  {/* 3D Shilajit Jar Image */}
                  <div className="relative w-36 h-28 sm:w-44 sm:h-32 shrink-0 self-center sm:self-auto transition-transform duration-500 group-hover:scale-105">
                    <div className="absolute inset-0 bg-radial from-amber-400/20 via-transparent to-transparent blur-lg" />
                    <Image
                      src="https://images.unsplash.com/photo-1617897903246-719242758050?w=500&auto=format&fit=crop&q=80"
                      alt="Pure Himalayan Shilajit"
                      fill
                      className="object-contain drop-shadow-md"
                      sizes="(max-width: 768px) 160px, 180px"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100/90 text-xs font-bold text-slate-500 mt-2">
                  <span className="text-[#0A0A0A] font-black">From ₹999 &bull; Free Brass Dosing Spoon</span>
                  <span className="text-[#007BA7] font-black flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Explore Shilajit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* TOP RIGHT COMPACT CARD: Couples & Date Night Discovery Kits */}
              <div
                onClick={() => handleSelectCategoryItem('couples')}
                className="sm:col-span-5 bg-white rounded-[2rem] p-6 border border-slate-200/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden group cursor-pointer hover:shadow-[0_15px_35px_rgb(0,0,0,0.08)] transition-all min-h-[250px]"
              >
                <div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FF2D95]/10 text-[#FF2D95] border border-[#FF2D95]/20 mb-1.5">
                    <span>Couples Ritual &bull; Save 35%</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-[#0A0A0A] tracking-tight leading-snug">
                    Couples &amp; Date Night Kits
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    Curated intimate discovery boxes designed for couples to explore deeper together.
                  </p>
                </div>

                {/* Couples Image */}
                <div className="relative w-full h-24 my-1 rounded-xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                  <Image
                    src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&auto=format&fit=crop&q=80"
                    alt="Couples Date Night Kits"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                </div>

                {/* Bottom Action: Explore Date Night + Circular [↗] Button */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs font-black text-[#0A0A0A]">
                    Explore Date Night
                  </span>
                  <div className="w-9 h-9 rounded-full bg-[#0A0A0A] group-hover:bg-[#FF2D95] text-white flex items-center justify-center transition-all shadow-md group-hover:rotate-45">
                    <ArrowUpRight className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>

            </div>

            {/* BOTTOM SECTION: Popular Intimacy Solutions + 3 Branded Mini Cards (Enlarged) */}
            <div className="space-y-4">
              
              {/* Header row: Popular Targeted Formulations + View all */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-[#0A0A0A] tracking-tight">
                    Popular Targeted Formulations
                  </h3>
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
                    Doctor Verified &bull; 100% Plain Confidential Packaging Guaranteed
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory('all')}
                  className="text-xs font-bold text-slate-600 hover:text-[#007BA7] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>View all solutions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3 Branded Color-Blocked Mini Cards - Enlarged Height & Prominence */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                {/* MINI CARD 1: Warm Terracotta Rose (#c87661) -> Climax & Endurance */}
                <div 
                  onClick={() => handleSelectCategoryItem('extend')}
                  className="bg-gradient-to-br from-[#c87661] to-[#b45d47] text-white rounded-[2rem] p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all cursor-pointer relative overflow-hidden group min-h-[290px]"
                >
                  {/* Top Bar: Title, Rating, Heart */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm sm:text-base font-black text-white truncate block">
                        Climax &amp; Endurance
                      </span>
                      <span className="text-xs text-white/80 font-medium">Extend Delay Spray (50g)</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black text-white">
                        <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>4.9</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite('mini-extend', e)}
                        className="w-7 h-7 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2D95] flex items-center justify-center transition-all cursor-pointer"
                        title="Like"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favorites['mini-extend'] ? 'fill-[#FF2D95] text-[#FF2D95]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Center Image - Guaranteed loading with rounded card container */}
                  <div className="relative w-full h-36 sm:h-40 my-3 rounded-2xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                    <Image
                      src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&auto=format&fit=crop&q=80"
                      alt="Climax & Endurance"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 220px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-black text-white">
                      10-Min Micro-Absorption
                    </span>
                  </div>

                  {/* Bottom Pill: Shop ₹499 + Action */}
                  <div className="w-full bg-white/25 hover:bg-white/35 backdrop-blur-md rounded-full px-4 py-2 flex items-center justify-between text-xs font-black text-white transition-all">
                    <span>Shop ₹499</span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd('pt-extend-spray', e)}
                      className="w-6 h-6 rounded-full bg-white text-[#c87661] flex items-center justify-center hover:scale-110 transition-transform shadow-2xs"
                      title="Add to cart"
                    >
                      <ShoppingBag className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* MINI CARD 2: Luxury Jet Black (#0A0A0A) -> Himalayan Shilajit & Vitality */}
                <div 
                  onClick={() => handleSelectCategoryItem('supplements')}
                  className="bg-gradient-to-br from-[#18191d] to-[#0A0A0A] border border-slate-800 text-white rounded-[2rem] p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all cursor-pointer relative overflow-hidden group min-h-[290px]"
                >
                  {/* Top Bar: Title, Rating, Heart */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm sm:text-base font-black text-white truncate block">
                        Shilajit &amp; Vitality
                      </span>
                      <span className="text-xs text-slate-400 font-medium">24K Gold Resin (20g)</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-black text-white">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>5.0</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite('mini-shilajit', e)}
                        className="w-7 h-7 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#FF2D95] flex items-center justify-center transition-all cursor-pointer"
                        title="Like"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favorites['mini-shilajit'] ? 'fill-[#FF2D95] text-[#FF2D95]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Center Image */}
                  <div className="relative w-full h-36 sm:h-40 my-3 rounded-2xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                    <Image
                      src="https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&auto=format&fit=crop&q=80"
                      alt="Himalayan Shilajit & Vitality"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 220px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-black text-white">
                      Pure 24K Gold Swarna
                    </span>
                  </div>

                  {/* Bottom Pill: Shop ₹999 + Action */}
                  <div className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full px-4 py-2 flex items-center justify-between text-xs font-black text-white transition-all">
                    <span>Shop ₹999</span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd('pt-shilajit-gold', e)}
                      className="w-6 h-6 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center hover:scale-110 transition-transform shadow-2xs"
                      title="Add to cart"
                    >
                      <ShoppingBag className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* MINI CARD 3: Deep Slate Cerulean (#1e3a47) -> Organic Lubes & Glides */}
                <div 
                  onClick={() => handleSelectCategoryItem('lubes')}
                  className="bg-gradient-to-br from-[#244b5c] to-[#16333f] text-white rounded-[2rem] p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all cursor-pointer relative overflow-hidden group min-h-[290px]"
                >
                  {/* Top Bar: Title, Rating, Heart */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm sm:text-base font-black text-white truncate block">
                        Organic Glides &amp; Lubes
                      </span>
                      <span className="text-xs text-white/80 font-medium">Aloe Vera &amp; Seaweed</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black text-white">
                        <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>4.8</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite('mini-lubes', e)}
                        className="w-7 h-7 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2D95] flex items-center justify-center transition-all cursor-pointer"
                        title="Like"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favorites['mini-lubes'] ? 'fill-[#FF2D95] text-[#FF2D95]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Center Image */}
                  <div className="relative w-full h-36 sm:h-40 my-3 rounded-2xl overflow-hidden shadow-sm transition-transform duration-500 group-hover:scale-105">
                    <Image
                      src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&auto=format&fit=crop&q=80"
                      alt="Organic Lubes & Glides"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 220px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-black text-white">
                      Zero Irritation Formula
                    </span>
                  </div>

                  {/* Bottom Pill: Shop ₹399 + Action */}
                  <div className="w-full bg-white/25 hover:bg-white/35 backdrop-blur-md rounded-full px-4 py-2 flex items-center justify-between text-xs font-black text-white transition-all">
                    <span>Shop ₹399</span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd('pt-extend-spray', e)}
                      className="w-6 h-6 rounded-full bg-white text-[#16333f] flex items-center justify-center hover:scale-110 transition-transform shadow-2xs"
                      title="Add to cart"
                    >
                      <ShoppingBag className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}
