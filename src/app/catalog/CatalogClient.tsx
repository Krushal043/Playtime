'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ALL_PRODUCTS } from '@/shared/data/products';
import { Product, ProductPack, CategoryType } from '@/shared/types';
import { useCart } from '@/frontend/context/CartContext';
import { useDebounce } from '@/frontend/hooks/useDebounce';
import { useScrollRestoration } from '@/frontend/hooks/useScrollRestoration';
import { fetchWithTimeout } from '@/frontend/lib/fetchWithTimeout';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import ExpandingSearchBar from '@/frontend/components/common/ExpandingSearchBar';
import StoreProductCard from '@/frontend/components/common/StoreProductCard';
import GlidingTabs from '@/frontend/components/common/GlidingTabs';
import SquashToggle from '@/frontend/components/common/SquashToggle';
import LiquidHeart from '@/frontend/components/common/LiquidHeart';
import { useWishlist } from '@/frontend/context/WishlistContext';
import ProductQuickView from '@/frontend/components/ProductQuickView';
import WhatsAppChatButton from '@/frontend/components/WhatsAppChatButton';
import { ProductCardSkeleton } from '@/frontend/components/Skeleton';
import ProductBadges, { getProductBadgeFlags } from '@/frontend/components/ProductBadges';
import EmptyState from '@/frontend/components/common/EmptyState';
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  ShoppingBag,
  Check,
  Eye,
  RotateCcw,
  ChevronRight,
  ChevronDown,
  ArrowDown,
  ArrowUpDown,
} from 'lucide-react';

type PriceRange = 'all' | 'under500' | '500to1000' | 'above1000';
type SortOption = 'featured' | 'most-viewed' | 'price-asc' | 'price-desc' | 'rating';

