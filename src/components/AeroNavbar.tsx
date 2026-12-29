'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ShoppingBag, User as UserIcon, Menu, X, Search, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useSettings } from '@/context/SettingsContext';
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
  const { navMenus } = useSettings();
  const visibleMenus = navMenus.filter((m) => m.isVisible !== false);
  
  const cartCount = propCartCount !== undefined ? propCartCount : contextCartCount;
  const onOpenCart = propOnOpenCart || (() => setIsCartOpen(true));
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Global keyboard shortcuts: Ctrl+K or '/' opens Search, Esc closes mobile menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      } else if (!isTyping && e.key === '/') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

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
    <>
      {/* 1. ANNOUNCEMENT BAR (Scrolls away when scrolling down) */}
      <TopMarqueeBar />

      <header className="sticky top-0 z-50 w-full transition-all shadow-sm">
        {/* 2. MAIN EDITORIAL NAVBAR */}
        <div className="w-full bg-[#111111]/95 backdrop-blur-md border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          
          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center cursor-pointer group shrink-0">
            <div className="relative h-9 w-32 sm:h-10 sm:w-40 transition-opacity duration-200 group-hover:opacity-90">
              <Image
                src="/logo.svg"
                alt="Raftaar"
                fill
                priority
                className="object-contain object-left"
              />
            </div>
          </Link>

          {/* Center: Search Bar + Nav Links */}
          <div className="hidden lg:flex items-center gap-7">
            {/* Search Input Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              aria-label="Search formulations (Ctrl+K)"
              className="relative w-64 xl:w-72 cursor-pointer group text-left"
            >
              <div className="w-full bg-white/10 hover:bg-white/15 text-neutral-200 text-xs font-medium pl-4 pr-2 py-1.5 rounded-full border border-white/15 flex items-center justify-between transition-colors">
                <span className={localSearch ? 'text-white font-medium truncate max-w-[180px]' : 'text-neutral-400'}>
                  {localSearch || 'Search formulations...'}
                </span>
                <div className="w-7 h-7 rounded-full bg-white/10 text-white flex items-center justify-center shrink-0 group-hover:bg-[#C81E25] transition-colors">
                  <Search className="w-3.5 h-3.5" />
                </div>
              </div>
            </button>

            {/* Navigation Links */}
            <nav className="flex items-center gap-5 xl:gap-6 text-xs font-semibold text-neutral-300">
              {visibleMenus.map((menu) =>
                menu.target.startsWith('#') ? (
                  <button
                    key={menu.id}
                    type="button"
                    onClick={() => scrollTo(menu.target.slice(1))}
                    className="hover:text-white transition-colors cursor-pointer py-1"
                  >
                    {menu.label}
                  </button>
                ) : (
                  <Link
                    key={menu.id}
                    href={menu.target}
                    className="hover:text-white transition-colors cursor-pointer py-1"
                  >
                    {menu.label}
                  </Link>
                )
              )}
            </nav>
          </div>

          {/* Right: Search (mobile), Account & Cart Buttons */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Direct Mobile Search Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-colors"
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
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-neutral-200 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <UserIcon className="w-3.5 h-3.5 text-neutral-300" />
              <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </button>

            {/* Cart Pill Button */}
            <button
              type="button"
              onClick={onOpenCart}
              className="bg-[#C81E25] hover:bg-[#A6161C] text-white px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors active:scale-[0.98]"
              aria-label="View Shopping Cart"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">Bag</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#111111] text-[10px] font-bold flex items-center justify-center">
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

          {visibleMenus.map((menu) =>
            menu.target.startsWith('#') ? (
              <button
                key={menu.id}
                type="button"
                onClick={() => scrollTo(menu.target.slice(1))}
                className="block w-full text-left py-2.5 text-sm font-semibold text-neutral-100 hover:text-[#C81E25] transition-colors"
              >
                {menu.label}
              </button>
            ) : (
              <Link
                key={menu.id}
                href={menu.target}
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-left py-2.5 text-sm font-semibold text-neutral-100 hover:text-[#C81E25] transition-colors"
              >
                {menu.label}
              </Link>
            )
          )}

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
    </>
  );
}
