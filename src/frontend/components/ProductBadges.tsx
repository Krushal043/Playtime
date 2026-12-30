'use client';

import React from 'react';
import { Flame, Sparkles, Tag } from 'lucide-react';
import { Product, ProductPack } from '@/shared/types';

interface ProductBadgesProps {
  product: Pick<Product, 'badge' | 'isBestseller' | 'isNewArrival' | 'isFeatured' | 'basePrice' | 'originalPrice'>;
  pack?: Pick<ProductPack, 'price' | 'originalPrice' | 'discount'>;
  size?: 'sm' | 'md';
  showDiscount?: boolean;
  className?: string;
}

export function getProductBadgeFlags(
  product: Pick<Product, 'badge' | 'isBestseller' | 'isNewArrival' | 'isFeatured' | 'basePrice' | 'originalPrice'>,
  pack?: Pick<ProductPack, 'price' | 'originalPrice' | 'discount'>
) {
  const badgeText = (product.badge || '').toLowerCase();

  const isNewArrival =
    Boolean(product.isNewArrival) ||
    badgeText.includes('new arrival') ||
    badgeText.includes('new release') ||
    badgeText.includes('just launched');

  const isBestseller =
    Boolean(product.isBestseller) ||
    (!isNewArrival &&
      (badgeText.includes('bestseller') ||
        badgeText.includes('best seller') ||
        badgeText.includes('flagship') ||
        badgeText.includes('favorite') ||
        Boolean(product.isFeatured)));

  const currentPrice = pack?.price ?? product.basePrice;
  const comparePrice = pack?.originalPrice ?? product.originalPrice ?? 0;

  let discountPercent = 0;
  if (comparePrice > currentPrice && currentPrice > 0) {
    discountPercent = Math.round(((comparePrice - currentPrice) / comparePrice) * 100);
  } else if (pack?.discount) {
    const match = pack.discount.match(/(\d+)\s*%/);
    if (match) discountPercent = Number(match[1]);
  }

  return {
    isBestseller,
    isNewArrival,
    discountPercent,
  };
}

export default function ProductBadges({
  product,
  pack,
  size = 'sm',
  showDiscount = true,
  className = '',
}: ProductBadgesProps) {
  const { isBestseller, isNewArrival, discountPercent } = getProductBadgeFlags(product, pack);

  if (!isBestseller && !isNewArrival && (!showDiscount || discountPercent <= 0)) {
    return null;
  }

  const pillClass =
    size === 'md'
      ? 'px-3 py-1 text-[11px] gap-1.5'
      : 'px-2 py-0.5 text-[9.5px] gap-1';

  const iconClass = size === 'md' ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5';

  return (
    <div className={`flex flex-nowrap items-center gap-1 whitespace-nowrap ${className}`}>
      {isBestseller && (
        <span
          className={`inline-flex items-center rounded-full font-bold uppercase tracking-wider bg-[#111111] text-white ${pillClass}`}
        >
          <Flame className={`${iconClass} text-amber-400 fill-amber-400`} />
          <span>Bestseller</span>
        </span>
      )}

      {isNewArrival && (
        <span
          className={`inline-flex items-center rounded-full font-bold uppercase tracking-wider bg-[#1F5E43] text-white ${pillClass}`}
        >
          <Sparkles className={iconClass} />
          <span>New Arrival</span>
        </span>
      )}

      {showDiscount && discountPercent > 0 && (
        <span
          className={`inline-flex items-center rounded-full font-bold uppercase tracking-wider bg-[#C81E25] text-white ${pillClass}`}
        >
          <Tag className={iconClass} />
          <span>{discountPercent}% OFF</span>
        </span>
      )}
    </div>
  );
}
