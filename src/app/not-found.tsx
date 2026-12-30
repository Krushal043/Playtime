import React from 'react';
import Link from 'next/link';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import {
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Package,
  Home,
} from 'lucide-react';

export default function NotFound() {
  const quickLinks = [
    { label: 'Extend Delay Spray', href: '/#flagship-section', icon: Sparkles },
    { label: 'Himalayan Shilajit Gold', href: '/#flagship-section', icon: Package },
    { label: 'Track Existing Order', href: '/account', icon: ShoppingBag },
    { label: 'Checkout & Cart', href: '/checkout', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
      <AeroNavbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-xl w-full text-center space-y-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C81E25] mb-2">
              Error 404
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#111111] tracking-tight">
              Page not found
            </h1>
            <p className="text-sm sm:text-base text-[#5C5954] max-w-md mx-auto leading-relaxed mt-3">
              Just like our plain-box packaging, this page left no trace. The link may have moved or expired.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href="/"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Back to Storefront</span>
            </Link>

            <Link
              href="/#flagship-section"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white hover:bg-[#F1EFEA] border border-[#D5CFC4] text-[#111111] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors"
            >
              <span>Explore Formulations</span>
              <ArrowRight className="w-4 h-4 text-[#C81E25]" />
            </Link>
          </div>

          <div className="pt-8 border-t border-[#E6E2DA] max-w-lg mx-auto">
            <p className="text-[11px] font-semibold text-[#8E8980] uppercase tracking-wider mb-4">
              Popular Destinations
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="p-3 rounded-xl bg-white hover:bg-[#F1EFEA] border border-[#E6E2DA] text-left flex items-center gap-2.5 group transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#F1EFEA] text-[#111111] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold text-[#111111] truncate">
                      {link.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <AeroFooter />
    </div>
  );
}
