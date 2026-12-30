'use client';

import React, { useState } from 'react';
import { Leaf, EyeOff, Lock, Zap, Star, ShieldCheck, Tag, Check, Copy } from 'lucide-react';
import { useSettings } from '@/frontend/context/SettingsContext';
import { MarqueeItemConfig } from '@/shared/types/cms';

export default function TopMarqueeBar() {
  const { marqueeItems } = useSettings();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const renderIcon = (iconName?: string) => {
    switch (iconName) {
      case 'EyeOff':
        return <EyeOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case 'Lock':
        return <Lock className="w-3.5 h-3.5 text-[#EB1B23] shrink-0" />;
      case 'Zap':
        return <Zap className="w-3.5 h-3.5 text-[#EB1B23] shrink-0" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      case 'Star':
        return <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />;
      case 'Tag':
        return <Tag className="w-3.5 h-3.5 text-[#EB1B23] shrink-0" />;
      case 'Leaf':
      default:
        return <Leaf className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    }
  };

  const displayList = [...marqueeItems, ...marqueeItems, ...marqueeItems];

  return (
    <div className="w-full bg-[#111111] border-b border-neutral-800 text-neutral-300 py-1.5 overflow-hidden select-none relative z-50 text-[11px]">
      <div className="flex items-center">
        {/* Infinite Running Marquee Track */}
        <div className="flex gap-10 whitespace-nowrap animate-marquee items-center will-change-transform">
          {displayList.map((item, idx) => {
            const couponCode = item.couponCode || 'PLAY10';
            const isCopied = copiedCode === couponCode;

            return (
              <div
                key={idx}
                className="inline-flex items-center gap-2 font-medium tracking-wide text-neutral-300"
              >
                {renderIcon(item.iconName)}
                {item.isCoupon ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-neutral-200">{item.text.replace(/Use Code.*$/, 'Use Code')}</span>
                    <button
                      type="button"
                      onClick={(e) => copyCode(e, couponCode)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 border border-white/15 text-white font-mono font-semibold text-[10px] cursor-pointer transition-colors"
                      title="Click to copy coupon code"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">COPIED</span>
                        </>
                      ) : (
                        <>
                          <span className="text-white tracking-wider">{couponCode}</span>
                          <Copy className="w-2.5 h-2.5 text-neutral-400" />
                        </>
                      )}
                    </button>
                    <span className="text-neutral-300">for 10% off</span>
                  </span>
                ) : (
                  <span className="text-neutral-300">{item.text}</span>
                )}
                <span className="text-neutral-600 ml-4 text-[10px]">&bull;</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
