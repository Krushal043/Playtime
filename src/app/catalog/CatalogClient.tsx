'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ALL_PRODUCTS } from '@/data/products';
import { Product, ProductPack, CategoryType } from '@/types';
import { useCart } from '@/context/CartContext';
import { useDebounce } from '@/hooks/useDebounce';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
import { fetchWithTimeout } from '@/lib/fetchWithTimeout';
import AeroNavbar from '@/components/AeroNavbar';
import AeroFooter from '@/components/AeroFooter';
import ProductQuickView from '@/components/ProductQuickView';
import WhatsAppChatButton from '@/components/WhatsAppChatButton';
import { ProductCardSkeleton } from '@/components/Skeleton';
import ProductBadges from '@/components/ProductBadges';
import EmptyState from '@/components/common/EmptyState';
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
} from 'lucide-react';

type PriceRange = 'all' | 'under500' | '500to1000' | 'above1000';
type SortOption = 'featured' | 'most-viewed' | 'price-asc' | 'price-desc' | 'rating';

export default function CatalogClient() {
  const { addToCart, setIsCartOpen } = useCart();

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
          <label className="flex items-center justify-between text-xs font-semibold text-[#111111] cursor-pointer mt-2.5">
            <span>In Stock Only</span>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#111111] w-4 h-4 rounded"
            />
          </label>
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

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-[#111111] tracking-tight">
                All Formulations
              </h1>
              <p className="text-xs text-[#5C5954] mt-0.5">
                100% Ayurvedic, AYUSH-certified essentials delivered in unmarked plain boxes.
              </p>
            </div>

            {/* Search & Sort Bar */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#8E8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-3 py-2 rounded-full border border-[#D5CFC4] bg-[#F8F7F4] focus:bg-white text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3.5 py-2 rounded-full border border-[#D5CFC4] bg-white text-xs font-semibold text-[#111111] focus:outline-none cursor-pointer"
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="most-viewed">Most Viewed</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Mobile Quick Category Pills + Filter Drawer Trigger */}
          <div className="flex lg:hidden items-center gap-2 mt-4 overflow-x-auto scrollbar-none pb-1">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="shrink-0 px-3.5 py-2 rounded-full bg-[#111111] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            {categories.map((cat) => {
              const active =
                cat.id === 'all'
                  ? selectedCategories.length === 0
                  : selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#C81E25] text-white border-[#C81E25]'
                      : 'bg-white text-[#5C5954] border-[#E6E2DA]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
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
                {products.map((product) => {
                  const packs =
                    product.packs && product.packs.length > 0
                      ? product.packs
                      : [
                          {
                            packSize: 1,
                            label: 'Single Pack',
                            price: product.basePrice || 499,
                            originalPrice:
                              product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
                            discount: 'Special Deal',
                          },
                        ];
                  const currentPackIdx = selectedPackIndexMap[product.id] ?? 0;
                  const pack = packs[currentPackIdx] || packs[0];
                  const isAdded = addedIds[product.id];

                  return (
                    <div
                      key={product.id}
                      className="group rounded-2xl bg-white border border-[#E6E2DA] hover:border-[#D5CFC4] p-4 flex flex-col justify-between transition-all"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3 min-h-[26px]">
                          <ProductBadges product={product} pack={pack} />
                          <div className="flex items-center gap-1 text-xs font-semibold text-[#111111] shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>{product.rating}</span>
                          </div>
                        </div>

                        <div className="relative aspect-square w-full rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] overflow-hidden">
                          <Link href={`/products/${product.id}`} className="relative w-full h-full block">
                            {product.coverVideo && product.videoUrl ? (
                              <video
                                src={product.videoUrl}
                                autoPlay
                                muted
                                loop
                                playsInline
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 300px"
                                className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                              />
                            )}
                          </Link>

                          <button
                            type="button"
                            onClick={() => setQuickViewProduct(product)}
                            className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-[#E6E2DA] text-[#111111] flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-[#111111] hover:text-white"
                            title="Quick View"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="mt-3.5">
                          <Link href={`/products/${product.id}`}>
                            <h2 className="text-sm font-bold text-[#111111] group-hover:text-[#C81E25] transition-colors line-clamp-1">
                              {product.name}
                            </h2>
                          </Link>
                          <p className="text-xs text-[#5C5954] line-clamp-1 mt-0.5">
                            {product.tagline}
                          </p>

                          {packs.length > 1 && (
                            <div className="flex flex-wrap items-center gap-1.5 mt-3">
                              {packs.map((p, pIdx) => (
                                <button
                                  key={p.packSize}
                                  type="button"
                                  onClick={() =>
                                    setSelectedPackIndexMap((prev) => ({
                                      ...prev,
                                      [product.id]: pIdx,
                                    }))
                                  }
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                                    currentPackIdx === pIdx
                                      ? 'bg-[#111111] text-white'
                                      : 'bg-[#F1EFEA] text-[#5C5954] hover:text-[#111111]'
                                  }`}
                                >
                                  {p.packSize}x
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#E6E2DA] flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-base font-bold text-[#111111]">
                            ₹{pack.price.toLocaleString('en-IN')}
                          </span>
                          {pack.originalPrice > pack.price && (
                            <span className="text-xs text-[#8E8980] line-through">
                              ₹{pack.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(product, pack, 1)}
                          className={`py-2 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                            isAdded
                              ? 'bg-[#1F5E43] text-white'
                              : 'bg-[#111111] hover:bg-[#C81E25] text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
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
