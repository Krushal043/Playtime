'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { ArrowRight, EyeOff, ShieldCheck, Zap, Star, Sparkles } from 'lucide-react';
import { Product } from '@/types';
import { use3DTilt } from '@/hooks/use3DTilt';
import { useParallax } from '@/hooks/useParallax';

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
  // 3D tilt ONLY on the product image stage
  const { ref: imgRef, handlers: imgHandlers } = use3DTilt<HTMLDivElement>({
    maxDeg: 14,
    scale: 1.04,
    perspective: 800,
  });

  // Parallax slow drift for ambient blobs
  const blobRef1 = useParallax<HTMLDivElement>(0.2);
  const blobRef2 = useParallax<HTMLDivElement>(0.35);

  // Text entrance cascade on mount
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    // Staggered entrance for pill → title → subtitle → CTAs → badges
    const items = el.querySelectorAll<HTMLElement>('[data-entrance]');
    items.forEach((item, i) => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(24px)';
      item.style.transition = 'none';
      setTimeout(() => {
        item.style.transition = `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1}s, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1}s`;
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
      }, 80);
    });
  }, []);

  return (
    <section ref={sectionRef} className="w-full pt-1 pb-4">
      {/* Full Width Hero Banner Container (Solid & Static, No Hover Tilt) */}
      <div className="relative w-full bg-white/85 backdrop-blur-2xl border-y border-white/95 px-4 sm:px-8 lg:px-16 py-5 sm:py-12 lg:py-16 overflow-hidden shadow-[0_15px_40px_-10px_rgba(10,10,10,0.06)]">
        {/* Ambient Radial Glows with parallax */}
        <div
          ref={blobRef1}
          className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#EB1B23]/10 rounded-full blur-3xl pointer-events-none -z-0"
        />
        <div
          ref={blobRef2}
          className="absolute bottom-0 left-10 w-[500px] h-[500px] bg-[#EB1B23]/10 rounded-full blur-3xl pointer-events-none -z-0"
        />

        {/* Live Social Proof Floating Pill */}
        <div className="absolute top-6 right-6 sm:right-12 z-20 hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <span className="text-[11px] font-black text-[#0A0A0A]">
            18 couples ordered in last 1 hr
          </span>
          <span className="text-[10px] text-slate-400 font-bold border-l border-slate-200 pl-2">
            Mumbai • Delhi • Blr
          </span>
        </div>

        {/* Floating particles (hidden on mobile) */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="hidden sm:block particle-float absolute rounded-full pointer-events-none"
            style={
              {
                width: `${4 + (i % 3) * 3}px`,
                height: `${4 + (i % 3) * 3}px`,
                background: i % 2 === 0 ? 'rgba(235, 27, 35,0.35)' : 'rgba(235, 27, 35,0.35)',
                left: `${8 + i * 12}%`,
                top: `${15 + (i % 4) * 20}%`,
                '--duration': `${4 + i * 0.7}s`,
                '--delay': `${i * 0.6}s`,
              } as React.CSSProperties
            }
          />
        ))}

        <div className="max-w-[1500px] mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-12 items-center">

          {/* Left Hero Column: Typography & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-3 sm:space-y-6">

            {/* Top Pill Tag — desktop/tablet only */}
            <div
              data-entrance
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-[#0A0A0A] text-[11px] font-black uppercase tracking-wider w-fit shadow-xs badge-3d-rotate"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#EB1B23]" />
              <span>PREMIUM AYURVEDIC FORMULATIONS</span>
            </div>

            {/* Giant Bold Headline — entrance #2 */}
            <h1
              data-entrance
              className="text-[22px] leading-[1.15] sm:text-5xl lg:text-6xl font-black text-[#0A0A0A] tracking-tight sm:leading-[1.08] uppercase"
            >
              BOTANICAL WELLNESS <br className="hidden sm:inline" />
              FOR ENDURANCE, <br className="hidden sm:inline" />
              <span className="text-shimmer-animated">
                INTIMACY &amp; CONFIDENCE
              </span>
            </h1>

            {/* Subtitle — entrance #3 */}
            <p
              data-entrance
              className="text-slate-600 text-xs sm:text-sm font-medium max-w-lg leading-relaxed line-clamp-2 sm:line-clamp-none"
            >
              Clinically tested, transfer-free Ayurvedic solutions engineered for prolonged endurance and cellular vitality. 100% plain brown box delivery guaranteed.
            </p>

            {/* Dual Pill CTA Buttons — entrance #4 */}
            <div data-entrance className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 pt-1 sm:pt-2">
              <button
                onClick={onShopClick}
                className="ripple-container magnetic-btn bg-gradient-to-r from-[#0A0A0A] via-[#C4121A] to-[#EB1B23] hover:from-[#0A0A0A] hover:via-[#EB1B23] hover:to-[#EB1B23] text-white px-6 sm:px-7 py-3 sm:py-3.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center justify-center gap-3 cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl group btn-press-pulse"
              >
                <span>Explore Formulations</span>
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5 text-white" />
                </span>
              </button>

              <button
                onClick={onQuizClick}
                className="hidden sm:block magnetic-btn bg-white hover:bg-slate-50 text-[#0A0A0A] hover:text-[#EB1B23] border-2 border-slate-200/90 hover:border-[#EB1B23] px-6 py-3.5 rounded-full text-xs font-black uppercase tracking-wider cursor-pointer transition-all shadow-xs hover:shadow-md btn-press-pulse text-center"
              >
                Take 30s Intimacy Quiz
              </button>
            </div>

            {/* Trust chips — desktop/tablet only to keep mobile clean */}
            <div data-entrance className="hidden sm:flex flex-wrap items-center gap-2 pt-1">
              {[
                { icon: EyeOff, label: 'Plain Box Delivery', color: 'text-emerald-600' },
                { icon: ShieldCheck, label: 'AYUSH Certified', color: 'text-[#EB1B23]' },
                { icon: Star, label: '4.9 ★ 10K+ Couples', color: 'text-amber-500' },
              ].map(({ icon: Icon, label, color }) => (
                <span
                  key={label}
                  className="trust-card-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-700 shadow-xs cursor-default"
                >
                  <Icon className={`w-3 h-3 ${color}`} />
                  {label}
                </span>
              ))}
            </div>

          </div>

          {/* Right Hero Column: 3D Product Visual (desktop only) */}
          <div className="hidden lg:flex lg:col-span-5 relative flex-col items-center justify-center min-h-[180px] sm:min-h-[380px] lg:min-h-[440px]">

            {/* 3D tilting product stage */}
            <div
              ref={imgRef}
              {...imgHandlers}
              className="relative w-full h-[180px] sm:h-[380px] lg:h-[440px] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 shadow-md bg-gradient-to-b from-white via-[#fcfbf9] to-slate-100/60 flex items-center justify-center cursor-pointer"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Shine layer */}
              <div className="card-3d-shine" />

              {/* Soft Ambient Radial Backlight */}
              <div className="absolute inset-0 bg-radial from-slate-200/40 via-transparent to-transparent pointer-events-none" />

              {/* 3D Floating Product Image */}
              <div className="product-3d-float w-full h-full relative">
                <Image
                  src={flagship?.image || 'https://images.unsplash.com/photo-1608248597358-1e4e69d7634f?w=800&auto=format&fit=crop&q=80'}
                  alt="Raftaar Flagship Formulation"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-4 sm:p-10 drop-shadow-2xl"
                  priority
                />

                {/* Interactive Floating Botanical Actives Badges (desktop/tablet) */}
                <div className="hidden sm:block absolute top-8 left-3 z-30 group/herb cursor-pointer animate-float-slow">
                  <div className="px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EB1B23]/40 shadow-lg flex items-center gap-2 hover:scale-105 transition-all">
                    <span className="text-sm">🌿</span>
                    <div className="text-left">
                      <p className="text-[10px] font-black text-[#0A0A0A] leading-tight">98% Pure Eugenol</p>
                      <p className="text-[9px] text-[#EB1B23] font-bold">Standardized Clove Satva</p>
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block absolute bottom-16 left-4 z-30 group/herb2 cursor-pointer animate-float-alt">
                  <div className="px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EB1B23]/40 shadow-lg flex items-center gap-2 hover:scale-105 transition-all">
                    <span className="text-sm">⛰️</span>
                    <div className="text-left">
                      <p className="text-[10px] font-black text-[#0A0A0A] leading-tight">24K Gold Shilajit</p>
                      <p className="text-[9px] text-[#EB1B23] font-bold">&gt;75% Fulvic Acid</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gradient Bottom Shimmer */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 via-transparent to-transparent pointer-events-none" />

              {/* Floating Right Edge Badges */}
              <div className="hidden lg:flex flex-col gap-2.5 absolute top-5 right-5 z-20 pointer-events-none">
                {[
                  { icon: EyeOff, title: 'Plain Box Delivery', sub: '100% Discreet Brown Carton', bg: 'bg-emerald-50', border: 'border-emerald-100', iconColor: 'text-emerald-700' },
                  { icon: ShieldCheck, title: 'AYUSH Certified', sub: 'Doctor Panel Approved', bg: 'bg-blue-50', border: 'border-blue-100', iconColor: 'text-[#EB1B23]' },
                  { icon: Zap, title: 'Zero Numbness', sub: 'Transfer-free Action', bg: 'bg-rose-50', border: 'border-rose-100', iconColor: 'text-[#EB1B23]' },
                ].map(({ icon: Icon, title, sub, bg, border, iconColor }, i) => (
                  <div
                    key={title}
                    className={`reveal reveal-right stagger-${i + 1} bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-2.5 shadow-md flex items-center gap-2.5 w-52 trust-card-3d`}
                    style={{ transitionDelay: `${0.3 + i * 0.15}s` }}
                  >
                    <div className={`w-8 h-8 rounded-xl ${bg} ${border} border flex items-center justify-center shrink-0`}>
                      <Icon className={`w-4 h-4 ${iconColor}`} />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black text-[#0A0A0A] leading-tight">{title}</h4>
                      <p className="text-[9px] text-slate-500 font-medium">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom-Right Social Proof Pill (desktop/tablet) */}
              <div className="hidden sm:flex absolute bottom-4 right-4 z-20 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl py-2 px-3.5 shadow-lg items-center gap-3 animate-badge-pop">
                <div className="flex -space-x-2 overflow-hidden">
                  {[
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
                  ].map((src, i) => (
                    <div key={i} className="inline-block h-7 w-7 rounded-full ring-2 ring-white bg-slate-300 overflow-hidden relative">
                      <Image src={src} alt="Customer" fill className="object-cover" />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-[11px] font-black text-[#0A0A0A] leading-none">10,000+ Couples</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="text-[10px] font-black text-slate-600">4.9</span>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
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
