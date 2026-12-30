'use client';

import React from 'react';
import Link from 'next/link';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import AeroBentoCategories from '@/frontend/components/AeroBentoCategories';
import CustomBundleBuilder from '@/frontend/components/CustomBundleBuilder';
import WhatsAppChatButton from '@/frontend/components/WhatsAppChatButton';
import { useCart } from '@/frontend/context/CartContext';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function FormulationsPage() {
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();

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
            <span className="font-semibold text-[#111111]">Formulations</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-[#111111] tracking-tight">
                Ayurvedic Formulations &amp; Rituals
              </h1>
              <p className="text-xs sm:text-sm text-[#5C5954] mt-0.5">
                Targeted botanical protocols and custom couple kits crafted for lasting confidence.
              </p>
            </div>
            <Link
              href="/catalog"
              className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold transition-colors w-fit"
            >
              <span>Browse All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <main className="flex-1 w-full">
        <AeroBentoCategories
          onSelectCategory={() => router.push('/catalog')}
          onAddToCart={(prod, pack) => {
            addToCart(prod, pack, 1);
            setIsCartOpen(true);
          }}
        />
        <CustomBundleBuilder onSuccess={() => setIsCartOpen(true)} />
      </main>

      <AeroFooter />
      <WhatsAppChatButton />
    </div>
  );
}
