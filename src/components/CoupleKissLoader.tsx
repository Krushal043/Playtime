'use client';

import React from 'react';
import Image from 'next/image';
import { EyeOff, Zap } from 'lucide-react';

interface CoupleKissLoaderProps {
  size?: 'sm' | 'md' | 'lg' | 'fullscreen';
  subtitle?: string;
  showLogo?: boolean;
}

export default function CoupleKissLoader({
  size = 'md',
  subtitle = 'Formulated for Endurance, Vitality & Connection',
  showLogo = true,
}: CoupleKissLoaderProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';
  const isFullscreen = size === 'fullscreen';

  const ringSize = isSm
    ? 'w-20 h-20'
    : isLg
    ? 'w-36 h-36 sm:w-40 sm:h-40'
    : 'w-28 h-28 sm:w-32 sm:h-32';

  return (
    <div
      className={`flex flex-col items-center justify-center select-none text-center ${
        isFullscreen
          ? 'min-h-[70vh] w-full flex items-center justify-center p-6'
          : isSm
          ? 'p-3'
          : 'p-6 sm:p-8'
      }`}
    >
      {/* Modern Raftaar Velocity Pulse Ring */}
      <div className={`relative flex items-center justify-center ${ringSize}`}>
        {/* Expanding radar/pulse ring */}
        <span className="absolute inset-0 rounded-full border border-[#EB1B23]/40 animate-raftaar-ring-ping pointer-events-none" />
        <span
          className="absolute inset-2 rounded-full border border-[#0A0A0A]/15 animate-raftaar-ring-ping pointer-events-none"
          style={{ animationDelay: '0.6s' }}
        />

        {/* Rotating SVG velocity arc */}
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full animate-raftaar-orbit pointer-events-none"
        >
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="rgba(10,10,10,0.08)"
            strokeWidth="2.5"
          />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="url(#raftaarInlineArc)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="95 240"
          />
          <defs>
            <linearGradient id="raftaarInlineArc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0A0A0A" />
              <stop offset="55%" stopColor="#EB1B23" />
              <stop offset="100%" stopColor="#FF333B" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center Core Badge */}
        <div className="absolute flex items-center justify-center w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-[#0A0A0A] border border-[#EB1B23]/40 shadow-[0_8px_24px_rgba(235,27,35,0.28)]">
          <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-[#EB1B23] fill-[#EB1B23] animate-pulse" />
        </div>
      </div>

      {/* Brand & Loading Labels */}
      <div className="mt-4 space-y-2.5 max-w-sm mx-auto">
        {showLogo && (
          <div className="relative h-10 w-40 sm:h-11 sm:w-44 mx-auto filter drop-shadow-[0_2px_10px_rgba(235,27,35,0.25)]">
            <Image
              src="/logo.svg"
              alt="Raftaar"
              fill
              priority
              className="object-contain"
            />
          </div>
        )}

        <p className="text-xs sm:text-sm font-black text-[#0A0A0A] tracking-tight">
          {subtitle}
        </p>

        {/* 100% Blind Box Confidential Reassurance */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/95 border border-slate-200/90 text-slate-600 text-[10px] font-bold shadow-2xs">
          <EyeOff className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>100% Plain Unmarked Box &bull; Discreet Billing</span>
        </div>
      </div>
    </div>
  );
}