export default function CatalogClient() {
  const { addToCart, setIsCartOpen } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [products, setProducts] = useState<Product[]>(ALL_PRODUCTS.slice(0, 6));
  const [totalCount, setTotalCount] = useState<number>(ALL_PRODUCTS.length);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  useScrollRestoration('catalog', !loading);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 350);
  const [selectedCategories, setSelectedCategories] = useState<CategoryType[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Automated API Infinite Scroll Pagination (6 items per batch)
  const PAGE_SIZE = 6;
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // UI state
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    price: true,
    rating: true,
    availability: true,
  });
  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(Boolean(searchQuery));
  const sortMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [sortMenuOpen]);
  const [selectedPackIndexMap, setSelectedPackIndexMap] = useState<Record<string, number>>({});
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const fetchCatalogPage = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setFetchError(null);

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: String(PAGE_SIZE),
          sort: sortBy,
          priceRange,
          minRating: String(minRating),
          inStock: String(inStockOnly),
        });
        if (selectedCategories.length > 0) {
          params.set('categories', selectedCategories.join(','));
        }
        if (debouncedSearchQuery.trim()) {
          params.set('search', debouncedSearchQuery.trim());
        }

        const res = await fetchWithTimeout(`/api/products?${params.toString()}`, undefined, 8000);
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          setProducts((prev) => (append ? [...prev, ...data.products] : data.products));
          setTotalCount(typeof data.total === 'number' ? data.total : data.products.length);
          setHasMore(Boolean(data.hasMore));
          setPage(targetPage);
        }
      } catch (err) {
        console.error('Failed to fetch catalog page:', err);
        setFetchError('Could not load products right now. Please try again.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [debouncedSearchQuery, selectedCategories, priceRange, minRating, inStockOnly, sortBy]
  );

  // Fetch page 1 whenever filters or sort change
  useEffect(() => {
    fetchCatalogPage(1, false);
  }, [fetchCatalogPage]);

  // Automated API call on scroll for next batch of 6 items
  useEffect(() => {
    if (!hasMore || loading || loadingMore) return;
    const el = loadMoreRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchCatalogPage(page + 1, true);
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, page, fetchCatalogPage]);

  const categories: { id: CategoryType; label: string }[] = [
    { id: 'all', label: 'All Products' },
    { id: 'extend', label: 'Climax & Delay' },
    { id: 'supplements', label: 'Shilajit & Vitality' },
    { id: 'couples', label: 'Couples Kits' },
    { id: 'lubes', label: 'Lubes & Glides' },
  ];

  const toggleCategory = (catId: CategoryType) => {
    if (catId === 'all') {
      setSelectedCategories([]);
      return;
    }
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const activeFilterCount =
    selectedCategories.length +
    (priceRange !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setPriceRange('all');
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('featured');
  };

  const handleAdd = (product: Product, pack?: ProductPack, qty = 1) => {
    const fallbackPack: ProductPack = {
      packSize: 1,
      label: 'Single Pack',
      price: product.basePrice || 499,
      originalPrice: product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
      discount: 'Special Deal',
    };
    const chosen = pack || product.packs?.[0] || fallbackPack;
    addToCart(product, chosen, qty);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1400);
  };

  const FilterControls = () => (
    <div className="space-y-4">
      {/* Categories */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('category')}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#111111] cursor-pointer"
        >
          <span>Category</span>
          <ChevronDown
            className={`w-4 h-4 text-[#5C5954] transition-transform duration-200 ${
              openSections.category ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSections.category && (
          <div className="space-y-1.5 mt-2.5">
            {categories
              .filter((c) => c.id !== 'all')
              .map((cat) => {
                const active = selectedCategories.includes(cat.id);
                return (
                  <label
                    key={cat.id}
                    className="flex items-center justify-between gap-2.5 px-2 py-1.5 rounded-lg hover:bg-[#F8F7F4] text-xs cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleCategory(cat.id)}
                        className="accent-[#111111] w-3.5 h-3.5 rounded cursor-pointer"
                      />
                      <span className={active ? 'font-semibold text-[#111111]' : 'text-[#5C5954]'}>
                        {cat.label}
                      </span>
                    </span>
                    <span className="text-[10px] text-[#8E8980]">
                      {ALL_PRODUCTS.filter((p) => p.category === cat.id).length}
                    </span>
                  </label>
                );
              })}
            {selectedCategories.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCategories([])}
                className="text-[11px] font-semibold text-[#C81E25] hover:underline px-2 pt-1 cursor-pointer"
              >
                Clear categories
              </button>
            )}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div className="pt-3 border-t border-[#E6E2DA]">
        <button
          type="button"
          onClick={() => toggleSection('price')}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#111111] cursor-pointer"
        >
          <span>Price Range</span>
          <ChevronDown
            className={`w-4 h-4 text-[#5C5954] transition-transform duration-200 ${
              openSections.price ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSections.price && (
          <div className="space-y-1.5 mt-2.5">
            {[
              { id: 'all', label: 'All Prices' },
              { id: 'under500', label: 'Under ₹500' },
              { id: '500to1000', label: '₹500 – ₹1,000' },
              { id: 'above1000', label: 'Above ₹1,000' },
            ].map((opt) => (
              <label
                key={opt.id}
                className="flex items-center gap-2.5 text-xs text-[#5C5954] hover:text-[#111111] cursor-pointer py-1"
              >
                <input
                  type="radio"
                  name="priceRange"
                  checked={priceRange === opt.id}
                  onChange={() => setPriceRange(opt.id as PriceRange)}
                  className="accent-[#111111] w-3.5 h-3.5"
                />
                <span className={priceRange === opt.id ? 'font-semibold text-[#111111]' : ''}>
                  {opt.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Rating */}
      <div className="pt-3 border-t border-[#E6E2DA]">
        <button
          type="button"
          onClick={() => toggleSection('rating')}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#111111] cursor-pointer"
        >
          <span>Customer Rating</span>
          <ChevronDown
            className={`w-4 h-4 text-[#5C5954] transition-transform duration-200 ${
              openSections.rating ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSections.rating && (
          <div className="space-y-1.5 mt-2.5">
            {[
              { val: 0, label: 'All Ratings' },
              { val: 4.5, label: '4.5★ & above' },
              { val: 4.8, label: '4.8★ & above' },
            ].map((r) => (
              <label
                key={r.val}
                className="flex items-center gap-2.5 text-xs text-[#5C5954] hover:text-[#111111] cursor-pointer py-1"
              >
                <input
                  type="radio"
                  name="minRating"
                  checked={minRating === r.val}
                  onChange={() => setMinRating(r.val)}
                  className="accent-[#111111] w-3.5 h-3.5"
                />
                <span className={minRating === r.val ? 'font-semibold text-[#111111]' : ''}>
                  {r.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Availability */}
      <div className="pt-3 border-t border-[#E6E2DA]">
        <button
          type="button"
          onClick={() => toggleSection('availability')}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#111111] cursor-pointer"
        >
          <span>Availability</span>
          <ChevronDown
            className={`w-4 h-4 text-[#5C5954] transition-transform duration-200 ${
              openSections.availability ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSections.availability && (
          <div className="flex items-center justify-between text-xs font-semibold text-[#111111] mt-2.5">
            <span>In Stock Only</span>
            <SquashToggle
              checked={inStockOnly}
              onChange={setInStockOnly}
              ariaLabel="In Stock Only"
            />
          </div>
        )}
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 rounded-full border border-[#D5CFC4] hover:border-[#111111] text-xs font-semibold text-[#111111] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Filters</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
      <AeroNavbar
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Header & Breadcrumb */}
      <div className="bg-white border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[#5C5954] mb-1">
            <Link href="/" className="hover:text-[#C81E25]">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-[#8E8980]" />
            <span className="font-semibold text-[#111111]">Catalog</span>
          </div>

          <div className="hidden sm:flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-[#111111] tracking-tight">
                All Formulations
              </h1>
              <p className="text-xs text-[#5C5954] mt-0.5">
                100% Ayurvedic, AYUSH-certified essentials delivered in unmarked plain boxes.
              </p>
            </div>

            {/* Desktop/Tablet Search & Sort Bar */}
            <div className="hidden sm:flex flex-wrap items-center justify-end gap-2.5 w-auto">
              <ExpandingSearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search products..."
                ariaLabel="Search products"
                variant="light"
                expandedWidthClass="w-64"
              />

              <div ref={sortMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setSortMenuOpen((prev) => !prev)}
                  aria-label="Sort products"
                  aria-expanded={sortMenuOpen}
                  className="h-9 px-4 rounded-full border border-[#D5CFC4] hover:border-[#111111] bg-white text-xs font-semibold text-[#111111] flex items-center gap-2 cursor-pointer transition-colors shadow-2xs whitespace-nowrap"
                >
                  <span>
                    {sortBy === 'featured'
                      ? 'Sort: Featured'
                      : sortBy === 'most-viewed'
                      ? 'Most Viewed'
                      : sortBy === 'price-asc'
                      ? 'Price: Low to High'
                      : sortBy === 'price-desc'
                      ? 'Price: High to Low'
                      : 'Top Rated'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#5C5954] transition-transform duration-200 ${
                      sortMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`origin-top-right absolute right-0 top-11 w-48 rounded-2xl bg-white border border-[#E6E2DA] shadow-xl shadow-black/10 py-1.5 z-30 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    sortMenuOpen
                      ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
                  }`}
                >
                  {(
                    [
                      { value: 'featured', label: 'Sort: Featured' },
                      { value: 'most-viewed', label: 'Most Viewed' },
                      { value: 'price-asc', label: 'Price: Low to High' },
                      { value: 'price-desc', label: 'Price: High to Low' },
                      { value: 'rating', label: 'Top Rated' },
                    ] as { value: SortOption; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.value);
                        setSortMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        sortBy === opt.value
                          ? 'bg-[#F8F7F4] text-[#111111] font-bold'
                          : 'text-[#5C5954] hover:bg-[#F8F7F4] hover:text-[#111111]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.value && <Check className="w-3.5 h-3.5 text-[#C81E25]" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Single-Row Compact Toolbar: Filters Icon + Category + Search Icon + Sort Icon */}
          <div className="flex lg:hidden items-center justify-between gap-2 mt-2 sm:mt-4">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                aria-label="Open filters"
                className="relative w-9 h-9 sm:w-auto sm:px-3.5 shrink-0 rounded-full bg-[#111111] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
                {activeFilterCount > 0 && (
                  <span className="sm:hidden absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C81E25] text-white text-[9px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {!mobileSearchOpen && (
                <GlidingTabs
                  items={categories.map((cat) => ({
                    id: cat.id,
                    label: cat.label,
                  }))}
                  activeId={
                    selectedCategories.length === 1
                      ? selectedCategories[0]
                      : 'all'
                  }
                  onChange={(id) => {
                    if (id === 'all') {
                      setSelectedCategories([]);
                    } else {
                      setSelectedCategories([id as CategoryType]);
                    }
                  }}
                  className="flex-nowrap gap-1 bg-[#EFECE6]/90 border border-[#E2DDD3] p-1 rounded-full overflow-x-auto scrollbar-none"
                  buttonClassName="px-3.5 py-1.5 text-xs font-semibold rounded-full"
                />
              )}
            </div>

            <div className="flex sm:hidden items-center gap-1.5 shrink-0">
              <ExpandingSearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onExpandChange={setMobileSearchOpen}
                placeholder="Search products..."
                ariaLabel="Search products"
                variant="light"
                expandedWidthClass="w-[calc(100vw-8.5rem)]"
              />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSortMenuOpen((prev) => !prev)}
                  aria-label="Sort products"
                  aria-expanded={sortMenuOpen}
                  className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors shadow-2xs ${
                    sortBy !== 'featured'
                      ? 'bg-[#111111] border-[#111111] text-white'
                      : 'bg-white border-[#D5CFC4] text-[#111111]'
                  }`}
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>

                <div
                  className={`origin-top-right absolute right-0 top-11 w-44 rounded-2xl bg-white border border-[#E6E2DA] shadow-xl shadow-black/10 py-1.5 z-40 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    sortMenuOpen
                      ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
                  }`}
                >
                  {(
                    [
                      { value: 'featured', label: 'Featured' },
                      { value: 'most-viewed', label: 'Most Viewed' },
                      { value: 'price-asc', label: 'Price: Low to High' },
                      { value: 'price-desc', label: 'Price: High to Low' },
                      { value: 'rating', label: 'Top Rated' },
                    ] as { value: SortOption; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.value);
                        setSortMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        sortBy === opt.value
                          ? 'bg-[#F8F7F4] text-[#111111] font-bold'
                          : 'text-[#5C5954] hover:bg-[#F8F7F4] hover:text-[#111111]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.value && <Check className="w-3.5 h-3.5 text-[#C81E25]" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Catalog Grid */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl p-5 border border-[#E6E2DA] sticky top-24">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E6E2DA]">
              <span className="text-sm font-bold text-[#111111] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#C81E25]" />
                Filters
              </span>
              <span className="text-[11px] text-[#5C5954]">
                {totalCount} item{totalCount !== 1 ? 's' : ''}
              </span>
            </div>
            <FilterControls />
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {[...Array(6)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : fetchError ? (
              <EmptyState
                title="Unable to load formulations"
                description={fetchError}
                actionLabel="Try Again"
                onAction={() => fetchCatalogPage(1, false)}
              />
            ) : products.length === 0 ? (
              <EmptyState
                title={
                  searchQuery.trim()
                    ? `No products found for "${searchQuery.trim()}"`
                    : 'No matching products found'
                }
                description="Try clearing some filters or searching with a different keyword."
                actionLabel="Reset Filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {products.map((product) => (
                  <StoreProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={(p, chosenPack) => handleAdd(p, chosenPack, 1)}
                    onQuickView={setQuickViewProduct}
                    imageAspectClass="aspect-[1/0.92] sm:aspect-square"
                    className="max-w-[310px] mx-auto w-full sm:max-w-none"
                    imageSizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 300px"
                  />
                ))}
              </div>
            )}

            {/* Automated API Infinite Scroll Sentinel with Batch Skeletons */}
            {!loading && products.length > 0 && (
              <div ref={loadMoreRef} className="mt-6 space-y-4">
                {loadingMore && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                    <ProductCardSkeleton />
                    <ProductCardSkeleton />
                    <ProductCardSkeleton />
                  </div>
                )}
                <p className="text-center text-xs text-[#5C5954] py-2">
                  Showing <strong className="text-[#111111]">{products.length}</strong> of{' '}
                  <strong className="text-[#111111]">{totalCount}</strong> products
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <div className="relative ml-auto w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E6E2DA]">
                <span className="text-sm font-bold text-[#111111]">Filters</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#F1EFEA] text-[#5C5954] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <FilterControls />
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-full bg-[#111111] text-white text-xs font-semibold cursor-pointer"
            >
              Show {totalCount} Product{totalCount !== 1 ? 's' : ''}
            </button>
          </div>
        </div>
      )}

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={(p, pack, qty) => handleAdd(p, pack, qty)}
        />
      )}

      <AeroFooter />
      <WhatsAppChatButton />
    </div>
  );
}
