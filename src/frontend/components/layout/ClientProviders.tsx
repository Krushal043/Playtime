'use client';

import React from 'react';
import { AuthProvider } from '@/frontend/context/AuthContext';
import { CartProvider } from '@/frontend/context/CartContext';
import { SettingsProvider } from '@/frontend/context/SettingsContext';
import { ToastProvider } from '@/frontend/context/ToastContext';
import AuthModal from '@/frontend/components/AuthModal';
import CartDrawer from '@/frontend/components/CartDrawer';

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            {children}
            <AuthModal />
            <CartDrawer />
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
