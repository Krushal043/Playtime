'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { ALL_PRODUCTS } from '@/shared/data/products';
import { Product, ProductPack, CategoryType } from '@/shared/types';
import { useCart } from '@/frontend/context/CartContext';
import { useDebounce } from '@/frontend/hooks/useDebounce';
import { useScrollRestoration } from '@/frontend/hooks/useScrollRestoration';
import { fetchWithTimeout } from '@/frontend/lib/fetchWithTimeout';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroHeroIsland from '@/frontend/components/AeroHeroIsland';
import AeroSearchCategoryBar from '@/frontend/components/AeroSearchCategoryBar';
import AeroBestsellersRow from '@/frontend/components/AeroBestsellersRow';
import AeroTrustStrip from '@/frontend/components/AeroTrustStrip';
import AeroFooter from '@/frontend/components/AeroFooter';

const AeroBentoCategories = dynamic(() => import('@/frontend/components/AeroBentoCategories'));
const AeroTechnologyGrid = dynamic(() => import('@/frontend/components/AeroTechnologyGrid'));
const CustomerReviews = dynamic(() => import('@/frontend/components/CustomerReviews'));
const CustomBundleBuilder = dynamic(() => import('@/frontend/components/CustomBundleBuilder'));
const InfluencerVideoSection = dynamic(() => import('@/frontend/components/home/InfluencerVideoSection'));
const ProductRecommendationCarousel = dynamic(() => import('@/frontend/components/ProductRecommendationCarousel'));

const DiscreetBillingPreviewModal = dynamic(() => import('@/frontend/components/DiscreetBillingPreviewModal'), { ssr: false });
const AgeVerificationModal = dynamic(() => import('@/frontend/components/AgeVerificationModal'), { ssr: false });
const IntimacyQuizModal = dynamic(() => import('@/frontend/components/IntimacyQuizModal'), { ssr: false });
const DoctorConsultationDrawer = dynamic(() => import('@/frontend/components/DoctorConsultationDrawer'), { ssr: false });
const ProductQuickView = dynamic(() => import('@/frontend/components/ProductQuickView'), { ssr: false });
const WhatsAppChatButton = dynamic(() => import('@/frontend/components/WhatsAppChatButton'), { ssr: false });

