'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ShoppingBag, Zap, Check } from 'lucide-react';
import { Product, ProductPack } from '@/shared/types';

interface FloatingStickyBuyBarProps {
  product: Product;
  selectedPack: ProductPack;
  onAddToCart: () => void;
  onBuyNow: () => void;
  threshold?: number;
}

export default function FloatingStickyBuyBar({
  product,
  selectedPack,
  onAddToCart,
  onBuyNow,
  threshold = 320,
}: FloatingStickyBuyBarProps) {
  const [show, setShow] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShow(window.scrollY > threshold);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  const handleAdd = () => {
    onAddToCart();
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <aside
      aria-label="Quick Purchase Floating Bar"
      className={`fixed bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] sm:w-auto max-w-3xl transition-all duration-300 transform ${
        show
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-16 opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-white rounded-full border border-[#E6E2DA] shadow-lg px-3 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between sm:justify-start gap-2.5 sm:gap-4 text-[#111111]">
        
        {/* Product Thumbnail + Name & Variant */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 shrink-0 bg-slate-50 shadow-2xs">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>

          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-black text-[#0A0A0A] truncate leading-tight max-w-[100px] xs:max-w-[140px] sm:max-w-[200px]">
              {product.name}
            </h4>
            <p className="text-[10px] text-slate-500 font-semibold truncate">
              {selectedPack.label}
            </p>
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="h-6 w-[1px] bg-slate-200 shrink-0 hidden xs:block" />

        {/* Price & Taxes */}
        <div className="shrink-0 text-left">
          <span className="text-sm sm:text-base font-black text-[#0A0A0A] block leading-tight">
            ₹{selectedPack.price.toLocaleString('en-IN')}
          </span>
          <span className="text-[9px] text-slate-400 font-semibold block leading-none">
            Free Delivery
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Add to Bag Button */}
          <button
            type="button"
            onClick={handleAdd}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[#0A0A0A] text-[11px] sm:text-xs font-black uppercase tracking-wider active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-xs"
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                <span className="text-emerald-700">Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 text-[#EB1B23]" />
                <span>Add To Bag</span>
              </>
            )}
          </button>

          {/* Buy Now Button (Larger + Prepaid UPI Focus) */}
          <div className="relative">
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 px-2 py-0.5 rounded-full bg-[#1F5E43] text-white text-[9px] font-extrabold tracking-wide whitespace-nowrap shadow-xs">
              Extra 5% Off UPI
            </span>
            <button
              type="button"
              onClick={onBuyNow}
              className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#C81E25] via-[#B81920] to-[#9E141A] hover:from-[#D6242C] hover:to-[#B81920] active:scale-95 text-white text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 shadow-[0_4px_18px_rgba(200,30,37,0.4)] transition-all cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-4 h-4 fill-current text-white shrink-0" />
              <span>Buy Now</span>
              <span className="hidden md:inline-flex items-center gap-1 ml-0.5">
                <span className="px-1.5 py-0.5 rounded bg-white text-[#111111] text-[9px] font-black tracking-tight">
                  UPI
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white text-[#111111] text-[9px] font-black tracking-tight">
                  GPay
                </span>
              </span>
            </button>
          </div>

        </div>

      </div>
    </aside>
  );
}
