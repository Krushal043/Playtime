'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ShoppingBag, User as UserIcon, Menu, X, Search, ShieldCheck, ArrowUpRight, Heart, Package, LogOut } from 'lucide-react';
import { useAuth } from '@/frontend/context/AuthContext';
import { useCart } from '@/frontend/context/CartContext';
import { useWishlist } from '@/frontend/context/WishlistContext';
import { useSettings } from '@/frontend/context/SettingsContext';
import TopMarqueeBar from '@/frontend/components/TopMarqueeBar';
import SearchAutoSuggestionModal from '@/frontend/components/SearchAutoSuggestionModal';
import Tooltip from '@/frontend/components/common/Tooltip';
import { ALL_PRODUCTS } from '@/shared/data/products';
import { CategoryType } from '@/shared/types';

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
  const { user, logout, setIsAuthModalOpen } = useAuth();
  const { cartCount: contextCartCount, addToCart, setIsCartOpen } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const savedWishlistProducts = useMemo(
    () => ALL_PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );
  const { navMenus } = useSettings();
  const visibleMenus = navMenus.filter((m) => m.isVisible !== false);
  
  const cartCount = propCartCount !== undefined ? propCartCount : contextCartCount;
  const onOpenCart = propOnOpenCart || (() => setIsCartOpen(true));
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isSearchExpanded, setIsSearchExpanded] = useState(Boolean(searchQuery));
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    if (!q) return ALL_PRODUCTS.slice(0, 4);
    return ALL_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [localSearch]);

  useEffect(() => {
    setLocalSearch(searchQuery);
    if (searchQuery) setIsSearchExpanded(true);
  }, [searchQuery]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  // Focus input when expanded & collapse on outside click if empty
  useEffect(() => {
    if (isSearchExpanded) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 120);
      const handleClickOutside = (e: MouseEvent) => {
        if (
          searchContainerRef.current &&
          !searchContainerRef.current.contains(e.target as Node) &&
          !localSearch.trim()
        ) {
          setIsSearchExpanded(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        clearTimeout(timer);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isSearchExpanded, localSearch]);

  // Global keyboard shortcuts: Ctrl+K or '/' opens Search, Esc closes mobile menu or collapses search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileMenuOpen) setMobileMenuOpen(false);
        if (isSearchExpanded) {
          setIsSearchExpanded(false);
          searchInputRef.current?.blur();
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const openSearch = () => {
        if (window.innerWidth >= 1024) {
          setIsSearchExpanded(true);
        } else {
          setIsSearchModalOpen(true);
        }
      };

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (!isTyping && e.key === '/') {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, isSearchExpanded]);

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

          {/* Center: Nav Links (always visible) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-xs font-semibold text-neutral-300">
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

          {/* Right: Expanding Search (desktop), Search (mobile), Account & Cart Buttons */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Desktop Expanding Search: Fixed 36x36 slot so header never shifts */}
            <div ref={searchContainerRef} className="hidden lg:block relative w-9 h-9 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (activeSuggestionIdx >= 0 && suggestions[activeSuggestionIdx]) {
                    const picked = suggestions[activeSuggestionIdx];
                    setIsSearchExpanded(false);
                    setActiveSuggestionIdx(-1);
                    router.push(`/products/${picked.id}`);
                    return;
                  }
                  handleSearchSubmit();
                }}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 h-9 flex items-center rounded-full border transition-all duration-300 ease-out overflow-hidden ${
                  isSearchExpanded
                    ? 'w-48 xl:w-60 bg-[#1A1A1A] border-white/25 focus-within:border-white/50 pl-3.5 pr-1.5 shadow-xl shadow-black/40'
                    : 'w-9 bg-white/10 hover:bg-[#C81E25] border-white/15 hover:border-[#C81E25] justify-center'
                }`}
              >
                {isSearchExpanded ? (
                  <>
                    <Search className="w-3.5 h-3.5 text-neutral-300 shrink-0 mr-2" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={localSearch}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLocalSearch(val);
                        setActiveSuggestionIdx(-1);
                        if (onSearchChange) onSearchChange(val);
                      }}
                      onKeyDown={(e) => {
                        if (suggestions.length === 0) return;
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setActiveSuggestionIdx((prev) => (prev + 1) % suggestions.length);
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          setActiveSuggestionIdx((prev) =>
                            prev <= 0 ? suggestions.length - 1 : prev - 1
                          );
                        }
                      }}
                      placeholder="Search formulations..."
                      aria-label="Search formulations"
                      style={{ outline: 'none', boxShadow: 'none' }}
                      className="w-full bg-transparent text-xs text-white placeholder:text-neutral-400 border-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (localSearch) {
                          setLocalSearch('');
                          setActiveSuggestionIdx(-1);
                          if (onSearchChange) onSearchChange('');
                          searchInputRef.current?.focus();
                        } else {
                          setIsSearchExpanded(false);
                        }
                      }}
                      aria-label="Clear or close search"
                      className="w-6 h-6 rounded-full hover:bg-white/15 text-neutral-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <Tooltip label="Search (Ctrl+K)" position="bottom">
                    <button
                      type="button"
                      onClick={() => setIsSearchExpanded(true)}
                      aria-label="Open search (Ctrl+K)"
                      className="w-9 h-9 flex items-center justify-center text-white cursor-pointer"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                  </Tooltip>
                )}
              </form>

              {/* Live Auto-Suggestion Dropdown (Origin-Aware from top-right search pill) */}
              <div
                className={`origin-top-right absolute right-0 top-11 w-80 bg-[#161616] border border-white/15 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden z-50 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isSearchExpanded
                    ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
                }`}
              >
                <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    {localSearch.trim() ? 'Matching Formulations' : 'Popular Formulations'}
                  </span>
                  <span className="text-[10px] text-neutral-500">ESC to close</span>
                </div>

                {suggestions.length > 0 ? (
                  <div className="divide-y divide-white/5 max-h-72 overflow-y-auto">
                    {suggestions.map((prod, idx) => {
                      const isActive = idx === activeSuggestionIdx;
                      const price = prod.packs?.[0]?.price || prod.basePrice;
                      return (
                        <Link
                          key={prod.id}
                          href={`/products/${prod.id}`}
                          onClick={() => {
                            setIsSearchExpanded(false);
                            setActiveSuggestionIdx(-1);
                          }}
                          className={`flex items-center gap-3 px-3.5 py-2.5 transition-colors ${
                            isActive ? 'bg-white/15' : 'hover:bg-white/10'
                          }`}
                        >
                          <div className="relative w-10 h-10 rounded-lg bg-white/10 overflow-hidden shrink-0">
                            <Image
                              src={prod.image}
                              alt={prod.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{prod.name}</p>
                            <p className="text-[11px] text-neutral-400 truncate capitalize">
                              {prod.category} &bull; ₹{price}
                            </p>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-4 py-5 text-center text-xs text-neutral-400">
                    No matching formulations found.
                  </div>
                )}

                {localSearch.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchExpanded(false);
                      router.push(`/catalog?search=${encodeURIComponent(localSearch.trim())}`);
                    }}
                    className="w-full px-3.5 py-2.5 bg-white/5 hover:bg-[#C81E25] text-xs font-semibold text-white text-center border-t border-white/10 transition-colors cursor-pointer"
                  >
                    View all results for &ldquo;{localSearch.trim()}&rdquo;
                  </button>
                )}
              </div>
            </div>
            {/* Direct Mobile Search Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-colors"
              aria-label="Search Products"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Account Button + Origin-Aware Hover Dropdown with Wishlist */}
            <div
              className="hidden sm:block relative"
              onMouseEnter={() => setAccountMenuOpen(true)}
              onMouseLeave={() => setAccountMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  if (user) {
                    router.push('/account');
                  } else {
                    setIsAuthModalOpen(true);
                  }
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-neutral-200 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-neutral-300" />
                <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
                {savedWishlistProducts.length > 0 && (
                  <span className="ml-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C81E25] text-white text-[9px] font-bold flex items-center justify-center">
                    {savedWishlistProducts.length}
                  </span>
                )}
              </button>

              {/* Hover bridge + Origin-Aware Dropdown */}
              <div
                className={`origin-top-right absolute right-0 top-full pt-2 w-80 z-50 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  accountMenuOpen
                    ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
                }`}
              >
                <div className="bg-[#161616] border border-white/15 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden text-white">
                  {/* Account Header */}
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
                    {user ? (
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-neutral-400 truncate">{user.email || user.phone}</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-bold text-white">Welcome to Raftaar</p>
                        <p className="text-[11px] text-neutral-400">Sign in for orders &amp; addresses</p>
                      </div>
                    )}
                    {!user && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setIsAuthModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#C81E25] hover:bg-[#A6161C] text-[11px] font-bold text-white shrink-0 cursor-pointer transition-colors"
                      >
                        Sign In
                      </button>
                    )}
                  </div>

                  {/* Saved Wishlist Section */}
                  <div className="px-4 py-3 border-b border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                        <Heart className="w-3 h-3 text-[#C81E25] fill-[#C81E25]" />
                        Saved Wishlist ({savedWishlistProducts.length})
                      </span>
                      {savedWishlistProducts.length > 0 && (
                        <Link
                          href="/catalog"
                          onClick={() => setAccountMenuOpen(false)}
                          className="text-[10px] font-semibold text-neutral-400 hover:text-white transition-colors"
                        >
                          Browse more
                        </Link>
                      )}
                    </div>

                    {savedWishlistProducts.length === 0 ? (
                      <p className="text-[11px] text-neutral-400 py-2">
                        No saved items yet. Tap the heart on any product to save it here.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                        {savedWishlistProducts.map((prod) => {
                          const firstPack = prod.packs?.[0] || {
                            packSize: 1,
                            label: 'Standard Pack',
                            price: prod.basePrice,
                            originalPrice: prod.originalPrice || Math.round(prod.basePrice * 1.4),
                            discount: '',
                          };
                          return (
                            <div
                              key={prod.id}
                              className="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                            >
                              <Link
                                href={`/products/${prod.id}`}
                                onClick={() => setAccountMenuOpen(false)}
                                className="relative w-10 h-10 rounded-lg bg-white/10 overflow-hidden shrink-0"
                              >
                                <Image src={prod.image} alt={prod.name} fill sizes="40px" className="object-cover" />
                              </Link>
                              <div className="flex-1 min-w-0">
                                <Link
                                  href={`/products/${prod.id}`}
                                  onClick={() => setAccountMenuOpen(false)}
                                  className="block text-[11px] font-semibold text-white truncate hover:text-[#E85D63]"
                                >
                                  {prod.name}
                                </Link>
                                <p className="text-[10px] text-neutral-400">
                                  ₹{firstPack.price.toLocaleString('en-IN')}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => addToCart(prod, firstPack, 1)}
                                className="px-2 py-1 rounded-full bg-white text-[#111111] hover:bg-[#C81E25] hover:text-white text-[10px] font-bold shrink-0 cursor-pointer transition-colors"
                              >
                                + Bag
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleWishlist(prod.id, prod.name)}
                                aria-label="Remove from Wishlist"
                                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Account Quick Links */}
                  {user && (
                    <div className="p-2 flex items-center justify-between gap-1 bg-white/[0.03]">
                      <Link
                        href="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex-1 px-3 py-2 rounded-xl hover:bg-white/10 text-xs font-semibold text-neutral-200 hover:text-white flex items-center gap-2 transition-colors"
                      >
                        <Package className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Orders &amp; Account</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          logout();
                        }}
                        className="px-3 py-2 rounded-xl hover:bg-rose-500/20 text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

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

      {/* Full-Screen Mobile Menu Drawer (always mounted for smooth open & close transition) */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`lg:hidden fixed inset-0 z-[120] bg-[#0A0A0A] text-white flex flex-col justify-between overflow-y-auto transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
          <div>
            {/* Drawer Top Bar: Logo + Visible Close Button */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="relative h-9 w-32 block"
              >
                <Image
                  src="/logo.svg"
                  alt="Raftaar"
                  fill
                  className="object-contain object-left"
                />
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-[#C81E25] border border-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-6 space-y-2">
              {/* Mobile Search Modal Trigger */}
              <div
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsSearchModalOpen(true);
                }}
                className="relative w-full mb-5 cursor-pointer"
              >
                <div className="w-full bg-white text-slate-800 text-xs font-medium pl-4 pr-1.5 py-1.5 rounded-full border border-slate-200/90 shadow-sm flex items-center justify-between">
                  <span className={localSearch ? 'text-[#0A0A0A] font-bold truncate' : 'text-slate-400'}>
                    {localSearch || 'Search formulations, concerns...'}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center shrink-0">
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
                    className="block w-full text-left py-3 text-base font-semibold text-neutral-100 hover:text-[#C81E25] border-b border-white/5 transition-colors"
                  >
                    {menu.label}
                  </button>
                ) : (
                  <Link
                    key={menu.id}
                    href={menu.target}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-left py-3 text-base font-semibold text-neutral-100 hover:text-[#C81E25] border-b border-white/5 transition-colors"
                  >
                    {menu.label}
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Drawer Bottom Bar: Account & Bag */}
          <div className="px-5 py-5 border-t border-white/10 bg-white/[0.03] flex items-center justify-between gap-3">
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
              className="text-xs font-bold text-white flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer"
            >
              <UserIcon className="w-4 h-4 text-[#C81E25]" />
              <span>{user ? user.name : 'Sign In'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCart();
              }}
              className="text-xs font-bold text-white bg-[#C81E25] hover:bg-[#A6161C] px-4 py-2.5 rounded-full flex items-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </div>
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
