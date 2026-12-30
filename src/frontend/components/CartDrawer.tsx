'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CartItem, Product, ProductPack } from '@/shared/types';
import { ALL_PRODUCTS } from '@/shared/data/products';
import { useCart } from '@/frontend/context/CartContext';
import {
  X,
  Trash2,
  ShieldCheck,
  EyeOff,
  Tag,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  Truck,
  ArrowUpRight,
} from 'lucide-react';

interface CartDrawerProps {
  isOpen?: boolean;
  onClose?: () => void;
  items?: CartItem[];
  onUpdateQuantity?: (productId: string, packSize: number, delta: number) => void;
  onRemoveItem?: (productId: string, packSize: number) => void;
  onClearCart?: () => void;
}

const ADDON_IDS = [
  'pt-silk-aloe-glide',
  'pt-extend-pocket-mist',
  'pt-warming-botanical-glide',
  'pt-stamina-max-gummies',
];

const QUICK_COUPONS = [
  { code: 'PLAY10', label: '10% OFF' },
  { code: 'MATCH10', label: '10% OFF' },
  { code: 'VIP20', label: '20% OFF' },
];

export default function CartDrawer(props: CartDrawerProps) {
  const router = useRouter();
  const cartContext = useCart();

  const isOpen = props.isOpen !== undefined ? props.isOpen : cartContext.isCartOpen;
  const onClose = props.onClose || (() => cartContext.setIsCartOpen(false));
  const items = props.items !== undefined ? props.items : cartContext.cart;
  const onUpdateQuantity = props.onUpdateQuantity || cartContext.updateQuantity;
  const onRemoveItem = props.onRemoveItem || cartContext.removeItem;
  const onClearCart = props.onClearCart || cartContext.clearCart;

  const [couponInput, setCouponInput] = useState('');
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const addonScrollRef = useRef<HTMLDivElement>(null);
  const [addonPaused, setAddonPaused] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const subtotal = items.reduce((sum, item) => sum + item.selectedPack.price * item.quantity, 0);
  const mrpTotal = items.reduce(
    (sum, item) =>
      sum + (item.selectedPack.originalPrice || item.selectedPack.price) * item.quantity,
    0
  );
  const mrpSavings = Math.max(0, mrpTotal - subtotal);

  const usingContext = props.items === undefined;
  const discount = usingContext
    ? cartContext.discount
    : cartContext.promoCode === 'PLAY10'
    ? Math.round(subtotal * 0.1)
    : 0;
  const shippingFee = usingContext
    ? cartContext.shippingFee
    : subtotal === 0 || subtotal >= 999
    ? 0
    : 99;
  const finalTotal = Math.max(0, subtotal - discount + shippingFee);
  const totalSavings = mrpSavings + discount;

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);

  const availableAddons = useMemo(() => {
    const inBagIds = new Set(items.map((i) => i.product.id));
    return ADDON_IDS.map((id) => ALL_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p) && !inBagIds.has(p!.id));
  }, [items]);

  useEffect(() => {
    if (!isOpen || addonPaused || availableAddons.length <= 1) return;
    const timer = setInterval(() => {
      const el = addonScrollRef.current;
      if (!el) return;
      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      if (maxScrollLeft <= 10) return;

      if (el.scrollLeft >= maxScrollLeft - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 235, behavior: 'smooth' });
      }
    }, 3200);
    return () => clearInterval(timer);
  }, [isOpen, addonPaused, availableAddons.length]);

  if (!isOpen) return null;

  const applyCode = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return;
    const success = await cartContext.applyPromo(clean);
    if (success) {
      setCouponMsg(null);
      setCouponInput('');
      setCouponOpen(false);
    } else {
      setCouponMsg({ text: 'Invalid or expired coupon code.', error: true });
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    applyCode(couponInput);
  };

  const handleUpgradePack = (item: CartItem, nextPack: ProductPack) => {
    onRemoveItem(item.product.id, item.selectedPack.packSize);
    cartContext.addToCart(item.product, nextPack, item.quantity);
  };

  const handleGoToCheckout = () => {
    onClose();
    router.push('/checkout');
  };

  const progressPct = Math.min(100, Math.round((subtotal / 1999) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Container */}
      <div className="fixed inset-y-0 right-0 w-full sm:max-w-md flex">
        <div className="w-full h-full bg-[#F8F7F4] sm:border-l border-[#E6E2DA] shadow-2xl flex flex-col justify-between text-[#111111] overflow-hidden">
          {/* Header */}
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#E6E2DA] flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#111111]" />
              <span className="font-bold text-[#111111] text-base sm:text-lg">Your Bag</span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F1EFEA] text-[#5C5954] border border-[#E6E2DA]">
                {totalUnits} {totalUnits === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-[11px] font-semibold text-[#8E8980] hover:text-[#C81E25] px-2 py-1 rounded-full hover:bg-[#F1EFEA] transition-colors cursor-pointer"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full text-[#8E8980] hover:text-[#111111] hover:bg-[#F1EFEA] transition-colors cursor-pointer"
                aria-label="Close bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Discreet Strip */}
          <div className="bg-[#1F5E43]/10 border-b border-[#1F5E43]/15 px-4 py-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#1F5E43]">
            <div className="flex items-center gap-1.5">
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span>100% Plain Box &bull; &ldquo;PT Logistics&rdquo; Billing</span>
            </div>
            <span className="text-[10px] uppercase tracking-wider font-bold">Discreet</span>
          </div>

          {/* Cart Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
            {items.length === 0 ? (
              <div className="py-14 px-4 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-white border border-[#E6E2DA] flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-7 h-7 text-[#C81E25]" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-[#111111] text-base">Your Bag is Empty</h3>
                  <p className="text-xs text-[#5C5954] max-w-xs mx-auto leading-relaxed">
                    Explore our AYUSH-certified Ayurvedic formulations crafted for natural stamina, control, and intimacy.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                  <Link
                    href="/catalog"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold transition-colors"
                  >
                    <span>Browse Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-full bg-white border border-[#E6E2DA] hover:border-[#111111] text-[#111111] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Continue
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Single Unified 3-Tier Reward Progress Bar */}
                <div className="p-3.5 rounded-2xl bg-white border border-[#E6E2DA] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#111111]">
                      {subtotal >= 1999 ? (
                        <span className="text-[#1F5E43] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          All Rewards Unlocked: Free Express Ship + Silk Pouch!
                        </span>
                      ) : subtotal >= 1499 ? (
                        <span>
                          Add <strong className="text-[#C81E25]">₹{(1999 - subtotal).toLocaleString('en-IN')}</strong> for <strong>VIP Priority Pack</strong>
                        </span>
                      ) : subtotal >= 999 ? (
                        <span>
                          Free Prepaid Shipping! Add <strong className="text-[#C81E25]">₹{(1499 - subtotal).toLocaleString('en-IN')}</strong> for <strong>Free Silk Pouch</strong>
                        </span>
                      ) : (
                        <span>
                          Free Prepaid Shipping unlocked! Add <strong className="text-[#C81E25]">₹{(999 - subtotal).toLocaleString('en-IN')}</strong> for <strong>Priority Dispatch</strong>
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] font-bold text-[#8E8980] shrink-0">{progressPct}%</span>
                  </div>

                  <div className="w-full h-1.5 bg-[#F1EFEA] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#111111] transition-all duration-500 rounded-full"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 text-[10px] font-semibold text-[#8E8980] text-center">
                    <span className={subtotal >= 999 ? 'text-[#1F5E43] font-bold' : ''}>
                      ₹999 Free Ship
                    </span>
                    <span className={subtotal >= 1499 ? 'text-[#1F5E43] font-bold' : ''}>
                      ₹1,499 Silk Pouch
                    </span>
                    <span className={subtotal >= 1999 ? 'text-[#C81E25] font-bold' : ''}>
                      ₹1,999 VIP Tier
                    </span>
                  </div>
                </div>

                {/* Bag Items with 1-Tap Pack Upgrade */}
                <div className="space-y-2.5">
                  {items.map((item) => {
                    const packList =
                      item.product.packs && item.product.packs.length > 0
                        ? item.product.packs
                        : ALL_PRODUCTS.find((p) => p.id === item.product.id)?.packs || [];
                    const nextPack = packList.find(
                      (p) => p.packSize > item.selectedPack.packSize
                    );

                    return (
                      <div
                        key={`${item.product.id}-${item.selectedPack.packSize}`}
                        className="p-3 rounded-2xl border border-[#E6E2DA] bg-white space-y-2.5"
                      >
                        <div className="flex gap-3">
                          <Link
                            href={`/products/${item.product.id}`}
                            onClick={onClose}
                            className="relative w-18 h-18 rounded-xl bg-[#F8F7F4] overflow-hidden shrink-0 border border-[#E6E2DA] block"
                          >
                            <Image
                              src={item.product.image}
                              alt={item.product.name}
                              fill
                              sizes="72px"
                              className="object-contain p-1.5"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link
                                  href={`/products/${item.product.id}`}
                                  onClick={onClose}
                                  className="font-bold text-xs text-[#111111] hover:text-[#C81E25] line-clamp-1 block transition-colors"
                                >
                                  {item.product.name}
                                </Link>
                                <p className="text-[11px] font-medium text-[#5C5954] mt-0.5 truncate">
                                  {item.selectedPack.label}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  onRemoveItem(item.product.id, item.selectedPack.packSize)
                                }
                                className="text-[#8E8980] hover:text-[#C81E25] transition-colors p-1 cursor-pointer shrink-0"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xs font-bold text-[#111111]">
                                  ₹{(item.selectedPack.price * item.quantity).toLocaleString('en-IN')}
                                </span>
                                {item.selectedPack.originalPrice > item.selectedPack.price && (
                                  <span className="text-[10px] text-[#8E8980] line-through">
                                    ₹
                                    {(
                                      item.selectedPack.originalPrice * item.quantity
                                    ).toLocaleString('en-IN')}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center border border-[#E6E2DA] rounded-full bg-[#F8F7F4]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQuantity(
                                      item.product.id,
                                      item.selectedPack.packSize,
                                      -1
                                    )
                                  }
                                  className="w-6 h-6 flex items-center justify-center text-[#5C5954] hover:text-[#111111] cursor-pointer"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 text-xs font-bold text-[#111111]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQuantity(
                                      item.product.id,
                                      item.selectedPack.packSize,
                                      1
                                    )
                                  }
                                  className="w-6 h-6 flex items-center justify-center text-[#5C5954] hover:text-[#111111] cursor-pointer"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 1-Tap Pack Upgrade */}
                        {nextPack && (
                          <button
                            type="button"
                            onClick={() => handleUpgradePack(item, nextPack)}
                            className="w-full px-3 py-1.5 rounded-xl bg-[#F8F7F4] hover:bg-[#111111] text-[#111111] hover:text-white border border-[#E6E2DA] text-[10px] font-bold flex items-center justify-between transition-colors cursor-pointer group"
                          >
                            <span>
                              Upgrade to {nextPack.packSize}x ({nextPack.discount || 'Value Pack'})
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[#C81E25] group-hover:text-white">
                              ₹{nextPack.price.toLocaleString('en-IN')}
                              <ArrowUpRight className="w-3 h-3" />
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Horizontal Mini-Strip Add-Ons */}
                {availableAddons.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                        Complete Your Routine
                      </span>
                      <span className="text-[10px] text-[#1F5E43] font-semibold">
                        1-Tap Add
                      </span>
                    </div>

                    <div
                      ref={addonScrollRef}
                      onMouseEnter={() => setAddonPaused(true)}
                      onMouseLeave={() => setAddonPaused(false)}
                      onTouchStart={() => setAddonPaused(true)}
                      onTouchEnd={() => setAddonPaused(false)}
                      className="flex gap-2.5 overflow-x-auto scrollbar-none pb-1 snap-x"
                    >
                      {availableAddons.map((addon) => {
                        const addonPack = addon.packs[0];
                        return (
                          <div
                            key={addon.id}
                            className="w-[225px] shrink-0 snap-start p-2.5 rounded-2xl bg-white border border-[#E6E2DA] flex items-center justify-between gap-2.5"
                          >
                            <Link
                              href={`/products/${addon.id}`}
                              onClick={onClose}
                              className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#F8F7F4] shrink-0 border border-[#E6E2DA]"
                            >
                              <Image
                                src={addon.image}
                                alt={addon.name}
                                fill
                                sizes="44px"
                                className="object-contain p-1"
                              />
                            </Link>
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-[#111111] truncate">
                                {addon.name}
                              </p>
                              <div className="flex items-center justify-between gap-1 mt-1">
                                <span className="text-xs font-bold text-[#C81E25]">
                                  ₹{addonPack.price}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => cartContext.addToCart(addon, addonPack, 1)}
                                  className="px-2.5 py-1 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-[10px] font-semibold cursor-pointer transition-colors"
                                >
                                  + Add
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Collapsible Promo Code */}
                <div className="rounded-2xl bg-white border border-[#E6E2DA] overflow-hidden">
                  {cartContext.promoCode ? (
                    <div className="px-3.5 py-2.5 flex items-center justify-between bg-[#1F5E43]/10 text-[11px] font-semibold text-[#1F5E43]">
                      <div className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        <span>
                          Code <strong>{cartContext.promoCode}</strong> applied (-₹
                          {discount.toLocaleString('en-IN')})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          cartContext.removePromo();
                          setCouponMsg(null);
                        }}
                        className="text-[#1F5E43] hover:text-[#C81E25] cursor-pointer p-0.5"
                        aria-label="Remove promo code"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setCouponOpen((prev) => !prev)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-[#111111] cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-[#C81E25]" />
                          <span>Have a promo code?</span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#8E8980] transition-transform duration-200 ${
                            couponOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {couponOpen && (
                        <div className="px-3.5 pb-3 pt-1 space-y-2 border-t border-[#E6E2DA]">
                          <form onSubmit={handleApplyPromo} className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Enter code (e.g. PLAY10)"
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value)}
                              className="flex-1 px-3 py-1.5 text-xs rounded-full bg-[#F8F7F4] border border-[#E6E2DA] text-[#111111] uppercase placeholder-[#8E8980] focus:outline-none focus:border-[#111111] font-semibold"
                            />
                            <button
                              type="submit"
                              className="px-4 py-1.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-xs font-semibold text-white cursor-pointer transition-colors"
                            >
                              Apply
                            </button>
                          </form>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-semibold text-[#8E8980]">Try:</span>
                            {QUICK_COUPONS.map((c) => (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => applyCode(c.code)}
                                className="px-2.5 py-0.5 rounded-full bg-[#F8F7F4] hover:bg-[#111111] hover:text-white border border-[#E6E2DA] text-[10px] font-bold text-[#111111] cursor-pointer transition-colors"
                              >
                                {c.code} ({c.label})
                              </button>
                            ))}
                          </div>

                          {couponMsg && couponMsg.error && (
                            <p className="text-[11px] font-semibold text-[#C81E25]">
                              {couponMsg.text}
                            </p>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Sticky Footer & Checkout */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-[#E6E2DA] bg-white space-y-2.5">
              {/* Dynamic Dispatch Estimate + Total Savings */}
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[#5C5954] font-medium">
                  <Truck className="w-3.5 h-3.5 text-[#111111]" />
                  <span>Arrives in 24–48 hrs</span>
                </span>
                {totalSavings > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#1F5E43] font-bold">
                    <Sparkles className="w-3 h-3" />
                    <span>Save ₹{totalSavings.toLocaleString('en-IN')}</span>
                  </span>
                )}
              </div>

              <div className="space-y-1 text-xs pt-1 border-t border-[#E6E2DA]/60">
                <div className="flex justify-between text-[#5C5954]">
                  <span>Subtotal</span>
                  <span className="text-[#111111] font-semibold">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#1F5E43] font-semibold">
                    <span>Promo ({cartContext.promoCode})</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5C5954]">
                  <span>Discreet Shipping</span>
                  <span>
                    {shippingFee === 0 ? (
                      <strong className="text-[#1F5E43]">FREE</strong>
                    ) : (
                      `₹${shippingFee}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm sm:text-base font-bold text-[#111111] pt-1.5 border-t border-[#E6E2DA]">
                  <span>Total</span>
                  <span>₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleGoToCheckout}
                  className="w-full py-3 px-3 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Checkout &rarr;</span>
                </button>

                <button
                  type="button"
                  onClick={handleGoToCheckout}
                  className="w-full py-3 px-3 rounded-full bg-[#F8F7F4] hover:bg-[#F1EFEA] text-[#111111] border border-[#E6E2DA] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <span className="text-[#C81E25] truncate">⚡ Instant UPI</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
