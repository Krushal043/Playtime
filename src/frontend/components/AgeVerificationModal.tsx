'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ShieldCheck, AlertCircle, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '@/frontend/context/AuthContext';

export default function AgeVerificationModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { setIsAuthModalOpen, user } = useAuth();

  useEffect(() => {
    const verified = localStorage.getItem('playtime_age_verified');
    if (!verified) {
      setIsOpen(true);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  const handleVerify = () => {
    localStorage.setItem('playtime_age_verified', 'true');
    setIsOpen(false);
    // Open the 10% Off Login popup right after age confirmation if not logged in
    if (!user) {
      setTimeout(() => {
        setIsAuthModalOpen(true);
      }, 350);
    }
  };

  const handleExit = () => {
    window.location.href = 'https://www.google.com';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm overflow-hidden">
      <div className="relative w-full max-w-[420px] p-6 sm:p-8 rounded-2xl bg-white border border-[#E6E2DA] shadow-2xl text-center text-[#111111] mx-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Brand Logo */}
        <div className="relative flex justify-center mb-5">
          <div className="relative h-12 w-40 bg-[#111111] px-3 py-1.5 rounded-xl flex items-center justify-center">
            <Image
              src="/logo.svg"
              alt="Raftaar"
              fill
              className="object-contain p-1.5"
              priority
            />
          </div>
        </div>

        {/* 18+ Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 rounded-full bg-[#F1EFEA] border border-[#E6E2DA] text-[#C81E25] text-[11px] font-semibold tracking-wider uppercase">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>18+ Adult Wellness Store</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mb-2 tracking-tight">
          Are you 18 or older?
        </h2>

        <p className="text-[#5C5954] text-xs sm:text-sm leading-relaxed mb-5">
          <strong className="text-[#111111] font-semibold">Raftaar</strong> offers Ayurvedic intimate wellness formulations and couples essentials.
        </p>

        {/* Key Discretion Highlights */}
        <div className="grid grid-cols-2 gap-2.5 mb-5 text-left">
          <div className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] flex items-start gap-2">
            <EyeOff className="w-3.5 h-3.5 text-[#1F5E43] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#111111]">100% Plain Box</p>
              <p className="text-[10px] text-[#5C5954]">Zero outer branding</p>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-[#C81E25] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#111111]">Discreet Billing</p>
              <p className="text-[10px] text-[#5C5954]">Generic statement</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            onClick={handleVerify}
            className="w-full py-3.5 px-5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Yes, I am 18+ &mdash; Enter</span>
          </button>
          <button
            onClick={handleExit}
            className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-[#F1EFEA] border border-[#D5CFC4] text-[#5C5954] hover:text-[#111111] text-xs font-semibold transition-colors cursor-pointer"
          >
            Under 18 / Exit
          </button>
        </div>

        <p className="text-[10px] text-[#8E8980] mt-3">
          By entering, you confirm you are at least 18 years of age.
        </p>
      </div>
    </div>
  );
}
