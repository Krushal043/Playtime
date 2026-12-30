'use client';

import React from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { RefreshCw, ShieldCheck, MessageCircle } from 'lucide-react';
import { AuthProvider } from '@/frontend/context/AuthContext';
import { CartProvider } from '@/frontend/context/CartContext';
import { SettingsProvider, useSettings } from '@/frontend/context/SettingsContext';
import { ToastProvider } from '@/frontend/context/ToastContext';
import { WishlistProvider } from '@/frontend/context/WishlistContext';
import AuthModal from '@/frontend/components/AuthModal';
import CartDrawer from '@/frontend/components/CartDrawer';
import LivePurchaseProofToast from '@/frontend/components/LivePurchaseProofToast';
import { useGlobalScrollReveal } from '@/frontend/hooks/useScrollReveal';

function GlobalAnimationProvider({ children }: { children: React.ReactNode }) {
  useGlobalScrollReveal(0.1, '0px 0px -50px 0px');
  return <>{children}</>;
}

function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { featureFlags, refreshSettings, loading } = useSettings();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (!loading && featureFlags.enableMaintenanceMode && !isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-[#0A0A0A] flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-[#D8D2C7] p-8 sm:p-10 text-center space-y-6 shadow-xl">
          <div className="mx-auto w-36 h-12 relative">
            <Image src="/logo.svg" alt="Raftaar" fill className="object-contain" priority />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-amber-700" />
            <span>Scheduled Maintenance</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#0A0A0A]">
              We&apos;ll Be Back Shortly
            </h1>
            <p className="text-xs sm:text-sm text-[#43403C] leading-relaxed">
              {featureFlags.maintenanceMessage ||
                'We are performing a scheduled upgrade to improve your experience. Existing orders and discreet deliveries continue normally.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => refreshSettings()}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#0A0A0A] hover:bg-[#C81E25] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Check Again</span>
            </button>
            <a
              href="https://wa.me/919876543210?text=Hi%20Raftaar,%20I%20need%20help%20with%20my%20order"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1F5E43] hover:bg-[#2A7A57] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Order Support</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <GlobalAnimationProvider>
                <MaintenanceGate>
                  {children}
                  <AuthModal />
                  <CartDrawer />
                  <LivePurchaseProofToast />
                </MaintenanceGate>
              </GlobalAnimationProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
