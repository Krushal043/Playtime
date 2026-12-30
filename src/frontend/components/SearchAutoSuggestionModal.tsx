'use client';

import React, { useEffect, useRef, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight } from 'lucide-react';
import { Product } from '@/shared/types';
import { ALL_PRODUCTS } from '@/shared/data/products';
import { useDebounce } from '@/frontend/hooks/useDebounce';

interface SearchAutoSuggestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (q: string) => void;
  onSelectProduct?: (product: Product) => void;
}

// Clean showcase products matching the 5-column editorial look in the reference image
const SHOWCASE_PRODUCTS: Array<{
  id: string;
  name: string;
  category: string;
  basePrice: number;
  originalPrice: number;
  image: string;
  keywords: string[];
}> = [
  {
    id: 'pt-extend-spray',
    name: "EXTEND LONG LAST DELAY SPRAY (50G)",
    category: "extend",
    basePrice: 499,
    originalPrice: 699,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80",
    keywords: ['spray', 'delay', 'extend', 'last longer', 'timing', 'clove', 'eugenol'],
  },
  {
    id: 'pt-shilajit-gold',
    name: "PURE HIMALAYAN SHILAJIT GOLD RESIN",
    category: "supplements",
    basePrice: 999,
    originalPrice: 1399,
    image: "https://images.unsplash.com/photo-1617897903246-719242758050?w=600&auto=format&fit=crop&q=80",
    keywords: ['shilajit', 'gold', 'vitality', 'testosterone', 'stamina', 'energy', 'resin', 'swarna'],
  },
  {
    id: 'pt-power-duo-bundle',
    name: "THE POWER DUO BEDROOM KIT",
    category: "couples",
    basePrice: 1299,
    originalPrice: 1999,
    image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&auto=format&fit=crop&q=80",
    keywords: ['kit', 'bundle', 'couple', 'duo', 'power duo', 'gift', 'date night'],
  },
  {
    id: 'pt-organic-glide',
    name: "SILK TOUCH ORGANIC ALOE GLIDE (100ML)",
    category: "lubes",
    basePrice: 399,
    originalPrice: 599,
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&auto=format&fit=crop&q=80",
    keywords: ['glide', 'lube', 'lubricant', 'aloe', 'organic', 'seaweed', 'moisture'],
  },
  {
    id: 'pt-shilajit-gold-40g',
    name: "HIMALAYAN SHILAJIT 40G VALUE JAR",
    category: "supplements",
    basePrice: 1699,
    originalPrice: 2499,
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&auto=format&fit=crop&q=80",
    keywords: ['shilajit', '40g', 'value pack', 'gold', 'resin', 'brass spoon', 'stamina'],
  },
];