export default function Home() {
  const { addToCart, setIsCartOpen } = useCart();
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isDoctorDrawerOpen, setIsDoctorDrawerOpen] = useState(false);
  
  // Live products from MongoDB (start with 4 fallback products for instant render)
  const [products, setProducts] = useState<Product[]>(ALL_PRODUCTS.slice(0, 4));
  const [loadingProducts, setLoadingProducts] = useState(true);
  useScrollRestoration('home', !loadingProducts);

  // Filters & Quick View
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 250);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Fetch live products from MongoDB on load
  const fetchLiveProducts = () => {
    setLoadingProducts(true);
    fetchWithTimeout('/api/products', undefined, 7000)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const live: Product[] = data.products;
          if (live.length < 4) {
            const existingIds = new Set(live.map((p) => p.id));
            const extras = ALL_PRODUCTS.filter((p) => !existingIds.has(p.id)).slice(0, 4 - live.length);
            setProducts([...live, ...extras]);
          } else {
            setProducts(live);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch live products:', err))
      .finally(() => setLoadingProducts(false));
  };

  useEffect(() => {
    fetchLiveProducts();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('search');
      const cat = params.get('category');
      if (q) setSearchQuery(q);
      if (cat) setSelectedCategory(cat as CategoryType);
      if (q || cat) {
        setTimeout(() => {
          const el = document.getElementById('flagship-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    }
  }, []);

  const handleAddToCart = (product: Product, pack: ProductPack, quantity = 1) => {
    addToCart(product, pack, quantity);
  };

  const scrollToBestsellers = () => {
    const el = document.getElementById('flagship-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Filtered products list based on search and category
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        prod.category === selectedCategory ||
        (selectedCategory === 'bestsellers' && (prod.badge || prod.isFeatured));

      const q = debouncedSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.tagline.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, debouncedSearchQuery]);

  return (
    <div className="min-h-screen w-full overflow-x-clip silver-shade-bg flex flex-col selection:bg-[#EB1B23]/25 selection:text-[#0A0A0A]">
      
      {/* 18+ Discretion Gate */}
      <AgeVerificationModal />

      {/* Clean Colorful Header with Integrated Search */}
      <AeroNavbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDoctor={() => setIsDoctorDrawerOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* SECTION 1: Grand Hero Island Container */}
      <AeroHeroIsland
        flagship={products[0]}
        onShopClick={scrollToBestsellers}
        onQuizClick={() => setIsQuizOpen(true)}
      />

      {/* SECTION 2: Search Bar & Category Filter Pills */}
      <AeroSearchCategoryBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onOpenDoctor={() => setIsDoctorDrawerOpen(true)}
      />

      {/* SECTION 3: Bestseller Formulations (Hit of Sales Row) */}
      <AeroBestsellersRow
        products={filteredProducts}
        loading={loadingProducts}
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        onResetFilters={() => {
          setSearchQuery('');
          setSelectedCategory('all');
        }}
        onAddToCart={(prod, pack) => handleAddToCart(prod, pack, 1)}
        onQuickView={(prod) => setQuickViewProduct(prod)}
      />

      {/* SECTION 4: Influencer Video Reels & Unboxing UGC (Loved by Doctors, Creators & Couples) */}
      <InfluencerVideoSection
        onAddToCart={(prod, pack) => handleAddToCart(prod, pack, 1)}
      />

      {/* SECTION 4B: 1-Click Couple Kit Builder (Save 35%) */}
      <CustomBundleBuilder onSuccess={() => setIsCartOpen(true)} />

      {/* SECTION 5: 2x2 Bento Category Collection Cards */}
      <AeroBentoCategories
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          scrollToBestsellers();
        }}
        onAddToCart={(prod, pack) => handleAddToCart(prod, pack, 1)}
      />

      {/* SECTION 6: 6-Column Ayurvedic Science & Clinical Standards Grid */}
      <AeroTechnologyGrid />

      {/* SECTION 7: Verified Customer Testimonials */}
      <CustomerReviews />

      {/* Most Viewed & Recently Viewed Carousels */}
      <ProductRecommendationCarousel mode="most-viewed" products={products} />
      <ProductRecommendationCarousel mode="recently-viewed" products={products} />

      {/* SECTION 8: 4 Horizontal Trust Badges Strip */}
      <AeroTrustStrip />

      {/* Clean Minimalist Footer (From Reference Design) */}
      <AeroFooter
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          scrollToBestsellers();
        }}
        onOpenBillingModal={() => setIsBillingModalOpen(true)}
      />

      {/* Discreet Billing Preview Modal */}
      {isBillingModalOpen && (
        <DiscreetBillingPreviewModal
          isOpen={isBillingModalOpen}
          onClose={() => setIsBillingModalOpen(false)}
        />
      )}

      {/* 30-Second Intimacy Matcher Quiz Modal */}
      {isQuizOpen && (
        <IntimacyQuizModal
          isOpen={isQuizOpen}
          onClose={() => setIsQuizOpen(false)}
          onAddToCart={(prod, pack) => handleAddToCart(prod, pack, 1)}
        />
      )}

      {/* In-House Doctor Consultation Drawer */}
      {isDoctorDrawerOpen && (
        <DoctorConsultationDrawer
          isOpen={isDoctorDrawerOpen}
          onClose={() => setIsDoctorDrawerOpen(false)}
        />
      )}

      {/* Product Quick View Modal */}
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={(p, pack, qty) => handleAddToCart(p, pack, qty)}
        />
      )}

      {/* Floating Bot (Left) + WhatsApp & Instagram (Right) */}
      <WhatsAppChatButton />

    </div>
  );
}
