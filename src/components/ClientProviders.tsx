'use client';

import React from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { SettingsProvider } from '@/context/SettingsContext';
import { ToastProvider } from '@/context/ToastContext';
import AuthModal from '@/components/AuthModal';
import CartDrawer from '@/components/CartDrawer';
import { useGlobalScrollReveal } from '@/hooks/useScrollReveal';

function GlobalAnimationProvider({ children }: { children: React.ReactNode }) {
  useGlobalScrollReveal(0.1, '0px 0px -50px 0px');
  return <>{children}</>;
}

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <GlobalAnimationProvider>
              {children}
              <AuthModal />
              <CartDrawer />
            </GlobalAnimationProvider>
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