export default function SearchAutoSuggestionModal({
  isOpen,
  onClose,
  query,
  onQueryChange,
  onSelectProduct,
}: SearchAutoSuggestionModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 200);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState<number>(-1);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Filter products live (debounced)
  const { matchingProducts, hasExactMatch } = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return { matchingProducts: SHOWCASE_PRODUCTS, hasExactMatch: true };

    const filtered = SHOWCASE_PRODUCTS.filter((prod) => {
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q) ||
        prod.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });

    return filtered.length > 0
      ? { matchingProducts: filtered, hasExactMatch: true }
      : { matchingProducts: SHOWCASE_PRODUCTS, hasExactMatch: false };
  }, [debouncedQuery]);

  // Handle ESC and Arrow key navigation across suggestions
  useEffect(() => {
    if (!isOpen) {
      setActiveSuggestionIdx(-1);
      return;
    }
    const maxItems = Math.min(5, matchingProducts.length);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        if (maxItems === 0) return;
        e.preventDefault();
        setActiveSuggestionIdx((prev) => (prev + 1) % maxItems);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        if (maxItems === 0) return;
        e.preventDefault();
        setActiveSuggestionIdx((prev) => (prev <= 0 ? maxItems - 1 : prev - 1));
      } else if (e.key === 'Enter' && activeSuggestionIdx >= 0 && activeSuggestionIdx < maxItems) {
        e.preventDefault();
        handleSelectProductItem(matchingProducts[activeSuggestionIdx].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, activeSuggestionIdx, matchingProducts]);

  const handleSearchSubmit = (searchTerm?: string) => {
    const term = (searchTerm ?? query).trim();
    onClose();
    if (term) {
      router.push(`/?search=${encodeURIComponent(term)}#flagship-section`);
    } else {
      router.push('/#flagship-section');
    }
  };

  const handleSelectProductItem = (productId: string) => {
    onClose();
    const actualProd = ALL_PRODUCTS.find((p) => p.id === productId);
    if (actualProd && onSelectProduct) {
      onSelectProduct(actualProd);
    }
    router.push(`/products/${productId}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex flex-col justify-start">
      
      {/* Backdrop overlay covering below the search dropdown */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Main Full-Width Top Panel matching reference image */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full bg-white shadow-2xl border-b border-gray-200 animate-in slide-in-from-top-2 duration-200"
      >
        {/* ========================================================
            TOP BAR: Label "Search", Text Input, Search Icon, X Icon
           ======================================================== */}
        <div className="w-full border-b border-[#E6E2DA] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearchSubmit();
              }}
              className="flex items-center gap-2.5"
            >
              <div className="flex-1 flex items-center gap-2.5 bg-[#F8F7F4] border border-[#D5CFC4] focus-within:border-[#111111] rounded-full px-4 py-2.5 transition-colors">
                <Search className="w-4 h-4 text-[#5C5954] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="Search formulations, Shilajit, sprays..."
                  style={{ outline: 'none', boxShadow: 'none' }}
                  className="w-full text-sm font-medium text-[#111111] placeholder:text-[#8E8980] bg-transparent border-none p-0"
                  autoComplete="off"
                  spellCheck="false"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      onQueryChange('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="w-5 h-5 rounded-full bg-[#E6E2DA] text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="w-10 h-10 rounded-full bg-[#F8F7F4] hover:bg-[#111111] text-[#111111] hover:text-white border border-[#E6E2DA] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* ========================================================
            PRODUCTS SECTION: 5-Card Horizontal Image Grid
           ======================================================== */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-5 pb-8">
          {!hasExactMatch && debouncedQuery.trim() && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-amber-900 font-medium">
                No exact match for <strong>&ldquo;{debouncedQuery.trim()}&rdquo;</strong> — showing popular formulations instead.
              </span>
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="text-amber-900 font-bold underline hover:text-black cursor-pointer"
              >
                Clear search
              </button>
            </div>
          )}
          <div className="text-[11px] font-medium uppercase tracking-widest text-gray-500 mb-4">
            {hasExactMatch ? 'PRODUCTS' : 'POPULAR FORMULATIONS'}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {matchingProducts.slice(0, 5).map((product, idx) => (
              <button
                type="button"
                key={product.id}
                onClick={() => handleSelectProductItem(product.id)}
                className={`group cursor-pointer flex flex-col text-left rounded-xl p-1 transition-all ${
                  activeSuggestionIdx === idx ? 'ring-2 ring-[#C81E25] bg-neutral-50' : ''
                }`}
              >
                {/* Full-bleed Portrait Image */}
                <div className="relative w-full aspect-[3/4] bg-neutral-100 overflow-hidden">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  />
                </div>

                {/* Uppercase Product Title & Price below image */}
                <div className="pt-2.5 space-y-1">
                  <h5 className="text-[11px] sm:text-xs font-bold uppercase tracking-tight text-black line-clamp-2 leading-tight group-hover:text-[#EB1B23] transition-colors">
                    {product.name}
                  </h5>

                  <p className="text-xs font-semibold text-gray-900">
                    ₹{product.basePrice}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================
            BOTTOM ACTION STRIP: SEARCH FOR "<QUERY>" ->
           ======================================================== */}
        <div
          onClick={() => handleSearchSubmit()}
          className="border-t border-gray-200 bg-white hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-black">
              {query.trim()
                ? `SEARCH FOR "${query.toUpperCase()}"`
                : 'EXPLORE ALL FORMULATIONS'}
            </span>

            <ArrowRight className="w-5 h-5 text-black" />
          </div>
        </div>

      </div>

    </div>
  );
}
