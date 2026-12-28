'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ShoppingBag, User as UserIcon, Menu, X, Search, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import TopMarqueeBar from '@/components/TopMarqueeBar';
import SearchAutoSuggestionModal from '@/components/SearchAutoSuggestionModal';
import { CategoryType } from '@/types';

export interface AeroNavbarProps {
  cartCount?: number;
  onOpenCart?: () => void;
  onOpenBillingModal?: () => void;
  onOpenQuiz?: () => void;
  onOpenDoctor?: () => void;
  selectedCategory?: CategoryType;
  onSelectCategory?: (cat: CategoryType) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export default function AeroNavbar({
  cartCount: propCartCount,
  onOpenCart: propOnOpenCart,
  onOpenBillingModal,
  onOpenQuiz,
  onOpenDoctor,
  selectedCategory = 'all',
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
}: AeroNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, setIsAuthModalOpen } = useAuth();
  const { cartCount: contextCartCount, setIsCartOpen } = useCart();
  
  const cartCount = propCartCount !== undefined ? propCartCount : contextCartCount;
  const onOpenCart = propOnOpenCart || (() => setIsCartOpen(true));
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    if (pathname === '/') {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push(`/#${id}`);
    }
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = localSearch.trim();
    if (!query) return;

    if (pathname === '/') {
      if (onSearchChange) onSearchChange(query);
      const el = document.getElementById('flagship-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push(`/?search=${encodeURIComponent(query)}#flagship-section`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-all shadow-[0_10px_35px_-5px_rgba(10,10,10,0.5)]">
      {/* 1. MARQUEE LINE ON TOP BEFORE HEADER */}
      <TopMarqueeBar />

      {/* 2. TOP MICRO-ACCENT COLOR STRIP (Cerulean Blue & Neon Rose) */}
      <div className="h-0.5 w-full bg-gradient-to-r from-[#EB1B23] via-[#EB1B23] to-[#EB1B23]" />

      {/* 3. MAIN LUXURY NAVBAR */}
      <div className="w-full bg-[#0A0A0A]/95 backdrop-blur-2xl border-b border-[#EB1B23]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          
          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center cursor-pointer group shrink-0">
            <div className="relative h-10 w-36 sm:h-11 sm:w-44 md:h-12 md:w-48 transition-all duration-200 group-hover:scale-105 filter drop-shadow-[0_2px_12px_rgba(235,27,35,0.4)]">
              <Image
                src="/logo.svg"
                alt="Playtime"
                fill
                priority
                className="object-contain object-left"
              />
            </div>
          </Link>

          {/* Center: Search Bar + Nav Links */}
          <div className="hidden lg:flex items-center gap-6">
            {/* Search Input Form / Modal Trigger */}
            <div
              onClick={() => setIsSearchModalOpen(true)}
              className="relative w-72 xl:w-80 cursor-pointer group"
            >
              <div className="w-full bg-white text-slate-800 text-xs font-medium pl-4 pr-10 py-2.5 rounded-full border border-slate-200/90 shadow-sm flex items-center justify-between group-hover:border-[#EB1B23] group-hover:ring-2 group-hover:ring-[#EB1B23]/30 transition-all">
                <span className={localSearch ? 'text-[#0A0A0A] font-bold truncate max-w-[200px]' : 'text-slate-400'}>
                  {localSearch || 'Search formulations, concerns...'}
                </span>
                <div className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center shrink-0 group-hover:bg-[#EB1B23] transition-colors shadow-xs">
                  <Search className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex items-center gap-5 xl:gap-6 text-xs font-bold text-slate-200">
              <button
                type="button"
                onClick={() => scrollTo('flagship-section')}
                className="hover:text-[#EB1B23] hover:scale-105 transition-all cursor-pointer relative py-1 group"
              >
                <span>Catalog</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#EB1B23] transition-all duration-200 group-hover:w-full rounded-full" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo('bento-categories')}
                className="hover:text-[#EB1B23] hover:scale-105 transition-all cursor-pointer relative py-1 group"
              >
                <span>Formulations</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#EB1B23] transition-all duration-200 group-hover:w-full rounded-full" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo('tech-grid')}
                className="hover:text-[#EB1B23] hover:scale-105 transition-all cursor-pointer relative py-1 group"
              >
                <span>Ayurvedic Science</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#EB1B23] transition-all duration-200 group-hover:w-full rounded-full" />
              </button>
              <Link
                href="/blog"
                className="hover:text-[#EB1B23] hover:scale-105 transition-all cursor-pointer relative py-1 group"
              >
                <span>Journal</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#EB1B23] transition-all duration-200 group-hover:w-full rounded-full" />
              </Link>
              <button
                type="button"
                onClick={() => scrollTo('trust-strip')}
                className="hover:text-[#EB1B23] hover:scale-105 transition-all cursor-pointer relative py-1 group"
              >
                <span>Discreet Delivery</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#EB1B23] transition-all duration-200 group-hover:w-full rounded-full" />
              </button>
            </nav>
          </div>

          {/* Right: Search (mobile), Account & Cart Buttons */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Direct Mobile Search Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer active:scale-95 transition-all"
              aria-label="Search Products"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Account Button */}
            <button
              type="button"
              onClick={() => {
                if (user) {
                  router.push('/account');
                } else {
                  setIsAuthModalOpen(true);
                }
              }}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white hover:text-[#EB1B23] text-xs font-bold cursor-pointer transition-all shadow-xs"
            >
              <UserIcon className="w-3.5 h-3.5 text-[#EB1B23]" />
              <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </button>

            {/* Cart Pill Button */}
            <button
              type="button"
              onClick={onOpenCart}
              className="bg-gradient-to-r from-[#EB1B23] via-[#FF333B] to-[#C4121A] hover:from-[#FF333B] hover:to-[#EB1B23] text-white px-3 sm:px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-all duration-300 shadow-[0_4px_16px_rgba(235,27,35,0.45)] hover:shadow-[0_6px_22px_rgba(235,27,35,0.6)] active:scale-95 group"
              aria-label="View Shopping Cart"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">Bag</span>
              <span className="w-4 h-4 rounded-full bg-white text-[#EB1B23] text-[10px] font-black flex items-center justify-center shadow-xs">
                {cartCount}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#EB1B23]/40 bg-[#0A0A0A]/98 backdrop-blur-2xl px-5 py-5 space-y-3 shadow-2xl animate-in slide-in-from-top-2 duration-200">
          {/* Mobile Search Modal Trigger */}
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              setIsSearchModalOpen(true);
            }}
            className="relative w-full mb-3 cursor-pointer"
          >
            <div className="w-full bg-white text-slate-800 text-xs font-medium pl-4 pr-10 py-2.5 rounded-full border border-slate-200/90 shadow-sm flex items-center justify-between">
              <span className={localSearch ? 'text-[#0A0A0A] font-bold truncate' : 'text-slate-400'}>
                {localSearch || 'Search formulations, concerns...'}
              </span>
              <div className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center">
                <Search className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollTo('flagship-section')}
            className="block w-full text-left py-2.5 text-sm font-bold text-slate-100 hover:text-[#EB1B23] transition-colors"
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => scrollTo('bento-categories')}
            className="block w-full text-left py-2.5 text-sm font-bold text-slate-100 hover:text-[#EB1B23] transition-colors"
          >
            Formulations
          </button>
          <button
            type="button"
            onClick={() => scrollTo('tech-grid')}
            className="block w-full text-left py-2.5 text-sm font-bold text-slate-100 hover:text-[#EB1B23] transition-colors"
          >
            Ayurvedic Science
          </button>
          <Link
            href="/blog"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-left py-2.5 text-sm font-bold text-slate-100 hover:text-[#EB1B23] transition-colors"
          >
            Clinical Journal
          </Link>
          <button
            type="button"
            onClick={() => scrollTo('trust-strip')}
            className="block w-full text-left py-2 text-sm font-bold text-[#EB1B23] hover:text-white transition-colors"
          >
            Discreet Delivery
          </button>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (user) {
                  router.push('/account');
                } else {
                  setIsAuthModalOpen(true);
                }
              }}
              className="text-xs font-black text-white flex items-center gap-1.5"
            >
              <UserIcon className="w-4 h-4 text-[#EB1B23]" />
              <span>{user ? user.name : 'Sign In to Account'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCart();
              }}
              className="text-xs font-bold text-[#EB1B23] hover:text-[#FF333B] flex items-center gap-1"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      )}
      {/* Search Auto-Suggestion Modal */}
      <SearchAutoSuggestionModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        query={localSearch}
        onQueryChange={(q) => {
          setLocalSearch(q);
          if (pathname === '/' && onSearchChange) {
            onSearchChange(q);
          }
        }}
      />
    </header>
  );
}
