'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import AeroTrustStrip from '@/frontend/components/AeroTrustStrip';
import DiscreetBillingPreviewModal from '@/frontend/components/DiscreetBillingPreviewModal';
import WhatsAppChatButton from '@/frontend/components/WhatsAppChatButton';
import { useCart } from '@/frontend/context/CartContext';
import { ChevronRight, EyeOff, Lock, Truck, ShieldCheck, ExternalLink, ArrowRight } from 'lucide-react';

export default function DiscretionPage() {
  const { setIsCartOpen } = useCart();
  const [isBillingOpen, setIsBillingOpen] = useState(false);

  const guarantees = [
    {
      icon: EyeOff,
      title: '100% Plain Brown Carton',
      desc: 'Zero Raftaar logos, zero product images, and zero adult wellness text anywhere on the outer shipping box or courier label.',
    },
    {
      icon: Lock,
      title: 'Anonymous Bank & UPI Billing',
      desc: 'Your card, bank statement, and UPI alert only show "PT Logistics Services".',
    },
    {
      icon: Truck,
      title: 'OTP-Verified Express Delivery',
      desc: 'Dispatched via BlueDart, Delhivery, and Xpressbees across 27,000+ PIN codes with delivery OTP.',
    },
    {
      icon: ShieldCheck,
      title: 'Tamper-Evident Security Tape',
      desc: 'Sealed in opaque inner pouches inside corrugated cartons so nobody can inspect or guess the contents.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
      <AeroNavbar onOpenCart={() => setIsCartOpen(true)} />

      {/* Compact Header */}
      <div className="bg-white border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[#5C5954] mb-1">
            <Link href="/" className="hover:text-[#C81E25]">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-[#8E8980]" />
            <span className="font-semibold text-[#111111]">Discreet Delivery</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                100% Discreet Packaging &amp; Billing
              </h1>
              <p className="text-xs sm:text-sm text-[#5C5954] mt-0.5">
                Every order ships in unmarked plain cartons with neutral &ldquo;PT Logistics&rdquo; billing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsBillingOpen(true)}
              className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold transition-colors w-fit cursor-pointer"
            >
              <span>Preview Bank SMS</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {guarantees.map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.title} className="bg-white rounded-2xl border border-[#E6E2DA] p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#111111]" />
                </div>
                <h2 className="text-base font-bold text-[#111111]">{g.title}</h2>
                <p className="text-xs text-[#5C5954] leading-relaxed">{g.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#111111]">Ready to order with complete privacy?</h3>
            <p className="text-xs text-[#5C5954] mt-0.5">
              Read our full privacy commitment or explore all Ayurvedic formulations.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/privacy-policy"
              className="px-4 py-2.5 rounded-full border border-[#D5CFC4] hover:border-[#111111] text-xs font-semibold text-[#111111] transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold transition-colors"
            >
              <span>Shop Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <AeroTrustStrip />
      </main>

      <DiscreetBillingPreviewModal isOpen={isBillingOpen} onClose={() => setIsBillingOpen(false)} />
      <AeroFooter />
      <WhatsAppChatButton />
    </div>
  );
}
