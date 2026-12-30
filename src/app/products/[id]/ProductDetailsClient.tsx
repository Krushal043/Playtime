'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { getProductById, ALL_PRODUCTS } from '@/shared/data/products';
import { Product } from '@/shared/types';
import { useCart } from '@/frontend/context/CartContext';
import { useAuth } from '@/frontend/context/AuthContext';
import { fetchWithTimeout } from '@/frontend/lib/fetchWithTimeout';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import WhatsAppChatButton from '@/frontend/components/WhatsAppChatButton';
const FloatingStickyBuyBar = dynamic(() => import('@/frontend/components/FloatingStickyBuyBar'), { ssr: false });
const DiscreetBillingPreviewModal = dynamic(() => import('@/frontend/components/DiscreetBillingPreviewModal'), { ssr: false });
import MobileAutoCarousel from '@/frontend/components/MobileAutoCarousel';
import ProductBadges from '@/frontend/components/ProductBadges';
import CarouselDots from '@/frontend/components/CarouselDots';
import LiquidHeart from '@/frontend/components/common/LiquidHeart';
import { useWishlist } from '@/frontend/context/WishlistContext';
import ProductRecommendationCarousel from '@/frontend/components/ProductRecommendationCarousel';
import { recordProductView, shouldIncrementServerView } from '@/frontend/lib/viewHistory';
import {
  Star,
  ShieldCheck,
  EyeOff,
  Lock,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  X,
  ZoomIn,
  Zap,
  ShoppingBag,
  Truck,
  ExternalLink,
  Minus,
  Plus,
  Play,
  Leaf,
  Copy,
  Check,
  Tag,
} from 'lucide-react';

const PRODUCT_GALLERY: Record<string, { url: string; label: string }[]> = {
  'pt-extend-spray': [
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451386/raftaar/images/vnn2mq0rvjwx4kdg6ssi.jpg',
      label: 'Product',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451387/raftaar/images/joauovukdnaxnbrrnvhm.jpg',
      label: 'Formula',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451382/raftaar/images/fjuois8fe8erbch7zkj4.jpg',
      label: 'Botanicals',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451387/raftaar/images/e5kza0xtcmmtdnhgtzmt.jpg',
      label: 'Plain Box',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451381/raftaar/images/xzqowla1n0f1v6aik7ln.jpg',
      label: 'Lifestyle',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451388/raftaar/images/fzkdywt7rqubrcniimio.jpg',
      label: 'Lab Tested',
    },
  ],
  'pt-shilajit-gold': [
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451389/raftaar/images/jj4zbktalayddzibjkpb.jpg',
      label: 'Amber Jar',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451389/raftaar/images/rernjlk8vpsetlabs996.jpg',
      label: 'Brass Spoon',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451379/raftaar/images/lmt1lxxus5rknxhopcah.jpg',
      label: 'Vitality',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451387/raftaar/images/e5kza0xtcmmtdnhgtzmt.jpg',
      label: 'Plain Box',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451384/raftaar/images/hqntuvvoneqza2njtu9w.jpg',
      label: 'Endurance',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451388/raftaar/images/fzkdywt7rqubrcniimio.jpg',
      label: 'Lab Tested',
    },
  ],
  'pt-power-duo-bundle': [
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451390/raftaar/images/ndfpw0mdludts1x8wfia.jpg',
      label: 'Power Duo',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451386/raftaar/images/vnn2mq0rvjwx4kdg6ssi.jpg',
      label: 'Extend Spray',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451389/raftaar/images/jj4zbktalayddzibjkpb.jpg',
      label: 'Shilajit Gold',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451387/raftaar/images/e5kza0xtcmmtdnhgtzmt.jpg',
      label: 'Plain Box',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451381/raftaar/images/xzqowla1n0f1v6aik7ln.jpg',
      label: 'Couples',
    },
    {
      url: 'https://res.cloudinary.com/xufcfdvu/image/upload/v1798451388/raftaar/images/fzkdywt7rqubrcniimio.jpg',
      label: 'AYUSH Seal',
    },
  ],
};

const VERIFIED_REVIEWS = [
  {
    author: 'Rohan S.',
    location: 'Mumbai',
    rating: 5,
    title: 'Zero numbness and no partner transfer',
    date: '3 days ago',
    comment:
      'Absorbs cleanly in 10 minutes and feels completely natural. Plain brown box arrived with zero logos.',
    badge: 'Verified',
  },
  {
    author: 'Vikram & Neha K.',
    location: 'Bangalore',
    rating: 5,
    title: 'Noticeable stamina & discreet delivery',
    date: '1 week ago',
    comment:
      'Shilajit boosted daily energy and the spray handles climax control effortlessly. Received at office with zero branding.',
    badge: 'Couples Kit',
  },
  {
    author: 'Amitabh M.',
    location: 'New Delhi',
    rating: 5,
    title: 'Genuine Himalayan Shilajit purity',
    date: '2 weeks ago',
    comment:
      'Dissolves cleanly in warm water and includes the brass spoon. Great quality and 100% discreet billing.',
    badge: 'Lab Tested',
  },
];

