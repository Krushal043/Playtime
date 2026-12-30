'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, ShieldCheck, X } from 'lucide-react';
import { ALL_PRODUCTS } from '@/shared/data/products';

interface PurchaseProof {
  id: number;
  customer: string;
  city: string;
  productId: string;
  productName: string;
  timeAgo: string;
  imageUrl: string;
}

const RECENT_PURCHASES: PurchaseProof[] = [
  {
    id: 1,
    customer: 'Rohan Desai',
    city: 'Pune',
    productId: ALL_PRODUCTS[0].id,
    productName: ALL_PRODUCTS[0].name,
    timeAgo: '19 mins ago',
    imageUrl: ALL_PRODUCTS[0].image,
  },
  {
    id: 2,
    customer: 'Karan & Pooja',
    city: 'Mumbai',
    productId: ALL_PRODUCTS[2]?.id || ALL_PRODUCTS[0].id,
    productName: ALL_PRODUCTS[2]?.name || ALL_PRODUCTS[0].name,
    timeAgo: '7 mins ago',
    imageUrl: ALL_PRODUCTS[2]?.image || ALL_PRODUCTS[0].image,
  },
  {
    id: 3,
    customer: 'Vikram Sharma',
    city: 'Bengaluru',
    productId: ALL_PRODUCTS[1]?.id || ALL_PRODUCTS[0].id,
    productName: ALL_PRODUCTS[1]?.name || ALL_PRODUCTS[0].name,
    timeAgo: '12 mins ago',
    imageUrl: ALL_PRODUCTS[1]?.image || ALL_PRODUCTS[0].image,
  },
  {
    id: 4,
    customer: 'Aman Verma',
    city: 'Delhi NCR',
    productId: ALL_PRODUCTS[3]?.id || ALL_PRODUCTS[0].id,
    productName: ALL_PRODUCTS[3]?.name || ALL_PRODUCTS[0].name,
    timeAgo: '4 mins ago',
    imageUrl: ALL_PRODUCTS[3]?.image || ALL_PRODUCTS[0].image,
  },
];

export default function LivePurchaseProofToast() {
  const pathname = usePathname();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const isHiddenRoute =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/checkout') ||
    pathname?.startsWith('/account') ||
    pathname?.startsWith('/order-success');
  const isProductPage = pathname?.startsWith('/products/');

  useEffect(() => {
    if (isDismissed || isHiddenRoute) return;

    const initialTimer = setTimeout(() => {
      setIsVisible(true);
    }, 3500);

    const interval = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % RECENT_PURCHASES.length);
        setIsVisible(true);
      }, 1200);
    }, 11000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isDismissed, isHiddenRoute]);

  if (isHiddenRoute || isDismissed || !isVisible) return null;

  const current = RECENT_PURCHASES[currentIndex];
  const bottomClass = isProductPage ? 'bottom-[156px] sm:bottom-[84px]' : 'bottom-[84px]';

  return (
    <aside
      aria-label="Bot live order update"
      className={`fixed ${bottomClass} left-4 sm:left-6 z-40 w-[calc(100%-2rem)] max-w-[310px] animate-in fade-in slide-in-from-bottom-3 duration-300 pointer-events-auto`}
    >
      <div className="relative bg-[#111111] text-white rounded-2xl rounded-bl-sm border border-white/15 shadow-[0_16px_40px_-10px_rgba(0,0,0,0.45)] p-3">
        {/* Speech Bubble Tail pointing to the Bot Icon below */}
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 left-4 w-3 h-3 rotate-45 bg-[#111111] border-r border-b border-white/15"
        />

        {/* Bot Message Header */}
        <div className="flex items-center justify-between gap-2 mb-2 pr-5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            <Bot className="w-3 h-3" />
            <span>Concierge Live Update</span>
          </span>
          <span className="text-[10px] text-neutral-400">{current.timeAgo}</span>
        </div>

        {/* Product & Order Row */}
        <div className="flex items-center gap-2.5">
          <Link
            href={`/products/${current.productId}`}
            className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/15 bg-white/10"
          >
            <Image
              src={current.imageUrl}
              alt={current.productName}
              fill
              sizes="48px"
              className="object-cover"
            />
          </Link>

          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-neutral-300 leading-snug truncate">
              <span className="font-bold text-white">{current.customer}</span> ({current.city}) ordered
            </p>
            <Link href={`/products/${current.productId}`}>
              <p className="text-xs font-bold text-white hover:text-[#E85D63] truncate transition-colors mt-0.5">
                {current.productName}
              </p>
            </Link>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 mt-0.5">
              <ShieldCheck className="w-3 h-3" />
              <span>Verified Plain-Box Dispatch</span>
            </span>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-white/10 hover:bg-[#C81E25] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </aside>
  );
}
