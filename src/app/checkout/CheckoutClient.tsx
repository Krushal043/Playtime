'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/frontend/context/CartContext';
import { useAuth } from '@/frontend/context/AuthContext';
import { Address, Order, OrderItem } from '@/shared/types';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import ProcessButton from '@/frontend/components/common/ProcessButton';
import TurnstileCaptcha from '@/frontend/components/TurnstileCaptcha';
import { fetchWithTimeout } from '@/frontend/lib/fetchWithTimeout';
import {
  ShieldCheck,
  EyeOff,
  Lock,
  ChevronRight,
  ChevronDown,
  ShoppingBag,
  ArrowLeft,
  CreditCard,
  QrCode,
  Building2,
  Banknote,
  MapPin,
  Tag,
  Zap,
  AlertTriangle,
  RotateCcw,
  CheckCircle2
} from 'lucide-react';

export default function CheckoutClient() {
  const router = useRouter();
  const {
    cart,
    subtotal,
    discount,
    shippingFee,
    finalTotal,
    promoCode,
    applyPromo,
    removePromo,
    clearCart
  } = useCart();
  const { user, addOrder, addAddress } = useAuth();

  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Address state
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; error?: boolean } | null>(null);

  const [addressForm, setAddressForm] = useState<Omit<Address, 'id'>>({
    fullName: user?.name || '',
    phone: user?.phone || '',
    alternatePhone: '',
    pincode: '400050',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    addressType: 'Home',
    isDefault: true
  });

  // Shipping preferences
  const [unmarkedBox, setUnmarkedBox] = useState(true);
  const [discreteCallOnArrival, setDiscreteCallOnArrival] = useState(true);
  const [hideContentsFromPartner, setHideContentsFromPartner] = useState(true);
  const [customDeliveryNote, setCustomDeliveryNote] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isOrderRedirecting, setIsOrderRedirecting] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState<{ title: string; message: string } | null>(null);
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [otpInput, setOtpInput] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [emailVerifiedToken, setEmailVerifiedToken] = useState('');
  const [otpStatus, setOtpStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm' | 'BHIM'>('GPay');
  const [pinLookupMsg, setPinLookupMsg] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string>('');

  const handlePincodeChange = async (rawPin: string) => {
    const clean = rawPin.replace(/\D/g, '').slice(0, 6);
    setAddressForm((prev) => ({ ...prev, pincode: clean }));
    setPinLookupMsg(null);

    if (clean.length === 6) {
      try {
        const res = await fetchWithTimeout(`https://api.postalpincode.in/pincode/${clean}`, undefined, 4000);
        const data = await res.json();
        const postOffice = data?.[0]?.PostOffice?.[0];
        if (postOffice?.District && postOffice?.State) {
          setAddressForm((prev) => ({
            ...prev,
            city: postOffice.District,
            state: postOffice.State,
          }));
          setPinLookupMsg(`${postOffice.District}, ${postOffice.State} detected`);
        }
      } catch {
        // silent fallback to manual city/state input
      }
    }
  };

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'COD'>('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardData, setCardData] = useState({
    number: '',
    name: user?.name || '',
    expiry: '',
    cvv: ''
  });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Reset idempotency key only when cart contents or payment method change
  useEffect(() => {
    idempotencyKeyRef.current =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }, [cart, paymentMethod, promoCode]);

  // Sync user addresses if available & auto-advance Buy Now to Payment
  const expressAppliedRef = useRef(false);

  useEffect(() => {
    if (user?.addresses && user.addresses.length > 0) {
      const defaultAddr = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setSelectedAddressId(defaultAddr.id);
      setIsAddingNewAddress(false);

      if (
        !expressAppliedRef.current &&
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('express') === '1'
      ) {
        expressAppliedRef.current = true;
        setUnmarkedBox(true);
        setDiscreteCallOnArrival(true);
        setHideContentsFromPartner(true);
        setActiveStep(3);
      }
    } else {
      setIsAddingNewAddress(true);
    }
  }, [user]);

  // Sync abandoned cart in background when user enters a valid 10-digit phone
  useEffect(() => {
    const rawPhone = (addressForm.phone || user?.phone || '').replace(/\D/g, '').slice(-10);
    if (rawPhone.length !== 10 || cart.length === 0) return;

    const timer = setTimeout(() => {
      fetchWithTimeout(
        '/api/abandoned-carts',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: rawPhone,
            name: addressForm.fullName || user?.name || '',
            email: contactEmail.trim() || user?.email || '',
            subtotal,
            items: cart.map((item) => ({
              productId: item.product.id,
              productName: item.product.name,
              packLabel: item.selectedPack.label,
              quantity: item.quantity,
              price: item.selectedPack.price,
            })),
          }),
        },
        5000
      ).catch(() => {});
    }, 1200);

    return () => clearTimeout(timer);
  }, [addressForm.phone, addressForm.fullName, user?.phone, user?.name, contactEmail, cart, subtotal]);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = await applyPromo(couponInput);
    if (ok) {
      setCouponMsg({ text: 'Coupon applied! Discount updated.' });
    } else {
      setCouponMsg({ text: 'Invalid or expired coupon code.', error: true });
    }
  };

  const getEffectiveAddress = (): Address => {
    if (!isAddingNewAddress && user?.addresses) {
      const found = user.addresses.find((a) => a.id === selectedAddressId);
      if (found) return found;
    }
    return {
      ...addressForm,
      id: `addr_${Date.now()}`
    };
  };

  const handleProceedToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAddingNewAddress) {
      if (!addressForm.fullName || !addressForm.phone || !addressForm.addressLine1 || !addressForm.pincode) {
        alert('Please fill out all required address fields.');
        return;
      }
      if (user) {
        const saved = addAddress(addressForm);
        setSelectedAddressId(saved.id);
        setIsAddingNewAddress(false);
      }
    }
    setActiveStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToStep3 = () => {
    setActiveStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPrepaid = paymentMethod !== 'COD';
  const potentialPrepaidDiscount =
    subtotal > 0 ? Math.min(100, Math.max(25, Math.round(subtotal * 0.05))) : 0;
  const prepaidDiscount = isPrepaid ? potentialPrepaidDiscount : 0;
  const codFee = !isPrepaid && subtotal > 0 ? 49 : 0;
  const payableTotal = Math.max(0, finalTotal - prepaidDiscount + codFee);
  const totalPrepaidAdvantage = potentialPrepaidDiscount + 49;

  const handleSendEmailOtp = async () => {
    const email = contactEmail.trim().toLowerCase();
    if (!email) {
      setOtpStatus({ text: 'Please enter an email address first.', error: true });
      return;
    }
    setOtpSending(true);
    setOtpStatus(null);
    try {
      const res = await fetchWithTimeout(
        '/api/auth/email-otp/send',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        },
        8000
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        setOtpStatus({ text: data.message || 'Could not send OTP.', error: true });
      } else {
        setOtpToken(data.otpToken || '');
        setOtpStatus({
          text: data.devOtp
            ? `OTP sent! (Dev preview code: ${data.devOtp})`
            : '6-digit OTP sent to your email.',
        });
      }
    } catch {
      setOtpStatus({ text: 'Network error sending OTP.', error: true });
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (!otpInput.trim() || !otpToken) return;
    setOtpVerifying(true);
    setOtpStatus(null);
    try {
      const res = await fetchWithTimeout(
        '/api/auth/email-otp/verify',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: contactEmail.trim().toLowerCase(),
            otp: otpInput.trim(),
            otpToken,
          }),
        },
        8000
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        setOtpStatus({ text: data.message || 'Invalid OTP.', error: true });
      } else {
        setEmailVerifiedToken(data.emailVerifiedToken || '');
        setOtpStatus({ text: 'Email verified successfully.' });
      }
    } catch {
      setOtpStatus({ text: 'Verification failed. Retry.', error: true });
    } finally {
      setOtpVerifying(false);
    }
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    setOrderError(null);
    setPaymentFailed(null);

    const shippingAddress = getEffectiveAddress();
    const orderId = `PT-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderItems: OrderItem[] = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      productImage: item.product.image,
      packLabel: item.selectedPack.label,
      packSize: item.selectedPack.packSize,
      price: item.selectedPack.price,
      quantity: item.quantity
    }));

    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'COD' : 'Paid',
      billingDescriptor: 'PT Logistics',
      subtotal,
      discount: discount + prepaidDiscount,
      couponCode: promoCode || undefined,
      shippingFee: shippingFee + codFee,
      totalAmount: payableTotal,
      discreetDeliveryPreference: {
        unmarkedBox,
        discreteCallOnArrival,
        hideContentsFromPartner,
        customNote: customDeliveryNote || undefined
      },
      status: 'Confirmed',
      estimatedDelivery: 'Estimated delivery in 2-3 business days',
      trackingNumber: `EXP-IN-${orderId.replace('PT-', '')}`
    };

    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      }
      const idempotencyKey = idempotencyKeyRef.current;

      // POST order directly to MongoDB database with Idempotency-Key & 15s timeout!
      const res = await fetchWithTimeout(
        '/api/orders',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify({
          orderId,
          idempotencyKey,
          customer: {
            name: shippingAddress.fullName,
            phone: shippingAddress.phone,
            email: contactEmail.trim() || user?.email || '',
            address: `${shippingAddress.addressLine1} ${shippingAddress.addressLine2 || ''} ${shippingAddress.landmark || ''}`.trim(),
            city: shippingAddress.city,
            state: shippingAddress.state,
            pincode: shippingAddress.pincode,
          },
          items: cart.map((item) => ({
            productId: item.product.id,
            productName: item.product.name,
            packLabel: item.selectedPack.label,
            packSize: item.selectedPack.packSize,
            quantity: item.quantity,
            price: item.selectedPack.price,
            image: item.product.image,
          })),
          pricing: {
            subtotal,
            discount: discount + prepaidDiscount,
            shippingFee: shippingFee + codFee,
            totalAmount: payableTotal,
            promoCode: promoCode || undefined,
          },
          paymentMethod,
          notes: customDeliveryNote || undefined,
          website_honeypot: honeypot || undefined,
          turnstileToken: turnstileToken || undefined,
          emailVerifiedToken: emailVerifiedToken || undefined,
        }),
        },
        15000
      );

      const data = await res.json();
      if (!res.ok || data?.success === false) {
        const errMsg = data?.message || 'Unable to complete your payment. Please check your details and try again.';
        setOrderError(errMsg);
        setPaymentFailed({
          title: paymentMethod === 'COD' ? 'Order Could Not Be Placed' : 'Payment Failed',
          message: errMsg,
        });
        setIsSubmitting(false);
        return;
      }

      const confirmedOrderId = data.orderId || orderId;
      const tokenQuery = data.accessToken ? `?token=${encodeURIComponent(data.accessToken)}` : '';

      setIsOrderRedirecting(true);
      addOrder(newOrder);
      clearCart();
      setIsSubmitting(false);
      router.push(`/order-success/${confirmedOrderId}${tokenQuery}`);
    } catch (err) {
      console.error('Order API error:', err);
      const errMsg = 'We could not reach the payment server in time. Your bag is safe — please retry or switch to Cash on Delivery.';
      setOrderError(errMsg);
      setPaymentFailed({
        title: paymentMethod === 'COD' ? 'Connection Timeout' : 'Payment Could Not Be Verified',
        message: errMsg,
      });
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    if (isOrderRedirecting) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
          <AeroNavbar />
          <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center space-y-6 flex items-center justify-center">
            <div className="rounded-2xl p-8 sm:p-10 bg-white border border-[#E6E2DA] shadow-sm space-y-4 w-full">
              <div className="w-14 h-14 rounded-2xl bg-[#1F7A4C]/10 text-[#1F7A4C] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-[#111111]">Order Confirmed</h2>
              <p className="text-xs sm:text-sm text-[#5C5954] leading-relaxed">
                Preparing your order summary &amp; discreet dispatch details...
              </p>
            </div>
          </div>
          <AeroFooter />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
        <AeroNavbar />
        <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center space-y-6">
          <div className="rounded-2xl p-8 sm:p-10 bg-white border border-[#E6E2DA] shadow-sm space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#F1EFEA] text-[#C81E25] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-[#111111]">Your Bag is Empty</h2>
            <p className="text-xs sm:text-sm text-[#5C5954] leading-relaxed">
              Add an Ayurvedic formulation or couples kit to your bag to proceed with 100% discreet delivery.
            </p>
            <Link
              href="/"
              className="inline-block px-7 py-3.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold tracking-wide transition-colors"
            >
              Explore Formulations &rarr;
            </Link>
          </div>
        </div>
        <AeroFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
      <AeroNavbar />

      {/* Checkout Progress Stepper */}
      <div className="bg-white border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-3 sm:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-center gap-1.5 sm:gap-6 text-[11px] sm:text-xs font-semibold">
            <button
              onClick={() => setActiveStep(1)}
              className={`flex items-center gap-1.5 sm:gap-2 cursor-pointer whitespace-nowrap ${
                activeStep === 1 ? 'text-[#111111] font-bold' : 'text-[#5C5954]'
              }`}
            >
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold ${
                activeStep >= 1 ? 'bg-[#111111] text-white' : 'bg-[#F1EFEA] text-[#5C5954]'
              }`}>
                1
              </span>
              <span className="sm:hidden">Address</span>
              <span className="hidden sm:inline">Delivery Address</span>
            </button>

            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D5CFC4] shrink-0" />

            <button
              onClick={() => (activeStep > 2 ? setActiveStep(2) : null)}
              className={`flex items-center gap-1.5 sm:gap-2 whitespace-nowrap ${
                activeStep === 2 ? 'text-[#111111] font-bold' : activeStep > 2 ? 'text-[#5C5954] cursor-pointer' : 'text-[#8E8980]'
              }`}
            >
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold ${
                activeStep >= 2 ? 'bg-[#C81E25] text-white' : 'bg-[#F1EFEA] text-[#8E8980]'
              }`}>
                2
              </span>
              <span className="sm:hidden">Privacy</span>
              <span className="hidden sm:inline">Discreet Preferences</span>
            </button>

            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D5CFC4] shrink-0" />

            <div className={`flex items-center gap-1.5 sm:gap-2 whitespace-nowrap ${
              activeStep === 3 ? 'text-[#C81E25] font-bold' : 'text-[#8E8980]'
            }`}>
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold ${
                activeStep === 3 ? 'bg-[#C81E25] text-white' : 'bg-[#F1EFEA] text-[#8E8980]'
              }`}>
                3
              </span>
              <span className="sm:hidden">Pay</span>
              <span className="hidden sm:inline">Payment &amp; Confirm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Order Summary Bar */}
      <div className="lg:hidden bg-[#F1EFEA]/70 border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((prev) => !prev)}
            className="w-full py-3 flex items-center justify-between gap-2 text-xs cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 font-semibold text-[#111111]">
              <ShoppingBag className="w-4 h-4 text-[#C81E25]" />
              <span>
                {mobileSummaryOpen ? 'Hide' : 'Show'} Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)})
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#5C5954] transition-transform duration-200 ${
                  mobileSummaryOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
            <span className="font-bold text-sm text-[#111111]">
              ₹{payableTotal.toLocaleString('en-IN')}
            </span>
          </button>

          {mobileSummaryOpen && (
            <div className="pb-4 space-y-2.5 border-t border-[#E6E2DA] pt-3">
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedPack.packSize}`}
                  className="flex items-center justify-between gap-2 text-xs bg-white p-2.5 rounded-xl border border-[#E6E2DA]"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#111111] truncate">{item.product.name}</p>
                    <p className="text-[10px] text-[#5C5954]">
                      {item.selectedPack.label} &bull; Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#111111] shrink-0">
                    ₹{(item.selectedPack.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              {prepaidDiscount > 0 && (
                <div className="flex justify-between text-[11px] font-semibold text-[#1F5E43] px-1">
                  <span>Prepaid Instant Savings (5% OFF)</span>
                  <span>-₹{prepaidDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Checkout Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 pt-5 pb-24 sm:py-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Multi-Step Flow */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* STEP 1: DELIVERY ADDRESS */}
            {activeStep === 1 && (
              <div className="glass-card-elevated rounded-3xl p-6 sm:p-8 border border-white/95 shadow-2xl space-y-6 animate-in fade-in duration-200 text-[#0A0A0A]">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
                  <div>
                    <h2 className="text-xl font-black text-[#0A0A0A] flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#EB1B23]" />
                      Delivery Address
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Where should we deliver your unmarked parcel?</p>
                  </div>
                </div>

                {/* If user has saved addresses, display them */}
                {user && user.addresses.length > 0 && !isAddingNewAddress && (
                  <div className="space-y-3">
                    <p className="text-xs font-black text-slate-600">Choose from Saved Addresses:</p>
                    <div className="grid grid-cols-1 gap-3">
                      {user.addresses.map((addr) => {
                        const isSelected = selectedAddressId === addr.id;
                        return (
                          <div
                            key={addr.id}
                            onClick={() => setSelectedAddressId(addr.id)}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                              isSelected
                                ? 'border-[#EB1B23] bg-[#0A0A0A] shadow-md text-white'
                                : 'border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <div className="mt-0.5">
                              <input
                                type="radio"
                                checked={isSelected}
                                onChange={() => setSelectedAddressId(addr.id)}
                                className="w-4 h-4 accent-[#EB1B23]"
                              />
                            </div>
                            <div className="flex-1 text-xs">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`font-black text-sm ${isSelected ? 'text-white' : 'text-[#0A0A0A]'}`}>{addr.fullName}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                                  {addr.addressType}
                                </span>
                              </div>
                              <p className={`leading-relaxed ${isSelected ? 'text-white/90' : 'text-slate-600'}`}>
                                {addr.addressLine1}, {addr.addressLine2 && `${addr.addressLine2}, `}
                                {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                              </p>
                              <p className={`mt-1 font-semibold ${isSelected ? 'text-white/80' : 'text-slate-500'}`}>Phone: +91 {addr.phone}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAddingNewAddress(true)}
                      className="text-xs text-[#EB1B23] font-black hover:underline cursor-pointer block pt-2"
                    >
                      + Deliver to a Different Address
                    </button>

                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={handleProceedToStep2}
                        className="w-full py-4 rounded-full btn-gradient text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:shadow-xl cursor-pointer transition-all"
                      >
                        <span>Deliver to This Address &rarr;</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Add / Edit New Address Form */}
                {isAddingNewAddress && (
                  <form onSubmit={handleProceedToStep2} className="space-y-4">
                    {/* Invisible Honeypot to trap automated form bots */}
                    <div className="opacity-0 absolute top-0 left-0 h-0 w-0 -z-50 pointer-events-none" aria-hidden="true">
                      <label htmlFor="website_honeypot">Leave this blank</label>
                      <input
                        id="website_honeypot"
                        type="text"
                        name="website_honeypot"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div>
                      <span className="text-xs font-bold text-slate-600">Enter delivery details:</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Rahul Sharma"
                          value={addressForm.fullName}
                          onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] text-xs font-bold shadow-2xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">10-Digit Mobile Number *</label>
                        <div className="flex">
                          <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-200/90 bg-slate-50 text-slate-500 text-xs font-bold">
                            +91
                          </span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            required
                            pattern="[0-9]{10}"
                            maxLength={10}
                            placeholder="9876543210"
                            value={addressForm.phone}
                            onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value.replace(/\D/g, '') })}
                            className="w-full px-4 py-2.5 rounded-r-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] text-xs font-bold shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Email + 6-Digit OTP Verification */}
                    <div className="p-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E6E2DA] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-bold text-[#111111]">
                          Email for Order Updates (OTP Verified)
                        </label>
                        {emailVerifiedToken && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#1F5E43]/10 text-[#1F5E43] text-[10px] font-bold">
                            ✓ Verified
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="email"
                          placeholder="you@gmail.com"
                          value={contactEmail}
                          disabled={Boolean(emailVerifiedToken)}
                          onChange={(e) => {
                            setContactEmail(e.target.value);
                            setOtpToken('');
                            setEmailVerifiedToken('');
                          }}
                          className="flex-1 px-3.5 py-2 rounded-xl border border-[#E6E2DA] bg-white text-[#111111] text-xs font-semibold focus:outline-none focus:border-[#111111] disabled:bg-[#F1EFEA]"
                        />
                        {!emailVerifiedToken ? (
                          <button
                            type="button"
                            disabled={otpSending || !contactEmail.trim()}
                            onClick={handleSendEmailOtp}
                            className="px-4 py-2 rounded-xl bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors shrink-0"
                          >
                            {otpSending ? 'Sending...' : otpToken ? 'Resend OTP' : 'Send OTP'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEmailVerifiedToken('');
                              setOtpToken('');
                              setOtpInput('');
                              setOtpStatus(null);
                            }}
                            className="px-3 py-2 rounded-xl bg-white border border-[#E6E2DA] text-[11px] font-semibold text-[#5C5954] hover:text-[#111111] cursor-pointer"
                          >
                            Change
                          </button>
                        )}
                      </div>

                      {otpToken && !emailVerifiedToken && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="Enter 6-digit OTP"
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                            className="flex-1 px-3.5 py-2 rounded-xl border border-[#E6E2DA] bg-white text-[#111111] text-xs font-bold tracking-widest focus:outline-none focus:border-[#111111]"
                          />
                          <button
                            type="button"
                            disabled={otpVerifying || otpInput.length < 6}
                            onClick={handleVerifyEmailOtp}
                            className="px-4 py-2 rounded-xl bg-[#1F5E43] hover:bg-[#111111] text-white text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors shrink-0"
                          >
                            {otpVerifying ? 'Verifying...' : 'Verify OTP'}
                          </button>
                        </div>
                      )}

                      {otpStatus && (
                        <p
                          className={`text-[11px] font-semibold ${
                            otpStatus.error ? 'text-[#C81E25]' : 'text-[#1F5E43]'
                          }`}
                        >
                          {otpStatus.text}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code *</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          maxLength={6}
                          placeholder="400050"
                          value={addressForm.pincode}
                          onChange={(e) => handlePincodeChange(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] text-xs font-bold shadow-2xs"
                        />
                        {pinLookupMsg && (
                          <p className="text-[10px] font-semibold text-[#1F5E43] mt-1">{pinLookupMsg}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                        <input
                          type="text"
                          required
                          placeholder="Mumbai"
                          value={addressForm.city}
                          onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] text-xs font-bold shadow-2xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                        <input
                          type="text"
                          required
                          placeholder="Maharashtra"
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] text-xs font-bold shadow-2xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Flat / House No. / Building Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Flat 402, Sea Breeze Apts"
                        value={addressForm.addressLine1}
                        onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#111111] focus:outline-none focus:border-[#111111] text-xs font-medium shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Road / Area / Colony</label>
                      <input
                        type="text"
                        placeholder="Hill Road, Bandra West"
                        value={addressForm.addressLine2}
                        onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#111111] focus:outline-none focus:border-[#111111] text-xs font-medium shadow-2xs"
                      />
                    </div>

                    <div className="flex gap-4 pt-1">
                      {(['Home', 'Work', 'Other'] as const).map((type) => (
                        <label key={type} className="flex items-center gap-1.5 text-xs font-bold cursor-pointer text-slate-700">
                          <input
                            type="radio"
                            name="addressType"
                            checked={addressForm.addressType === type}
                            onChange={() => setAddressForm({ ...addressForm, addressType: type })}
                            className="accent-[#EB1B23]"
                          />
                          <span>{type}</span>
                        </label>
                      ))}
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      {user && user.addresses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setIsAddingNewAddress(false)}
                          className="text-xs text-slate-500 font-bold hover:underline cursor-pointer"
                        >
                          &larr; Back to saved addresses
                        </button>
                      )}

                      <button
                        type="submit"
                        className="py-4 px-8 rounded-full btn-gradient text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg hover:shadow-xl cursor-pointer ml-auto transition-all"
                      >
                        <span>Continue To Discreet Preferences &rarr;</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* STEP 2: DISCREET SHIPPING & PACKAGING PREFERENCES */}
            {activeStep === 2 && (
              <div className="glass-card-elevated rounded-3xl p-6 sm:p-8 border border-white/95 shadow-2xl space-y-6 animate-in fade-in duration-200 text-[#0A0A0A]">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
                  <div>
                    <h2 className="text-xl font-black text-[#0A0A0A] flex items-center gap-2">
                      <EyeOff className="w-5 h-5 text-[#EB1B23]" />
                      Discreet Packaging &amp; Delivery Instructions
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Customize how your parcel will be delivered in 100% confidentiality.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  
                  {/* Plain Box */}
                  <div className="p-4 rounded-2xl bg-[#1F5E43]/8 border border-[#1F5E43]/25 flex items-start gap-3.5 shadow-2xs">
                    <div className="p-2 rounded-xl bg-[#1F5E43] text-white shrink-0 mt-0.5">
                      <EyeOff className="w-4 h-4" />
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#111111] text-sm">100% Plain Unmarked Outer Box</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#1F5E43] text-white font-bold text-[10px]">
                          GUARANTEED
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed mt-1 font-medium">
                        Delivered inside a heavy-duty, blank brown corrugated box with zero logos or adult references. The airway bill states &ldquo;PT Logistics - Health Supplements&rdquo;.
                      </p>
                    </div>
                  </div>

                  {/* Discreet Call on Arrival */}
                  <label className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 flex items-start gap-3.5 cursor-pointer transition-colors block">
                    <input
                      type="checkbox"
                      checked={discreteCallOnArrival}
                      onChange={(e) => setDiscreteCallOnArrival(e.target.checked)}
                      className="w-4 h-4 accent-[#1F5E43] rounded-md mt-1"
                    />
                    <div className="flex-1 text-xs">
                      <p className="font-black text-[#0A0A0A] text-sm">Discreet Call on Arrival</p>
                      <p className="text-slate-600 mt-0.5 font-medium">
                        Courier agent will phone you upon reaching your building without mentioning brand or parcel content.
                      </p>
                    </div>
                  </label>

                  {/* Safe Handover */}
                  <label className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 flex items-start gap-3.5 cursor-pointer transition-colors block">
                    <input
                      type="checkbox"
                      checked={hideContentsFromPartner}
                      onChange={(e) => setHideContentsFromPartner(e.target.checked)}
                      className="w-4 h-4 accent-[#1F5E43] rounded-md mt-1"
                    />
                    <div className="flex-1 text-xs">
                      <p className="font-black text-[#0A0A0A] text-sm">Do Not Hand Over to Neighbors</p>
                      <p className="text-slate-600 mt-0.5 font-medium">
                        Parcel will strictly be handed directly to you or your designated recipient code.
                      </p>
                    </div>
                  </label>

                  {/* Custom Delivery Instructions with 1-Click Smart Presets */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700">
                        Special Delivery Instructions (Optional)
                      </label>
                      <span className="text-[10px] text-[#1F5E43] font-bold bg-[#1F5E43]/10 px-2 py-0.5 rounded-full border border-[#1F5E43]/20">
                        🔒 Printed on Outer Courier Label
                      </span>
                    </div>

                    {/* 1-Click Smart AI Discreet Presets */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
                      {[
                        {
                          icon: '🏢',
                          title: 'Society Gate Drop',
                          text: 'Leave with building security guard. State contents as Books / Documents.',
                        },
                        {
                          icon: '🤫',
                          title: 'Silent Doorstep Drop',
                          text: 'Leave on shoe rack outside main door. Ring bell only once, no phone calls.',
                        },
                        {
                          icon: '📞',
                          title: 'Private In-Hand Call',
                          text: 'Call 5 mins before arrival. Hand over strictly to recipient in person only.',
                        },
                        {
                          icon: '💼',
                          title: 'Office Front Desk',
                          text: 'Leave sealed plain envelope at office reception. Do not call desk phone.',
                        },
                      ].map((preset) => (
                        <button
                          key={preset.title}
                          type="button"
                          onClick={() => setCustomDeliveryNote(preset.text)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-start gap-2 ${
                            customDeliveryNote === preset.text
                              ? 'bg-[#1F5E43]/10 border-[#1F5E43] text-[#111111] font-bold'
                              : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className="text-sm shrink-0">{preset.icon}</span>
                          <div>
                            <div className="font-bold text-[11px] text-[#0A0A0A]">{preset.title}</div>
                            <div className="text-[10px] text-slate-500 line-clamp-1">{preset.text}</div>
                          </div>
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Or type custom note e.g. Call before reaching, do not hand to neighbors..."
                      value={customDeliveryNote}
                      onChange={(e) => setCustomDeliveryNote(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#111111] focus:outline-none focus:border-[#111111] text-xs font-medium shadow-2xs"
                    />
                  </div>

                </div>

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveStep(1)}
                    className="text-xs text-slate-500 font-bold hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Address
                  </button>

                  <button
                    type="button"
                    onClick={handleProceedToStep3}
                    className="py-4 px-8 rounded-full btn-gradient text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg hover:shadow-xl cursor-pointer transition-all"
                  >
                    <span>Proceed To Payment &rarr;</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: PAYMENT METHOD */}
            {activeStep === 3 && (
              <div className="glass-card-elevated rounded-3xl p-6 sm:p-8 border border-white/95 shadow-2xl space-y-6 animate-in fade-in duration-200 text-[#0A0A0A]">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
                  <div>
                    <h2 className="text-xl font-black text-[#0A0A0A] flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-[#EB1B23]" />
                      Payment Method
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Encrypted 256-bit SSL transaction.</p>
                  </div>

                  <div className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80 text-[11px] font-black flex items-center gap-1 shadow-2xs">
                    <Lock className="w-3 h-3 text-[#1F5E43]" />
                    <span>PT LOGISTICS Bill</span>
                  </div>
                </div>

                {/* Prepaid Advantage Strip */}
                <div className="p-3.5 rounded-2xl bg-[#1F5E43]/8 border border-[#1F5E43]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <p className="font-bold text-[#1F5E43]">
                      Prepaid Exclusive: Save ₹{totalPrepaidAdvantage} + Priority Dispatch
                    </p>
                    <p className="text-[11px] text-[#5C5954]">
                      Extra 5% instant OFF + ₹0 COD fee + Zero-Contact Silent Drop
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#1F5E43] text-white text-[10px] font-bold">
                    Recommended
                  </span>
                </div>

                {/* Method Selectors */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`relative p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      paymentMethod === 'UPI'
                        ? 'border-[#111111] bg-[#111111] text-white font-bold shadow-md'
                        : 'border-slate-200/90 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold'
                    }`}
                  >
                    <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-[#1F5E43] text-white text-[9px] font-bold">
                      Save ₹{totalPrepaidAdvantage}
                    </span>
                    <QrCode className={`w-5 h-5 mx-auto mb-1 ${paymentMethod === 'UPI' ? 'text-white' : 'text-[#111111]'}`} />
                    <span className="text-xs">UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Card')}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      paymentMethod === 'Card'
                        ? 'border-[#111111] bg-[#111111] text-white font-bold shadow-md'
                        : 'border-slate-200/90 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold'
                    }`}
                  >
                    <CreditCard className={`w-5 h-5 mx-auto mb-1 ${paymentMethod === 'Card' ? 'text-white' : 'text-[#111111]'}`} />
                    <span className="text-xs">Cards</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('NetBanking')}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      paymentMethod === 'NetBanking'
                        ? 'border-[#111111] bg-[#111111] text-white font-bold shadow-md'
                        : 'border-slate-200/90 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold'
                    }`}
                  >
                    <Building2 className={`w-5 h-5 mx-auto mb-1 ${paymentMethod === 'NetBanking' ? 'text-white' : 'text-[#111111]'}`} />
                    <span className="text-xs">Net Banking</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'border-[#111111] bg-[#111111] text-white font-bold shadow-md'
                        : 'border-slate-200/90 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold'
                    }`}
                  >
                    <Banknote className={`w-5 h-5 mx-auto mb-1 ${paymentMethod === 'COD' ? 'text-white' : 'text-[#5C5954]'}`} />
                    <span className="text-xs block">Discreet COD</span>
                    <span className={`text-[9px] ${paymentMethod === 'COD' ? 'text-white/75' : 'text-[#8E8980]'}`}>
                      +₹49 Fee
                    </span>
                  </button>
                </div>

                {/* Method Specific Fields */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  {paymentMethod === 'UPI' && (
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#111111]">Pay via Instant UPI</span>
                        <span className="text-[10px] font-bold text-[#1F5E43] bg-[#1F5E43]/10 px-2 py-0.5 rounded-md border border-[#1F5E43]/20">
                          ⚡ 1-Tap Checkout
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {(['GPay', 'PhonePe', 'Paytm', 'BHIM'] as const).map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => {
                              setUpiApp(app);
                              const suffix =
                                app === 'GPay'
                                  ? '@okicici'
                                  : app === 'PhonePe'
                                  ? '@ybl'
                                  : app === 'Paytm'
                                  ? '@paytm'
                                  : '@upi';
                              setUpiId((prev) => {
                                const handle = (prev || 'user').split('@')[0] || 'user';
                                return `${handle}${suffix}`;
                              });
                            }}
                            className={`py-2 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors ${
                              upiApp === app
                                ? 'bg-[#111111] text-white border-[#111111]'
                                : 'bg-white text-[#111111] border-[#E6E2DA] hover:border-[#111111]'
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g. yourname@oksbi"
                          className="flex-1 px-4 py-2.5 rounded-full border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] font-bold shadow-2xs"
                        />
                        <button
                          type="button"
                          className="px-5 py-2.5 rounded-full bg-[#0A0A0A] hover:bg-[#EB1B23] text-white font-black shadow-xs transition-colors"
                        >
                          Verify
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Supports Google Pay, PhonePe, Paytm, CRED &amp; BHIM.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'Card' && (
                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Card Number</label>
                        <input
                          type="text"
                          value={cardData.number}
                          onChange={(e) => setCardData({ ...cardData, number: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] font-mono font-bold shadow-2xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Valid Thru</label>
                          <input
                            type="text"
                            value={cardData.expiry}
                            onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] font-bold shadow-2xs"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">CVV</label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardData.cvv}
                            onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] font-bold shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'NetBanking' && (
                    <div className="space-y-3 text-xs">
                      <label className="block text-slate-700 font-bold mb-1">Select Bank</label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[#0A0A0A] focus:outline-none focus:border-[#EB1B23] font-bold shadow-2xs"
                      >
                        <option value="HDFC Bank">HDFC Bank</option>
                        <option value="ICICI Bank">ICICI Bank</option>
                        <option value="State Bank of India">State Bank of India</option>
                        <option value="Axis Bank">Axis Bank</option>
                        <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  )}

                  {paymentMethod === 'COD' && (
                    <div className="space-y-3 text-xs">
                      <div>
                        <p className="font-bold text-[#111111]">Pay via Cash upon Delivery (+₹49 Handling Fee)</p>
                        <p className="text-[#5C5954] leading-relaxed mt-0.5">
                          Requires phone confirmation before dispatch. Courier agent collects cash/UPI at doorstep.
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#1F5E43]/10 border border-[#1F5E43]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="space-y-0.5">
                          <p className="font-bold text-[#1F5E43]">
                            Save ₹{totalPrepaidAdvantage} with Instant UPI!
                          </p>
                          <p className="text-[11px] text-[#5C5954]">
                            Get Extra 5% OFF (₹{potentialPrepaidDiscount}) + ₹49 COD fee waived + Zero-Contact Silent Drop.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('UPI')}
                          className="shrink-0 px-4 py-2 rounded-full bg-[#1F5E43] hover:bg-[#111111] text-white text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          Switch to UPI &amp; Save ₹{totalPrepaidAdvantage}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Final Statement & Security Highlight */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5 shadow-2xs">
                  <Lock className="w-4 h-4 text-[#EB1B23] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-[#0A0A0A]">Confidential Billing Statement: </span>
                    <span>Your credit card or bank SMS will show &ldquo;<strong>PT Logistics</strong>&rdquo;. No product name or adult references will ever appear.</span>
                  </div>
                </div>

                <TurnstileCaptcha
                  onVerify={(token) => setTurnstileToken(token)}
                  onExpire={() => setTurnstileToken('')}
                  className="pt-1"
                />

                {orderError && (
                  <div className="p-3.5 rounded-xl bg-[#C81E25]/10 border border-[#C81E25]/25 text-xs font-semibold text-[#C81E25] flex flex-wrap items-center justify-between gap-2">
                    <span>{orderError}</span>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handlePlaceOrder}
                      className="px-3.5 py-1.5 rounded-full bg-[#C81E25] hover:bg-[#A6161C] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {isSubmitting ? 'Retrying...' : 'Try Again'}
                    </button>
                  </div>
                )}

                {paymentFailed && (
                  <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white border border-[#E6E2DA] shadow-2xl p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 duration-200">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className="w-14 h-14 rounded-2xl bg-[#C81E25]/10 text-[#C81E25] flex items-center justify-center">
                          <AlertTriangle className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold text-[#111111]">{paymentFailed.title}</h3>
                        <p className="text-xs sm:text-sm text-[#5C5954] leading-relaxed">
                          {paymentFailed.message}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] p-3.5 text-[11px] text-[#5C5954] leading-relaxed">
                        Your bag and delivery address are saved. No order was placed — if any amount was debited, it will be auto-refunded within 3–5 business days.
                      </div>

                      <div className="space-y-2.5">
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={handlePlaceOrder}
                          className="w-full py-3 rounded-full bg-[#C81E25] hover:bg-[#A6161C] text-white text-xs font-bold tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="w-4 h-4" />
                          {isSubmitting ? 'Retrying...' : 'Retry Payment'}
                        </button>

                        {paymentMethod !== 'COD' && (
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => {
                              setPaymentMethod('COD');
                              setPaymentFailed(null);
                              setOrderError(null);
                            }}
                            className="w-full py-3 rounded-full bg-[#111111] hover:bg-[#2A2825] text-white text-xs font-bold tracking-wide transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Switch to Cash on Delivery (COD)
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => setPaymentFailed(null)}
                          className="w-full py-2.5 rounded-full border border-[#E6E2DA] hover:bg-[#F8F7F4] text-[#111111] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Choose Another Payment Method
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveStep(2)}
                    className="text-xs text-slate-500 font-bold hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Preferences
                  </button>

                  <ProcessButton
                    type="button"
                    loading={isSubmitting}
                    loadingLabel="Securing Order..."
                    onClick={handlePlaceOrder}
                    className="py-4 px-8 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl cursor-pointer disabled:opacity-75"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{`Pay & Place Order (₹${payableTotal.toLocaleString('en-IN')})`}</span>
                  </ProcessButton>
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Order Summary Sidebar in Frosted Glass */}
          <div className="lg:col-span-5 glass-card-elevated rounded-3xl p-6 sm:p-8 border border-white/95 shadow-xl space-y-6 sticky top-24 text-[#0A0A0A]">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
              <h3 className="font-black text-[#0A0A0A] text-base">Order Summary</h3>
              <span className="text-xs font-bold text-slate-500">
                {cart.reduce((s, i) => s + i.quantity, 0)} Items
              </span>
            </div>

            {/* Cart Items List */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedPack.packSize}`}
                  className="flex items-center gap-3 p-2.5 rounded-2xl border border-slate-200/80 bg-white/80 shadow-2xs"
                >
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-50 shrink-0 border border-slate-200">
                    <Image src={item.product.image} alt={item.product.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0 text-xs">
                    <h4 className="font-bold text-[#111111] truncate">{item.product.name}</h4>
                    <p className="text-[11px] text-[#5C5954] font-medium mt-0.5">{item.selectedPack.label}</p>
                    <p className="text-[10px] text-[#8E8980] font-medium">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right text-xs font-black text-[#0A0A0A]">
                    ₹{(item.selectedPack.price * item.quantity).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Code Section */}
            <form onSubmit={handleApplyCoupon} className="space-y-1.5 pt-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Coupon (Try PLAY10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-full bg-slate-50 border border-slate-200/90 text-[#0A0A0A] uppercase placeholder-slate-400 focus:outline-none focus:border-[#EB1B23] font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#0A0A0A] hover:bg-[#EB1B23] text-xs font-black text-white cursor-pointer transition-colors shadow-2xs"
                >
                  Apply
                </button>
              </div>

              {couponMsg && !promoCode && (
                <p className={`text-[11px] font-semibold ${couponMsg.error ? 'text-[#C81E25]' : 'text-[#1F5E43]'}`}>
                  {couponMsg.text}
                </p>
              )}

              {promoCode && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#1F5E43]/10 border border-[#1F5E43]/20 text-[11px] text-[#1F5E43] font-semibold">
                  <span>✓ Code {promoCode} Applied</span>
                  <button
                    type="button"
                    onClick={() => {
                      removePromo();
                      setCouponMsg(null);
                    }}
                    className="text-[#1F5E43] hover:text-[#C81E25] cursor-pointer text-[10px] font-bold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            {/* Price Breakdown */}
            <div className="space-y-2 text-xs pt-3 border-t border-slate-200/80">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Subtotal</span>
                <span className="font-bold text-[#0A0A0A]">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-[#1F5E43] font-bold">
                  <span>Promo Discount ({promoCode})</span>
                  <span>-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-[#5C5954] font-medium">
                <span>Discreet Express Shipping</span>
                <span>
                  {shippingFee === 0 ? (
                    <strong className="text-[#1F5E43] font-bold">FREE</strong>
                  ) : (
                    `₹${shippingFee}`
                  )}
                </span>
              </div>

              {prepaidDiscount > 0 && (
                <div className="flex justify-between text-[#1F5E43] font-bold">
                  <span>Prepaid Instant Savings (5% OFF)</span>
                  <span>-₹{prepaidDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}

              {codFee > 0 && (
                <div className="flex justify-between text-[#5C5954] font-medium">
                  <span>COD Cash Handling Fee</span>
                  <span className="font-bold text-[#111111]">+₹{codFee}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-black text-[#0A0A0A] pt-3 border-t border-slate-200/80">
                <span>Total Payable</span>
                <span>₹{payableTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Trust Assurance Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-[11px] text-slate-600">
              <div className="flex items-center gap-2 font-bold text-[#111111]">
                <ShieldCheck className="w-4 h-4 text-[#C81E25]" />
                <span>The Raftaar Discretion Guarantee</span>
              </div>
              <ul className="space-y-1 text-slate-600 list-disc list-inside text-[10px] font-medium">
                <li>Zero logos, photos or product descriptions on package.</li>
                <li>Neutral sender: &ldquo;PT Logistics&rdquo;.</li>
                <li>Tamper-proof security strip.</li>
              </ul>
            </div>
          </div>

        </div>
      </main>

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E2DA] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="shrink-0">
          <p className="text-[10px] text-[#5C5954] font-medium">
            {isPrepaid ? 'Prepaid Total' : 'COD Total'}
          </p>
          <p className="text-base font-bold text-[#111111] leading-tight">
            ₹{payableTotal.toLocaleString('en-IN')}
          </p>
        </div>

        {activeStep === 1 && (
          <button
            type="button"
            onClick={() => {
              if (isAddingNewAddress && (!addressForm.fullName || !addressForm.phone || !addressForm.addressLine1 || !addressForm.pincode)) {
                alert('Please fill out all required address fields.');
                return;
              }
              setActiveStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex-1 max-w-[220px] py-3 px-4 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>Continue to Privacy</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {activeStep === 2 && (
          <button
            type="button"
            onClick={handleProceedToStep3}
            className="flex-1 max-w-[220px] py-3 px-4 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>Continue to Pay</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {activeStep === 3 && (
          <ProcessButton
            type="button"
            loading={isSubmitting}
            loadingLabel="Placing..."
            onClick={handlePlaceOrder}
            className="flex-1 max-w-[230px] py-3 px-4 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold cursor-pointer disabled:opacity-75"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{`Pay ₹${payableTotal.toLocaleString('en-IN')}`}</span>
          </ProcessButton>
        )}
      </div>

      <AeroFooter />
    </div>
  );
}