export default function ProductDetailsClient({
  initialData,
  initialProduct,
}: {
  initialData?: Product;
  initialProduct?: Product;
}) {
  const params = useParams();
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const productId = (params?.id as string) || 'pt-extend-spray';
  const product: Product =
    initialData || initialProduct || getProductById(productId) || ALL_PRODUCTS[0];

  const galleryItems =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images.map((img, i) => ({
          url: img.url,
          label: img.label || `View ${i + 1}`,
        }))
      : PRODUCT_GALLERY[product.id] || [{ url: product.image, label: 'Product' }];

  const productVideoUrl = product.videoUrl?.trim() || '';

  type MediaSlot = { type: 'image' | 'video'; url: string; label: string };
  const imageSlots: MediaSlot[] = galleryItems
    .slice(0, productVideoUrl ? 5 : 6)
    .map((item) => ({
      type: 'image' as const,
      url: item.url,
      label: item.label,
    }));

  const mediaSlots: MediaSlot[] = [...imageSlots];
  if (productVideoUrl) {
    const requestedSlot = Math.min(6, Math.max(1, Number(product.videoSlot) || 6));
    const insertIdx = Math.min(requestedSlot - 1, mediaSlots.length);
    mediaSlots.splice(insertIdx, 0, {
      type: 'video' as const,
      url: productVideoUrl,
      label: 'Product Video',
    });
  }

  const { user } = useAuth();
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<string | null>(null);
  const [mobileSlideIndex, setMobileSlideIndex] = useState(0);
  const [mobileOpenSection, setMobileOpenSection] = useState<string>('overview');

  useEffect(() => {
    if (!product?.id) return;
    recordProductView(product.id);
    if (shouldIncrementServerView(product.id)) {
      fetchWithTimeout(
        `/api/products/${encodeURIComponent(product.id)}/view`,
        { method: 'POST' },
        5000
      ).catch(() => {});
    }
    if (user?.phone || user?.email) {
      fetchWithTimeout(
        '/api/customers',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'view',
            phone: user.phone,
            email: user.email,
            name: user.name,
            productId: product.id,
            productName: product.name,
          }),
        },
        4000
      ).catch(() => {});
    }
  }, [product?.id, user?.phone, user?.email]);

  useEffect(() => {
    if (!product?.id) return;
    fetchWithTimeout(`/api/reviews?productId=${encodeURIComponent(product.id)}`, undefined, 6000)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.reviews)) setReviews(d.reviews);
      })
      .catch(() => {});
  }, [product?.id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product?.id) return;
    setReviewSubmitting(true);
    setReviewStatus(null);
    try {
      const res = await fetchWithTimeout(
        '/api/reviews',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: product.id,
            productName: product.name,
            customerName: reviewName.trim() || user?.name || 'Verified Buyer',
            customerPhone: user?.phone || '',
            rating: reviewRating,
            title: reviewTitle.trim(),
            comment: reviewComment.trim(),
          }),
        },
        8000
      );
      const data = await res.json();
      if (data.success) {
        setReviewStatus(data.message || 'Review submitted for approval!');
        setReviewTitle('');
        setReviewComment('');
        setReviewFormOpen(false);
      } else {
        setReviewStatus(data.message || 'Could not submit review.');
      }
    } catch {
      setReviewStatus('Network error submitting review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  useEffect(() => {
    if (previewIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setPreviewIndex((prev) =>
          prev === null ? 0 : (prev - 1 + mediaSlots.length) % mediaSlots.length
        );
      } else if (e.key === 'ArrowRight') {
        setPreviewIndex((prev) =>
          prev === null ? 0 : (prev + 1) % mediaSlots.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewIndex, mediaSlots.length]);

  const safePacks =
    product.packs && product.packs.length > 0
      ? product.packs
      : [
          {
            packSize: 1,
            label: 'Single Pack',
            price: product.basePrice || 499,
            originalPrice: product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
            discount: 'Special Deal',
          },
        ];

  const [selectedPackIndex, setSelectedPackIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const couponCarouselRef = useRef<HTMLDivElement>(null);
  const [isCouponPaused, setIsCouponPaused] = useState(false);
  const [coupons, setCoupons] = useState<
    { code: string; discountType: string; discountValue: number; minSpend: number }[]
  >([
    { code: 'PLAY10', discountType: 'percentage', discountValue: 10, minSpend: 0 },
    { code: 'MATCH10', discountType: 'percentage', discountValue: 10, minSpend: 499 },
    { code: 'VIP20', discountType: 'percentage', discountValue: 20, minSpend: 999 },
  ]);

  useEffect(() => {
    fetchWithTimeout('/api/coupons', undefined, 4000)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.coupons) && data.coupons.length > 0) {
          setCoupons(data.coupons);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isCouponPaused || coupons.length <= 1) return;
    const timer = setInterval(() => {
      const el = couponCarouselRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const step = Math.round(el.clientWidth * 0.85);
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3500);
    return () => clearInterval(timer);
  }, [isCouponPaused, coupons.length]);
  const [addedToast, setAddedToast] = useState(false);

  const [activeTab, setActiveTab] = useState<'overview' | 'howToUse' | 'specs' | 'faq'>('overview');
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);

  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');

  const selectedPack = safePacks[selectedPackIndex] || safePacks[0];
  const unitPrice = Math.round(selectedPack.price / Math.max(1, selectedPack.packSize));
  const totalSavings = Math.max(0, (selectedPack.originalPrice - selectedPack.price) * quantity);

  const handleAddToCart = () => {
    addToCart(product, selectedPack, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2600);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedPack, quantity, false);
    setIsCartOpen(false);
    router.push('/checkout?express=1');
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.trim().length === 6 && /^\d+$/.test(pincode.trim())) {
      setPincodeStatus('valid');
    } else {
      setPincodeStatus('invalid');
    }
  };

  const relatedProduct = ALL_PRODUCTS.find((p) => p.id !== product.id) || ALL_PRODUCTS[0];

  return (
    <div className="w-full min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
      <AeroNavbar />

      {/* Slim Desktop Breadcrumb (Hidden on mobile so image + title appear right away) */}
      <nav aria-label="Breadcrumb" className="hidden sm:block w-full bg-white border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between text-xs text-[#5C5954]">
          <div className="flex items-center gap-2 truncate">
            <Link href="/" className="hover:text-[#C81E25] font-medium transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8E8980] shrink-0" />
            <Link href="/#flagship-section" className="hover:text-[#C81E25] font-medium capitalize transition-colors">
              {product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8E8980] shrink-0" />
            <span className="font-semibold text-[#111111] truncate">{product.name}</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5 text-[#1F5E43]">
              <EyeOff className="w-3.5 h-3.5" />
              100% Plain Box
            </span>
            <span className="text-[#E6E2DA]">|</span>
            <span className="flex items-center gap-1.5 text-[#111111]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C81E25]" />
              AYUSH Certified
            </span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 pt-0 pb-24 sm:py-8 space-y-6 sm:space-y-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-start">
          {/* LEFT SECTION: Mobile Full-Bleed Swipeable Gallery | Desktop 6-Slot 2-Col Grid */}
          <div className="lg:col-span-7">
            {/* MOBILE VIEW (< sm): Clean Full-Bleed Edge-to-Edge Swipe Gallery */}
            <div className="sm:hidden -mx-4 relative bg-white border-b border-[#E6E2DA]">
              <div
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (el.clientWidth > 0) {
                    setMobileSlideIndex(Math.round(el.scrollLeft / el.clientWidth));
                  }
                }}
                className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none touch-auto"
              >
                {mediaSlots.map((slot, idx) => (
                  <div
                    key={idx}
                    onClick={() => setPreviewIndex(idx)}
                    className="relative w-full h-[235px] shrink-0 snap-center flex items-center justify-center cursor-pointer bg-white"
                  >
                    {slot.type === 'video' ? (
                      <video
                        src={slot.url}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image
                        src={slot.url}
                        alt={slot.label}
                        fill
                        priority={idx === 0}
                        sizes="100vw"
                        className="object-cover object-center"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Clean Bottom-Right Slide Counter Pill (e.g. 1/6) */}
              {mediaSlots.length > 1 && (
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-[#E6E2DA] text-[#111111] text-[11px] font-bold shadow-xs pointer-events-none">
                  {mobileSlideIndex + 1}/{mediaSlots.length}
                </div>
              )}

              {/* Top-Right Wishlist Heart */}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm border border-[#E6E2DA] flex items-center justify-center shadow-xs cursor-pointer active:scale-90 transition-transform"
                aria-label="Wishlist"
              >
                <LiquidHeart liked={isWishlisted(product.id)} className="w-4 h-4" />
              </button>
            </div>

            {/* DESKTOP / TABLET VIEW (sm+): 6-Slot 2-Column Large Grid */}
            <div className="hidden sm:grid sm:grid-cols-2 gap-4">
              {mediaSlots.map((slot, idx) =>
                slot.type === 'video' ? (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPreviewIndex(idx)}
                    className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#111111] border border-[#E6E2DA] hover:border-[#111111] cursor-pointer group transition-colors"
                    title="Preview Product Video"
                  >
                    <video
                      src={slot.url}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-xs text-white text-[10px] font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-3 h-3" />
                      <span>Preview</span>
                    </span>
                  </button>
                ) : (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPreviewIndex(idx)}
                    className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-[#E6E2DA] hover:border-[#111111] group cursor-zoom-in transition-colors"
                    title={`Preview ${slot.label}`}
                  >
                    <Image
                      src={slot.url}
                      alt={slot.label}
                      fill
                      priority={idx < 2}
                      sizes="(max-width: 1024px) 46vw, 28vw"
                      className="object-contain p-2 group-hover:scale-103 transition-transform duration-500"
                    />
                    <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 border border-[#E6E2DA] text-[#111111] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                      <ZoomIn className="w-3.5 h-3.5" />
                    </span>
                  </button>
                )
              )}
            </div>
          </div>

          {/* RIGHT SECTION: Clean Editorial Info on Mobile | Card on Desktop */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            <div className="sm:bg-white sm:rounded-2xl sm:p-6 sm:border sm:border-[#E6E2DA] space-y-2.5 sm:space-y-4">
              {/* Category + Rating */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C81E25]">
                  {product.category}
                </span>
                <a
                  href="#reviews-section"
                  className="flex items-center gap-1 text-xs font-semibold text-[#111111] hover:text-[#C81E25]"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{Number(product.rating || 4.9).toFixed(1)}</span>
                  <span className="text-[#8E8980] font-normal">
                    ({(product.reviewsCount || 0).toLocaleString()} verified reviews)
                  </span>
                </a>
              </div>

              {/* Badges + In Stock */}
              <div className="flex flex-wrap items-center gap-2">
                <ProductBadges product={product} pack={selectedPack} size="md" />
                <span className="text-[11px] font-semibold text-[#1F5E43] bg-[#1F5E43]/10 px-2.5 py-1 rounded-full shrink-0">
                  In Stock
                </span>
              </div>

              {/* Title + 1-line tagline */}
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-[26px] font-bold text-[#111111] tracking-tight leading-snug">
                  {product.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#5C5954] mt-0.5 line-clamp-1 sm:line-clamp-2">
                  {product.tagline}
                </p>
              </div>

              {/* Price Row: Price + Discount + In Stock + Quick Add to Bag */}
              <div className="flex items-center justify-between gap-2 py-2.5 border-y border-[#E6E2DA]">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-xl sm:text-3xl font-bold text-[#111111]">
                    ₹{selectedPack.price.toLocaleString('en-IN')}
                  </span>
                  {selectedPack.originalPrice > selectedPack.price && (
                    <span className="text-xs sm:text-sm text-[#8E8980] line-through">
                      ₹{selectedPack.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                  {selectedPack.discount && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#C81E25]/10 text-[#C81E25]">
                      {selectedPack.discount}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="shrink-0 h-10 px-10 sm:px-14 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs sm:text-sm font-bold tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2 active:scale-[0.97] shadow-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
              </div>

              {/* Multiple Coupons Carousel */}
              <div className="space-y-1.5">
                <div
                  ref={couponCarouselRef}
                  onMouseEnter={() => setIsCouponPaused(true)}
                  onMouseLeave={() => setIsCouponPaused(false)}
                  onTouchStart={() => setIsCouponPaused(true)}
                  onTouchEnd={() => setIsCouponPaused(false)}
                  className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scrollbar-none pt-2.5 pb-1"
                >
                  {coupons.map((c) => {
                    const offerLabel =
                      c.discountType === 'percentage'
                        ? `Get ${c.discountValue}% OFF`
                        : `Get ₹${c.discountValue} OFF`;
                    const conditionText =
                      c.minSpend > 0
                        ? `On orders ₹${c.minSpend.toLocaleString('en-IN')}+`
                        : 'Valid on all orders';
                    const isCopied = copiedCode === c.code;

                    return (
                      <div
                        key={c.code}
                        className="relative w-[86%] sm:w-[82%] shrink-0 snap-start rounded-xl border border-dashed border-[#C81E25]/40 bg-[#C81E25]/[0.03] px-3.5 pt-4 pb-2.5 flex items-center justify-between gap-2.5"
                      >
                        <span className="absolute -top-2.5 left-3 px-2.5 py-0.5 rounded-full bg-[#111111] text-white text-[10px] font-bold tracking-wide">
                          {offerLabel}
                        </span>

                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-[#C81E25]/10 text-[#C81E25] flex items-center justify-center shrink-0">
                            <Tag className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#111111] truncate">{offerLabel}</p>
                            <p className="text-[11px] text-[#5C5954] truncate">{conditionText}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(c.code);
                            setCopiedCode(c.code);
                            setTimeout(() => setCopiedCode(null), 1800);
                          }}
                          className="shrink-0 px-3 py-1.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>{c.code}</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
                {coupons.length > 1 && (
                  <CarouselDots containerRef={couponCarouselRef} count={coupons.length} />
                )}
              </div>

              {/* Pack Selector: Clean Cards with Save Badge */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#111111]">
                    Select Pack: <span className="text-[#C81E25]">{selectedPack.label}</span>
                  </span>
                  <span className="text-[#5C5954]">₹{unitPrice}/unit</span>
                </div>

                <div
                  className={`grid gap-2 ${
                    safePacks.length === 2
                      ? 'grid-cols-2'
                      : safePacks.length === 1
                      ? 'grid-cols-1'
                      : 'grid-cols-3'
                  }`}
                >
                  {safePacks.map((pack, index) => {
                    const isSelected = selectedPackIndex === index;
                    const pct =
                      pack.originalPrice > pack.price
                        ? Math.round(((pack.originalPrice - pack.price) / pack.originalPrice) * 100)
                        : 0;
                    return (
                      <button
                        key={pack.packSize}
                        type="button"
                        onClick={() => setSelectedPackIndex(index)}
                        className={`relative pt-4 pb-2.5 px-2.5 sm:px-3 rounded-xl border text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#111111] text-white border-[#111111] shadow-md'
                            : 'bg-white hover:bg-[#F8F7F4] border-[#E6E2DA] text-[#111111]'
                        }`}
                      >
                        {pct > 0 && (
                          <span
                            className={`absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                              isSelected
                                ? 'bg-[#C81E25] text-white'
                                : 'bg-[#1F5E43] text-white'
                            }`}
                          >
                            Save {pct}%
                          </span>
                        )}
                        <p className="text-[11px] font-semibold truncate">
                          {pack.packSize}x Pack
                        </p>
                        <p className="text-sm font-extrabold mt-0.5">
                          ₹{pack.price.toLocaleString('en-IN')}
                        </p>
                        {pack.originalPrice > pack.price && (
                          <p className={`text-[10px] line-through ${isSelected ? 'text-neutral-400' : 'text-[#8E8980]'}`}>
                            ₹{pack.originalPrice.toLocaleString('en-IN')}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Signature Buy Now */}
              <div className="space-y-2.5 pt-1">
                {totalSavings > 0 && (
                  <div className="flex items-center justify-end">
                    <span className="text-xs font-semibold text-[#1F5E43]">
                      You save ₹{totalSavings.toLocaleString('en-IN')} on this pack
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 pt-1.5">
                  <div className="flex items-center border border-[#D5CFC4] rounded-full bg-[#F8F7F4] font-bold h-12 px-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2 text-[#5C5954] hover:text-[#111111] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs text-[#111111]">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="p-2 text-[#5C5954] hover:text-[#111111] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Signature BUY NOW Button with Prepaid Offer & UPI Badges */}
                  <div className="relative flex-1 min-w-0">
                    <span className="absolute -top-2.5 left-3.5 z-10 px-2 py-0.5 rounded-full bg-[#1F5E43] text-white text-[9px] sm:text-[10px] font-bold tracking-wide shadow-xs whitespace-nowrap">
                      Extra 5% Off on Prepaid / UPI
                    </span>
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="w-full h-12 px-4 sm:px-5 rounded-full bg-gradient-to-r from-[#C81E25] via-[#B81920] to-[#9E141A] hover:from-[#D6242C] hover:to-[#B81920] text-white shadow-lg shadow-[#C81E25]/25 transition-all cursor-pointer flex items-center justify-between gap-2 active:scale-[0.98]"
                    >
                      <span className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider whitespace-nowrap">
                        <Zap className="w-4 h-4 fill-white shrink-0" />
                        <span>Buy Now</span>
                      </span>

                      <span className="flex items-center gap-1 shrink-0">
                        <span className="px-1.5 py-0.5 rounded bg-white text-[#111111] text-[9px] font-black tracking-tight">
                          UPI
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white text-[#111111] text-[9px] font-black tracking-tight">
                          GPay
                        </span>
                        <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white text-[#5F259F] text-[9px] font-black tracking-tight">
                          PhonePe
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                {addedToast && (
                  <div className="p-2.5 rounded-xl bg-[#1F5E43]/10 border border-[#1F5E43]/25 text-[#1F5E43] text-xs font-semibold flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Added {quantity}x to bag
                    </span>
                    <Link href="/checkout" className="underline font-bold">
                      Checkout &rarr;
                    </Link>
                  </div>
                )}
              </div>

              {/* Compact PIN Check + Discreet Billing */}
              <div className="pt-3 border-t border-[#E6E2DA] space-y-2.5">
                <form onSubmit={handlePincodeCheck} className="flex gap-2">
                  <div className="relative flex-1">
                    <Truck className="w-3.5 h-3.5 text-[#8E8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => {
                        setPincode(e.target.value);
                        setPincodeStatus('idle');
                      }}
                      placeholder="Check delivery PIN code"
                      className="w-full pl-9 pr-3 py-2 rounded-full border border-[#D5CFC4] text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-[#F1EFEA] hover:bg-[#111111] text-[#111111] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Check
                  </button>
                </form>

                {pincodeStatus === 'valid' && (
                  <p className="text-[11px] text-[#1F5E43] font-medium">
                    Ships to {pincode} in 2–3 days in a plain unmarked box. COD available.
                  </p>
                )}
                {pincodeStatus === 'invalid' && (
                  <p className="text-[11px] text-[#C81E25] font-medium">
                    Enter a valid 6-digit Indian PIN code.
                  </p>
                )}

                <div className="flex items-center justify-between text-[11px] text-[#5C5954]">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-[#111111]" />
                    Billed discreetly as &ldquo;PT Logistics&rdquo;
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsBillingModalOpen(true)}
                    className="text-[#C81E25] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span>Preview SMS</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* PRODUCT DETAILS: Minimal Hairline Accordion on Mobile | Tabs on Desktop */}
            <div className="sm:hidden border-t border-[#E6E2DA] divide-y divide-[#E6E2DA]">
              {[
                { id: 'overview', label: 'Overview & Benefits' },
                { id: 'howToUse', label: 'How to Use' },
                { id: 'specs', label: 'Ingredients & Specs' },
                { id: 'faq', label: 'FAQs' },
              ].map((sec) => {
                const isOpen = mobileOpenSection === sec.id;
                return (
                  <div key={sec.id}>
                    <button
                      type="button"
                      onClick={() => setMobileOpenSection(isOpen ? '' : sec.id)}
                      className="w-full py-3.5 flex items-center justify-between text-xs font-bold text-[#111111] cursor-pointer"
                    >
                      <span>{sec.label}</span>
                      <ChevronDown className={`w-4 h-4 text-[#5C5954] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="pb-4 text-xs text-[#5C5954] leading-relaxed">
                        {sec.id === 'overview' && (
                          <div className="space-y-3 pt-2">
                            <p className="text-[#111111]">{product.description}</p>
                            {product.features && product.features.length > 0 && (
                              <ul className="space-y-1.5">
                                {product.features.map((feat, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1F5E43] shrink-0 mt-0.5" />
                                    <span>{feat}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                        {sec.id === 'howToUse' && (
                          <ol className="space-y-1.5 list-decimal pl-4 pt-2">
                            {(product.howToUse && product.howToUse.length > 0
                              ? product.howToUse
                              : ['Follow the recommended metered dosage on the label.', 'Allow 10 minutes for absorption.']
                            ).map((step, i) => (
                              <li key={i} className="text-[#111111]">{step}</li>
                            ))}
                          </ol>
                        )}
                        {sec.id === 'specs' && (
                          <div className="space-y-2 pt-2">
                            {Object.entries(product.specs || {}).map(([key, val]) => (
                              <div key={key} className="p-2.5 rounded-lg bg-[#F8F7F4] border border-[#E6E2DA]">
                                <p className="text-[10px] uppercase tracking-wider text-[#8E8980] font-semibold">{key}</p>
                                <p className="text-xs font-semibold text-[#111111] mt-0.5">{String(val)}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {sec.id === 'faq' && (
                          <div className="space-y-2.5 pt-2">
                            {(product.faq || []).map((item, i) => (
                              <div key={i}>
                                <h4 className="text-xs font-bold text-[#111111]">{item.q}</h4>
                                <p className="text-xs text-[#5C5954] mt-0.5">{item.a}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="hidden sm:block bg-white rounded-2xl p-6 border border-[#E6E2DA]">
              <div className="flex border-b border-[#E6E2DA] gap-5 overflow-x-auto text-xs sm:text-sm font-semibold scrollbar-none">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'howToUse', label: 'How to Use' },
                  { id: 'specs', label: 'Ingredients & Specs' },
                  { id: 'faq', label: 'FAQs' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`pb-3 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-[#111111] text-[#111111]'
                        : 'border-transparent text-[#5C5954] hover:text-[#111111]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="pt-4 text-xs sm:text-sm text-[#5C5954] leading-relaxed">
                {activeTab === 'overview' && (
                  <div className="space-y-3.5">
                    <p className="text-[#111111]">{product.description}</p>
                    {product.features && product.features.length > 0 && (
                      <ul className="space-y-2">
                        {product.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#1F5E43] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {activeTab === 'howToUse' && (
                  <ol className="space-y-2 list-decimal pl-5">
                    {(product.howToUse && product.howToUse.length > 0
                      ? product.howToUse
                      : [
                          'Follow the recommended metered dosage on the label.',
                          'Allow 10 minutes for complete absorption before intimacy.',
                        ]
                    ).map((step, i) => (
                      <li key={i} className="text-[#111111]">
                        {step}
                      </li>
                    ))}
                  </ol>
                )}

                {activeTab === 'specs' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.entries(product.specs || {}).map(([key, val]) => (
                      <div key={key} className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA]">
                        <p className="text-[10px] uppercase tracking-wider text-[#8E8980] font-semibold flex items-center gap-1.5">
                          <Leaf className="w-3 h-3 text-[#1F5E43]" />
                          {key}
                        </p>
                        <p className="text-xs font-semibold text-[#111111] mt-1">{String(val)}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'faq' && (
                  <div className="space-y-3">
                    {(product.faq || []).map((item, i) => (
                      <div key={i} className="pb-3 border-b border-[#E6E2DA] last:border-0 last:pb-0">
                        <h4 className="text-xs font-bold text-[#111111]">{item.q}</h4>
                        <p className="text-xs text-[#5C5954] mt-1">{item.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH SECTION: VERIFIED REVIEWS (3-Col Desktop, 1-Col Auto-Scroll + Arrows Mobile) */}
        <section id="reviews-section" className="bg-white rounded-2xl p-5 sm:p-7 border border-[#E6E2DA] space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C81E25]">
                Verified Reviews
              </p>
              <h2 className="text-lg sm:text-2xl font-bold text-[#111111]">
                Customer feedback
              </h2>
            </div>
            <div className="flex items-center gap-1.5 bg-[#F8F7F4] border border-[#E6E2DA] px-3.5 py-1.5 rounded-full">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span className="text-xs sm:text-sm font-bold text-[#111111]">{product.rating}</span>
              <span className="text-[11px] text-[#5C5954]">
                ({(product.reviewsCount || 0).toLocaleString()})
              </span>
            </div>
          </div>

          <MobileAutoCarousel
            desktopGridClass="md:grid md:grid-cols-3"
            breakpoint="md"
            intervalMs={4200}
          >
            {VERIFIED_REVIEWS.map((rev, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] flex flex-col justify-between space-y-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex text-amber-500">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      ))}
                    </div>
                    <span className="text-[10px] font-semibold text-[#1F5E43]">{rev.badge}</span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#111111]">{rev.title}</h3>
                  <p className="text-xs text-[#5C5954] leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                </div>
                <p className="text-[10px] text-[#8E8980] pt-2 border-t border-[#E6E2DA]">
                  <strong className="text-[#111111]">{rev.author}</strong> &bull; {rev.location} &bull; {rev.date}
                </p>
              </div>
            ))}
          </MobileAutoCarousel>
        </section>

        {/* FULL-WIDTH SECTION: COMPLETE YOUR ROUTINE */}
        <section className="p-4 sm:p-7 rounded-2xl bg-white border border-[#E6E2DA] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 overflow-hidden">
          <div className="flex items-center gap-3.5 w-full sm:w-auto flex-1 min-w-0">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-[#F1EFEA] border border-[#E6E2DA]">
              <Image src={relatedProduct.image} alt={relatedProduct.name} fill className="object-contain p-1.5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#C81E25]">
                Complete Your Routine
              </span>
              <h3 className="text-sm sm:text-lg font-bold text-[#111111] truncate">
                {relatedProduct.name}
              </h3>
              <p className="text-xs text-[#5C5954] mt-0.5 truncate">
                From ₹{relatedProduct.basePrice} &bull; 100% Plain Box Delivery
              </p>
            </div>
          </div>

          <Link
            href={`/products/${relatedProduct.id}`}
            className="w-full sm:w-auto text-center shrink-0 px-6 py-3 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold transition-colors"
          >
            View Product &rarr;
          </Link>
        </section>

        {/* Recently Viewed & Most Viewed Carousels */}
        <div className="space-y-2 pt-2">
          <ProductRecommendationCarousel
            mode="recently-viewed"
            excludeProductId={product.id}
          />
          <ProductRecommendationCarousel
            mode="most-viewed"
            excludeProductId={product.id}
          />
        </div>
      </main>

      {/* Mobile Fixed Edge-to-Edge Bottom Buy Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E2DA] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="shrink-0">
          <p className="text-[10px] text-[#5C5954] font-medium">Total</p>
          <p className="text-base font-bold text-[#111111] leading-tight">
            ₹{(selectedPack.price * quantity).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex-1 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            className="py-2.5 px-3 rounded-full bg-[#111111] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="py-2.5 px-3 rounded-full bg-[#C81E25] text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>

      {/* Desktop Floating Sticky Buy Bar */}
      <div className="hidden sm:block">
        <FloatingStickyBuyBar
          product={product}
          selectedPack={selectedPack}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          threshold={320}
        />
      </div>

      {/* Verified Customer Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="bg-white rounded-3xl border border-[#E6E2DA] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1EFEA] pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#111111]">
                Verified Customer Reviews ({reviews.length})
              </h2>
              <p className="text-xs text-[#5C5954]">
                Real feedback from discreetly delivered orders.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReviewFormOpen((prev) => !prev)}
              className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold cursor-pointer transition-colors self-start sm:self-auto"
            >
              {reviewFormOpen ? 'Close Form' : 'Write a Review'}
            </button>
          </div>

          {reviewStatus && (
            <p className="text-xs font-semibold text-[#1F5E43] bg-[#1F5E43]/10 border border-[#1F5E43]/20 px-4 py-2.5 rounded-xl">
              {reviewStatus}
            </p>
          )}

          {reviewFormOpen && (
            <form onSubmit={handleReviewSubmit} className="p-4 sm:p-5 rounded-2xl bg-[#F8F7F4] border border-[#E6E2DA] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6E2DA] bg-white text-xs"
                />
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E6E2DA] bg-white text-xs font-semibold"
                >
                  <option value={5}>★★★★★ (5/5 - Excellent)</option>
                  <option value={4}>★★★★☆ (4/5 - Very Good)</option>
                  <option value={3}>★★★☆☆ (3/5 - Good)</option>
                  <option value={2}>★★☆☆☆ (2/5 - Fair)</option>
                  <option value={1}>★☆☆☆☆ (1/5 - Poor)</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Review Title (e.g., Effective & Discreet)"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E2DA] bg-white text-xs"
              />
              <textarea
                rows={3}
                required
                placeholder="Share your experience..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E2DA] bg-white text-xs"
              />
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {reviews.length === 0 ? (
            <p className="text-xs text-[#5C5954]">
              No customer reviews published for this product yet. Be the first to share your experience!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev: any) => (
                <div key={rev._id} className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#E6E2DA] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#111111]">{rev.customerName}</span>
                    <span className="text-amber-500 font-bold">{'★'.repeat(rev.rating || 5)}</span>
                  </div>
                  <p className="text-xs font-bold text-[#111111]">{rev.title}</p>
                  <p className="text-xs text-[#5C5954] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <DiscreetBillingPreviewModal
        isOpen={isBillingModalOpen}
        onClose={() => setIsBillingModalOpen(false)}
      />

      {/* Full-Screen Unified Media Preview Lightbox (Images + Video) */}
      {previewIndex !== null && mediaSlots[previewIndex] && (
        <div
          onClick={() => setPreviewIndex(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-between p-4 sm:p-6"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex items-center justify-between text-white"
          >
            <div className="text-xs sm:text-sm font-semibold">
              {mediaSlots[previewIndex].label}{' '}
              <span className="text-neutral-400 font-normal ml-2">
                {previewIndex + 1} / {mediaSlots.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewIndex(null)}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Preview Stage */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex-1 my-4 flex items-center justify-center"
          >
            <button
              type="button"
              onClick={() =>
                setPreviewIndex((prev) =>
                  prev === null ? 0 : (prev - 1 + mediaSlots.length) % mediaSlots.length
                )
              }
              className="absolute left-0 sm:left-2 z-10 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Previous media"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="relative w-full h-[60vh] sm:h-[70vh] flex items-center justify-center">
              {mediaSlots[previewIndex].type === 'video' ? (
                <video
                  src={mediaSlots[previewIndex].url}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="max-w-full max-h-full rounded-xl object-contain"
                />
              ) : (
                <Image
                  src={mediaSlots[previewIndex].url}
                  alt={mediaSlots[previewIndex].label}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setPreviewIndex((prev) =>
                  prev === null ? 0 : (prev + 1) % mediaSlots.length
                )
              }
              className="absolute right-0 sm:right-2 z-10 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Next media"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Thumbnail Strip */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 scrollbar-none"
          >
            {mediaSlots.map((slot, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPreviewIndex(idx)}
                className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all flex items-center justify-center ${
                  slot.type === 'video' ? 'bg-[#111111]' : 'bg-white'
                } ${
                  previewIndex === idx
                    ? 'border-[#C81E25] scale-105'
                    : 'border-white/20 opacity-60 hover:opacity-100'
                }`}
              >
                {slot.type === 'video' ? (
                  <Play className="w-5 h-5 fill-white text-white" />
                ) : (
                  <Image src={slot.url} alt={slot.label} fill className="object-contain p-1" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <AeroFooter />
      <WhatsAppChatButton />
    </div>
  );
}
