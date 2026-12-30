'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ShoppingBag, Check, ArrowDown, Eye } from 'lucide-react';
import { Product, ProductPack } from '@/shared/types';
import ProductBadges, { getProductBadgeFlags } from '@/frontend/components/ProductBadges';
import Tooltip from '@/frontend/components/common/Tooltip';
import LiquidHeart from '@/frontend/components/common/LiquidHeart';
import LazyVideo from '@/frontend/components/common/LazyVideo';
import { useWishlist } from '@/frontend/context/WishlistContext';

interface StoreProductCardProps {
  product: Product;
  onAddToCart: (product: Product, pack: ProductPack) => void;
  onQuickView?: (product: Product) => void;
  className?: string;
  imageAspectClass?: string;
  imageSizes?: string;
  viewBadgeText?: string | null;
}

/**
 * Unified product card used across Homepage Bestsellers, Catalog,
 * Most Viewed, and Recently Viewed sections.
 */
export default function StoreProductCard({
  product,
  onAddToCart,
  onQuickView,
  className = '',
  imageAspectClass = 'aspect-[1/0.92] sm:aspect-[4/3.6]',
  imageSizes = '(max-width: 640px) 92vw, 300px',
  viewBadgeText,
}: StoreProductCardProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedPackIdx, setSelectedPackIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const fallbackPack: ProductPack = {
    packSize: 1,
    label: 'Single Pack',
    price: product.basePrice || 499,
    originalPrice: product.originalPrice || Math.round((product.basePrice || 499) * 1.4),
    discount: 'Special Deal',
  };
  const packs = product.packs && product.packs.length > 0 ? product.packs : [fallbackPack];
  const pack = packs[selectedPackIdx] || packs[0];
  const isFav = isWishlisted(product.id);
  const { discountPercent } = getProductBadgeFlags(product, pack);

  const extraUrls = (product.images || [])
    .map((img: any) => (typeof img === 'string' ? img : img?.url))
    .filter((url): url is string => Boolean(url));
  const altImage = extraUrls.find((url) => url !== product.image);
  const hasCoverVideo = Boolean(product.coverVideo && product.videoUrl);
  const hoverImage = hasCoverVideo ? altImage || product.image : altImage;
  const hoverVideo = !hasCoverVideo && !hoverImage ? product.videoUrl : undefined;

  const handleAddClick = () => {
    onAddToCart(product, pack);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`skeleton-handoff group relative rounded-2xl bg-white border border-[#E6E2DA] hover:border-[#C9C2B6] p-2.5 sm:p-4 shadow-[0_2px_8px_rgba(17,17,17,0.04)] hover:shadow-[0_14px_30px_-12px_rgba(17,17,17,0.14)] transition-all duration-200 flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Product Image / Video Stage with Floating Badge & Wishlist */}
        <div className={`relative w-full ${imageAspectClass} rounded-xl bg-[#F4F2ED] overflow-hidden img-zoom-container`}>
          <Link href={`/products/${product.id}`} className="relative w-full h-full block">
            {hasCoverVideo ? (
              <LazyVideo
                src={product.videoUrl!}
                poster={product.image}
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
                sizes={imageSizes}
                className="object-cover object-center"
              />
            )}

            {isHovered && hoverImage && (
              <Image
                src={hoverImage}
                alt={`${product.name} alternate view`}
                fill
                sizes={imageSizes}
                className="object-cover object-center z-[1] bg-[#F4F2ED] animate-fadeIn"
              />
            )}

            {isHovered && hoverVideo && (
              <div className="absolute inset-0 z-[1]">
                <video
                  src={hoverVideo}
                  poster={product.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </Link>

          {/* Floating Top-Left Badge + View Pill */}
          <div className="absolute top-2 left-2 z-10 flex items-center gap-1 pointer-events-none">
            <ProductBadges product={product} pack={pack} showDiscount={false} />
            {viewBadgeText && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#111111] bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-xs">
                <Eye className="w-3 h-3" />
                {viewBadgeText}
              </span>
            )}
          </div>

          {/* Floating Top-Right Wishlist Heart */}
          <div className="absolute top-2 right-2 z-10">
            <Tooltip label={isFav ? 'Remove from Wishlist' : 'Save to Wishlist'} position="left">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-xs flex items-center justify-center cursor-pointer transition-transform active:scale-90"
                aria-label="Wishlist"
              >
                <LiquidHeart liked={isFav} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </Tooltip>
          </div>

          {/* Floating Bottom-Right Quick View */}
          {onQuickView && (
            <div className="absolute bottom-2 right-2 z-10">
              <Tooltip label="Quick View" position="left">
                <button
                  type="button"
                  onClick={() => onQuickView(product)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-sm text-[#111111] border border-[#E6E2DA] shadow-xs flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-[#111111] hover:text-white"
                  aria-label="Quick View"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
            </div>
          )}
        </div>

        {/* Title & Tagline */}
        <div className="mt-2 sm:mt-3">
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="text-[13px] sm:text-sm font-bold text-[#111111] group-hover:text-[#C81E25] transition-colors line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>
          <p className="text-[11px] sm:text-xs text-[#5C5954] line-clamp-1 mt-0.5">
            {product.tagline}
          </p>

          {/* Pack Size Pills + Rating */}
          <div className="flex items-center justify-between gap-1.5 mt-2 sm:mt-2.5 min-h-[22px] sm:min-h-[26px]">
            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
              {packs.length > 1 &&
                packs.map((p, pIdx) => (
                  <button
                    key={p.packSize}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedPackIdx(pIdx);
                    }}
                    className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold cursor-pointer transition-colors ${
                      selectedPackIdx === pIdx
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#F1EFEA] text-[#5C5954] hover:text-[#111111]'
                    }`}
                  >
                    {p.packSize}x
                  </button>
                ))}
            </div>
            <div className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-[#F8F7F4] border border-[#E6E2DA] text-[10px] sm:text-[11px] font-semibold text-[#111111] shrink-0">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-amber-500 text-amber-500" />
              <span>{Number(product.rating || 5).toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Crisp Price Row + Full-Width Thumb-Friendly Add to Bag CTA */}
      <div className="mt-2 pt-2 sm:mt-3 sm:pt-3 border-t border-[#E6E2DA] space-y-2 sm:space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-[15px] sm:text-[17px] font-extrabold text-[#111111]">
              ₹{pack.price.toLocaleString('en-IN')}
            </span>
            {pack.originalPrice > pack.price && (
              <span className="text-[11px] sm:text-xs text-[#8E8980] line-through">
                ₹{pack.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          {discountPercent > 0 && (
            <span className="inline-flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] sm:text-[11px] font-extrabold text-[#1F5E43] whitespace-nowrap">
              <ArrowDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[2.75]" />
              {discountPercent}% OFF
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddClick}
          className={`w-full py-2 sm:py-2.5 px-4 rounded-full text-xs font-bold tracking-wide flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer transition-all duration-200 active:scale-[0.98] ${
            isAdded
              ? 'bg-[#1F5E43] text-white shadow-sm'
              : 'bg-[#111111] hover:bg-[#C81E25] text-white shadow-xs'
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
