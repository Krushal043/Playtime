'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';

interface SmoothLoaderProps {
  onDone?: () => void;
  durationMs?: number;
}

export default function SmoothLoader({
  onDone,
  durationMs = 2200,
}: SmoothLoaderProps) {
  const [phase, setPhase] = useState<'loading' | 'dissolving' | 'done'>('loading');

  useEffect(() => {
    const dissolveTimer = setTimeout(() => {
      setPhase('dissolving');
    }, durationMs);

    const doneTimer = setTimeout(() => {
      setPhase('done');
      onDone?.();
    }, durationMs + 550);

    return () => {
      clearTimeout(dissolveTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onDone]);

  if (phase === 'done') return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#0A0A0A] transition-all duration-550 ease-out ${
        phase === 'dissolving'
          ? 'opacity-0 scale-[1.03] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
      aria-hidden
    >
      {/* Subtle precision grid backdrop */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Radial Raftaar Red spotlight */}
      <div className="absolute w-[520px] h-[520px] rounded-full bg-[#EB1B23]/15 blur-[130px] pointer-events-none" />
      <div className="absolute w-[260px] h-[260px] rounded-full bg-[#FF333B]/10 blur-[80px] pointer-events-none" />

      {/* Horizontal velocity streaks */}
      <div className="absolute inset-x-0 top-1/3 h-px overflow-hidden pointer-events-none opacity-40">
        <div className="w-40 h-full bg-gradient-to-r from-transparent via-[#EB1B23] to-transparent animate-raftaar-streak" />
      </div>
      <div className="absolute inset-x-0 bottom-1/3 h-px overflow-hidden pointer-events-none opacity-30">
        <div
          className="w-56 h-full bg-gradient-to-r from-transparent via-white to-transparent animate-raftaar-streak"
          style={{ animationDelay: '0.7s' }}
        />
      </div>

      {/* Centerpiece: Dual Orbiting Velocity Rings + Raftaar Logo */}
      <div className="relative flex items-center justify-center">
        {/* Outer rotating tachometer arc */}
        <svg
          viewBox="0 0 240 240"
          className="w-56 h-56 sm:w-64 sm:h-64 animate-raftaar-orbit pointer-events-none"
        >
          <circle
            cx="120"
            cy="120"
            r="110"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1.5"
          />
          <circle
            cx="120"
            cy="120"
            r="110"
            fill="none"
            stroke="url(#raftaarArcRed)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="165 530"
          />
          <defs>
            <linearGradient id="raftaarArcRed" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EB1B23" stopOpacity="0" />
              <stop offset="70%" stopColor="#EB1B23" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
            </linearGradient>
          </defs>
        </svg>

        {/* Inner counter-rotating precision ring */}
        <svg
          viewBox="0 0 240 240"
          className="absolute w-44 h-44 sm:w-52 sm:h-52 animate-raftaar-orbit-reverse pointer-events-none"
        >
          <circle
            cx="120"
            cy="120"
            r="108"
            fill="none"
            stroke="rgba(235,27,35,0.22)"
            strokeWidth="1"
            strokeDasharray="6 14"
          />
        </svg>

        {/* Centered Raftaar Logo */}
        <div className="absolute flex items-center justify-center loader-logo-pulse">
          <div className="w-40 h-14 sm:w-48 sm:h-16 relative filter drop-shadow-[0_6px_22px_rgba(235,27,35,0.45)]">
            <Image
              src="/logo.svg"
              alt="Raftaar"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>
      </div>

      {/* Discreet Trust Pill */}
      <div className="relative z-10 flex items-center gap-1.5 mt-8 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-[10px] text-slate-300 font-semibold tracking-wide">
          100% Discreet &bull; Encrypted Checkout
        </span>
      </div>
    </div>
  );
}
