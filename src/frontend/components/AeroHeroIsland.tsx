'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, EyeOff, ShieldCheck, Star } from 'lucide-react';
import { Product } from '@/shared/types';
import { useSettings } from '@/frontend/context/SettingsContext';
import { HeroSkeleton } from '@/frontend/components/Skeleton';

interface AeroHeroIslandProps {
  flagship?: Product;
  onShopClick: () => void;
  onQuizClick: () => void;
}

export default function AeroHeroIsland({
  flagship,
  onShopClick,
  onQuizClick,
}: AeroHeroIslandProps) {
  const { settings, loading } = useSettings();
  if (loading) {
    return <HeroSkeleton />;
  }
  const hero = settings.hero_section;
  const flagshipImage =
    flagship?.image ||
    'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451385/raftaar/images/okqwmhygumx5eahu2bvo.jpg';

  return (
    <section className="w-full bg-[#FFFFFF] border-b border-[#E6E2DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
          {/* Left Column: Editorial Typography & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-3.5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5954]">
              <span className="w-4 sm:w-5 h-[1px] bg-[#C81E25]" />
              <span>{hero?.tagText || 'Ayurvedic Intimate Wellness'}</span>
            </div>

            <h1 className="text-[26px] leading-[1.14] sm:text-5xl lg:text-[54px] font-bold text-[#111111] tracking-[-0.025em] sm:leading-[1.08]">
              {hero?.heading1 || 'Botanical science for'}{' '}
              <span className="font-editorial italic font-semibold text-[#C81E25]">
                {hero?.headingGreen || 'endurance'}
              </span>
              {hero?.headingGradient ? `, ${hero.headingGradient}` : ', intimacy & calm confidence.'}
            </h1>

            <p className="text-[#5C5954] text-[13px] sm:text-base font-normal max-w-xl leading-relaxed">
              {hero?.subtitle ||
                'Transfer-free Ayurvedic formulations and lab-tested Himalayan Shilajit—crafted for real performance without synthetic numbness. Delivered in 100% plain, unmarked packaging.'}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={onShopClick}
                className="bg-[#111111] hover:bg-[#C81E25] text-white px-4 sm:px-7 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-colors duration-200 group"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={onQuizClick}
                className="bg-transparent hover:bg-[#F1EFEA] text-[#111111] border border-[#D5CFC4] hover:border-[#111111] px-3 sm:px-6 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide cursor-pointer transition-colors duration-200 text-center"
              >
                30s Quiz
              </button>
            </div>

            {/* Clean Trust Row */}
            <div className="pt-3 sm:pt-4 border-t border-[#E6E2DA] flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-[11px] sm:text-xs text-[#5C5954]">
              <div className="flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-[#1F5E43] shrink-0" />
                <span className="font-medium text-[#111111]">100% Plain Box Delivery</span>
              </div>
              <div className="hidden sm:block w-[1px] h-3.5 bg-[#E6E2DA]" />
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C81E25] shrink-0" />
                <span className="font-medium text-[#111111]">AYUSH &amp; NABL Lab Tested</span>
              </div>
              <div className="hidden sm:block w-[1px] h-3.5 bg-[#E6E2DA]" />
              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                <span className="font-semibold text-[#111111]">4.9</span>
                <span>(10,000+ Couples)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Studio Product Stage (Desktop & Tablet) */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="relative w-full aspect-[16/10] sm:aspect-[4/3.8] rounded-2xl overflow-hidden bg-[#F1EFEA] border border-[#E6E2DA]">
              <Image
                src={flagshipImage}
                alt={flagship?.name || 'Raftaar Flagship Formulation'}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center"
                priority
              />

              {/* Subtle bottom gradient for legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />

              {/* Top-left minimal label */}
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-[#E6E2DA] px-3 py-1.5 rounded-full text-[11px] font-semibold text-[#111111]">
                Flagship Formulation
              </div>

              {/* Bottom editorial caption */}
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/80 font-medium">
                    98% Standardized Clove Satva
                  </p>
                  <p className="text-base sm:text-lg font-semibold leading-tight mt-0.5">
                    {flagship?.name || 'Extend Herbal Delay Spray'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onShopClick}
                  className="shrink-0 bg-white text-[#111111] hover:bg-[#C81E25] hover:text-white px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                >
                  ₹{flagship?.packs?.[0]?.price || flagship?.basePrice || 499}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
