'use client';

import React, { Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/frontend/context/AuthContext';
import { Order } from '@/shared/types';
import { useToast } from '@/frontend/context/ToastContext';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import { OrderSuccessSkeleton } from '@/frontend/components/Skeleton';
import { fetchWithTimeout } from '@/frontend/lib/fetchWithTimeout';
import {
  CheckCircle2,
  Package,
  Truck,
  ShieldCheck,
  EyeOff,
  Lock,
  Download,
  Share2,
  ArrowRight,
  MapPin,
  Calendar,
  CreditCard,
  MessageCircle,
  AlertTriangle
} from 'lucide-react';

function OrderSuccessContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { getOrderById } = useAuth();

  const orderId = typeof params.orderId === 'string' ? params.orderId : Array.isArray(params.orderId) ? params.orderId[0] : '';
  const token = searchParams ? searchParams.get('token') : null;
  const localOrder: Order | undefined = getOrderById(orderId);
  const [dbOrder, setDbOrder] = React.useState<any>(null);
  const [accessDenied, setAccessDenied] = React.useState(false);

  React.useEffect(() => {
    if (!localOrder && orderId) {
      const tokenParam = token ? `&token=${encodeURIComponent(token)}` : '';
      fetchWithTimeout(`/api/orders?orderId=${encodeURIComponent(orderId)}${tokenParam}`, undefined, 8000)
        .then((r) => {
          if (r.status === 403) {
            setAccessDenied(true);
            return null;
          }
          return r.json();
        })
        .then((d) => {
          if (d && d.success && d.order) {
            setDbOrder({
              id: d.order.orderId,
              createdAt: d.order.createdAt,
              items: d.order.items.map((i: any) => ({
                productId: i.productId,
                productName: i.productName,
                productImage: i.image,
                packLabel: i.packLabel,
                packSize: i.packSize,
                price: i.price,
                quantity: i.quantity,
              })),
              shippingAddress: {
                fullName: d.order.customer.name,
                phone: d.order.customer.phone,
                city: d.order.customer.city,
                state: d.order.customer.state,
                pincode: d.order.customer.pincode,
                addressLine1: d.order.customer.address,
              },
              paymentMethod: d.order.paymentMethod,
              paymentStatus: d.order.paymentStatus === 'paid' ? 'Paid' : 'COD',
              billingDescriptor: 'PT Logistics',
              subtotal: d.order.pricing.subtotal,
              discount: d.order.pricing.discount,
              couponCode: d.order.pricing.promoCode,
              shippingFee: d.order.pricing.shippingFee,
              totalAmount: d.order.pricing.totalAmount,
              status: d.order.fulfillmentStatus === 'delivered' ? 'Delivered' : 'Confirmed',
              trackingNumber: d.order.tracking?.trackingNumber || `EXP-IN-${orderId.replace('PT-', '').replace('ORD-', '')}`,
              estimatedDelivery: 'Estimated delivery in 2-3 business days',
            });
          }
        })
        .catch(() => {});
    }
  }, [orderId, localOrder, token]);

  const order: Order | undefined = localOrder || dbOrder;
  const { showToast } = useToast();
  const autoDownloadedRef = React.useRef(false);

  const downloadInvoice = React.useCallback((targetOrder: Order) => {
    const safe = (v: unknown) =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const rowsHtml = targetOrder.items
      .map(
        (item) => `
          <tr>
            <td style="padding:10px 8px;border-bottom:1px solid #e6e2da;">
              <strong>${safe(item.productName)}</strong><br/>
              <span style="color:#5c5954;font-size:12px;">${safe(item.packLabel)}</span>
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e6e2da;text-align:center;">${item.quantity}</td>
            <td style="padding:10px 8px;border-bottom:1px solid #e6e2da;text-align:right;">₹${(item.price * item.quantity).toLocaleString('en-IN')}</td>
          </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${safe(targetOrder.id)}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f8f7f4;color:#111;padding:24px;margin:0;">
  <div style="max-width:680px;margin:0 auto;background:#fff;border:1px solid #e6e2da;border-radius:16px;padding:28px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #e6e2da;padding-bottom:16px;margin-bottom:20px;">
      <div>
        <h1 style="margin:0;font-size:20px;">PT Logistics — Discreet Invoice</h1>
        <p style="margin:4px 0 0;font-size:12px;color:#5c5954;">Confidential Lifestyle Goods Receipt</p>
      </div>
      <div style="text-align:right;font-size:12px;">
        <div><strong>Order ID:</strong> ${safe(targetOrder.id)}</div>
        <div><strong>Date:</strong> ${new Date(targetOrder.createdAt || Date.now()).toLocaleDateString('en-IN')}</div>
        <div><strong>Status:</strong> ${safe(targetOrder.status)}</div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:20px;font-size:12px;">
      <div>
        <div style="color:#5c5954;font-weight:700;text-transform:uppercase;margin-bottom:4px;">Billed &amp; Shipped To</div>
        <div><strong>${safe(targetOrder.shippingAddress.fullName)}</strong></div>
        <div>${safe(targetOrder.shippingAddress.addressLine1)}</div>
        <div>${safe(targetOrder.shippingAddress.city)}, ${safe(targetOrder.shippingAddress.state)} - ${safe(targetOrder.shippingAddress.pincode)}</div>
        <div>Phone: ${safe(targetOrder.shippingAddress.phone)}</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#5c5954;font-weight:700;text-transform:uppercase;margin-bottom:4px;">Payment</div>
        <div>Method: <strong>${safe(targetOrder.paymentMethod)}</strong></div>
        <div>Status: <strong>${safe(targetOrder.paymentStatus)}</strong></div>
        <div>Billing Name: ${safe(targetOrder.billingDescriptor || 'PT Logistics')}</div>
      </div>
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
      <thead>
        <tr style="background:#f8f7f4;text-align:left;">
          <th style="padding:10px 8px;border-bottom:1px solid #e6e2da;">Item</th>
          <th style="padding:10px 8px;border-bottom:1px solid #e6e2da;text-align:center;">Qty</th>
          <th style="padding:10px 8px;border-bottom:1px solid #e6e2da;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div style="max-width:260px;margin-left:auto;font-size:13px;">
      <div style="display:flex;justify-content:space-between;padding:4px 0;">
        <span style="color:#5c5954;">Subtotal</span>
        <span>₹${(targetOrder.subtotal || 0).toLocaleString('en-IN')}</span>
      </div>
      ${targetOrder.discount > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#1f5e43;"><span>Discount</span><span>-₹${targetOrder.discount.toLocaleString('en-IN')}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between;padding:4px 0;">
        <span style="color:#5c5954;">Discreet Shipping</span>
        <span>${targetOrder.shippingFee === 0 ? 'FREE' : `₹${targetOrder.shippingFee}`}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 0 0;margin-top:6px;border-top:1px solid #e6e2da;font-size:15px;font-weight:800;">
        <span>Total</span>
        <span>₹${(targetOrder.totalAmount || 0).toLocaleString('en-IN')}</span>
      </div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Raftaar-Invoice-${targetOrder.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  React.useEffect(() => {
    if (!order || accessDenied || autoDownloadedRef.current) return;
    const storageKey = `raftaar_invoice_dl_${order.id}`;
    if (typeof window !== 'undefined' && sessionStorage.getItem(storageKey)) {
      autoDownloadedRef.current = true;
      return;
    }
    autoDownloadedRef.current = true;
    const timer = setTimeout(() => {
      downloadInvoice(order);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(storageKey, '1');
      }
      showToast(`Invoice for ${order.id} downloaded`, 'success');
    }, 600);
    return () => clearTimeout(timer);
  }, [order, accessDenied, downloadInvoice, showToast]);

  const handleDownloadInvoice = () => {
    if (order) downloadInvoice(order);
  };

  if (accessDenied) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
        <AeroNavbar />
        <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center space-y-6">
          <div className="rounded-2xl p-8 sm:p-10 bg-white border border-[#E6E2DA] shadow-sm space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#F1EFEA] text-[#C81E25] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#111111]">Protected Order Access</h2>
            <p className="text-xs text-[#5C5954] leading-relaxed">
              This order contains confidential delivery details and is protected with token validation. Please use the exact confirmation link sent to your device.
            </p>
            <Link
              href="/"
              className="inline-block px-7 py-3.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold tracking-wide transition-colors"
            >
              Return Home &rarr;
            </Link>
          </div>
        </div>
        <AeroFooter />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-[#111111] flex flex-col selection:bg-[#C81E25]/15 selection:text-[#111111]">
        <AeroNavbar />
        <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center space-y-6">
          <div className="rounded-2xl p-8 sm:p-10 bg-white border border-[#E6E2DA] shadow-sm space-y-5">
            <h2 className="text-xl font-bold text-[#111111]">Order Not Found</h2>
            <p className="text-xs text-[#5C5954]">We could not find the details for this order.</p>
            <Link
              href="/"
              className="inline-block px-7 py-3.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-semibold tracking-wide transition-colors"
            >
              Return Home &rarr;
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

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 w-full space-y-8">
        
        {/* Celebratory Banner */}
        <div className="glass-card-elevated rounded-3xl p-6 sm:p-10 border border-white/90 shadow-2xl text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto shadow-md animate-in zoom-in duration-300">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100/80 border border-emerald-300 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-2">
              <EyeOff className="w-3.5 h-3.5" />
              100% Confidential Order Confirmed
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0A0A0A]">
              Thank You! Your Order is Secured.
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Order ID: <strong className="text-[#0A0A0A] font-mono">#{order.id}</strong> • Tracking Number: <span className="font-mono text-[#EB1B23] font-bold">{order.trackingNumber}</span>
            </p>
          </div>

          {/* Discreet Box Reminder */}
          <div className="max-w-xl mx-auto p-4 rounded-2xl bg-white/70 border border-slate-200/80 text-xs text-slate-700 flex items-center gap-3 text-left shadow-sm">
            <Lock className="w-5 h-5 text-[#EB1B23] shrink-0" />
            <p className="leading-relaxed">
              Your parcel will arrive inside an unmarked brown carton with sender name &ldquo;<strong className="text-[#0A0A0A]">PT Logistics</strong>&rdquo;. No product details appear anywhere on the exterior.
            </p>
          </div>
        </div>

        {/* Live Order Timeline Tracker */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/80 shadow-xl space-y-6">
          <h2 className="text-base font-black text-[#0A0A0A]">Shipment Status &amp; Tracking</h2>
          
          <div className="relative">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2">
              
              {/* Step 1: Confirmed */}
              <div className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 text-left">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-black text-[#0A0A0A]">Order Confirmed</p>
                  <p className="text-[11px] text-slate-500 font-medium">Payment &amp; address verified</p>
                </div>
              </div>

              {/* Step 2: Discretely Packed */}
              <div className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 text-left">
                <div className="w-8 h-8 rounded-full bg-[#EB1B23] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-md animate-pulse">
                  2
                </div>
                <div>
                  <p className="text-xs font-black text-[#EB1B23]">Discreetly Packed</p>
                  <p className="text-[11px] text-slate-500 font-medium">Unmarked brown box</p>
                </div>
              </div>

              {/* Step 3: Shipped */}
              <div className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 text-left opacity-70">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 border border-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                  3
                </div>
                <div>
                  <p className="text-xs font-black text-slate-700">Dispatched</p>
                  <p className="text-[11px] text-slate-500 font-medium">Express Courier (BlueDart)</p>
                </div>
              </div>

              {/* Step 4: Delivered */}
              <div className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 text-left opacity-70">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 border border-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                  4
                </div>
                <div>
                  <p className="text-xs font-black text-slate-700">Delivered</p>
                  <p className="text-[11px] text-slate-500 font-medium">{order.estimatedDelivery}</p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Itemized Order Summary */}
        <div className="glass-card-elevated rounded-3xl p-6 sm:p-8 border border-white/90 shadow-2xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
            <h2 className="text-base font-black text-[#0A0A0A]">Itemized Order Summary</h2>
            <span className="text-xs font-bold text-slate-500">
              {order.items.length} {order.items.length === 1 ? 'Product' : 'Products'}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-2xl bg-white overflow-hidden shrink-0 border border-slate-200/80 shadow-sm">
                  <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0 text-xs">
                  <h3 className="font-black text-[#0A0A0A] text-sm">{item.productName}</h3>
                  <p className="text-[#EB1B23] font-bold mt-0.5">{item.packLabel}</p>
                  <p className="text-slate-500 mt-0.5">Quantity: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-[#0A0A0A]">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Price Breakdown */}
          <div className="pt-4 border-t border-slate-200/80 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-bold text-[#0A0A0A]">₹{order.subtotal.toLocaleString('en-IN')}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-black">
                <span>Promo Discount ({order.couponCode || 'PLAY10'})</span>
                <span>-₹{order.discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Discreet Express Shipping</span>
              <span>
                {order.shippingFee === 0 ? (
                  <strong className="text-emerald-600 font-black">FREE</strong>
                ) : (
                  `₹${order.shippingFee}`
                )}
              </span>
            </div>
            <div className="flex justify-between text-base font-black text-[#0A0A0A] pt-2 border-t border-slate-200/80">
              <span>Total Paid</span>
              <span className="text-[#EB1B23]">₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Address and Payment Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* Shipping Address */}
          <div className="glass-card rounded-3xl p-6 border border-white/80 shadow-xl text-xs space-y-3">
            <h3 className="font-black text-[#0A0A0A] text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#EB1B23]" />
              Delivery Destination
            </h3>
            <div>
              <p className="font-black text-[#0A0A0A]">{order.shippingAddress.fullName}</p>
              <p className="text-slate-600 leading-relaxed mt-1">
                {order.shippingAddress.addressLine1}, {order.shippingAddress.addressLine2 && `${order.shippingAddress.addressLine2}, `}
                {order.shippingAddress.city}, {order.shippingAddress.state} - <strong className="text-[#0A0A0A]">{order.shippingAddress.pincode}</strong>
              </p>
              <p className="text-slate-500 mt-1">Phone: +91 {order.shippingAddress.phone}</p>
            </div>
            <div className="pt-2 border-t border-slate-200/60 text-[11px] text-emerald-600 font-bold flex items-center gap-1.5">
              <EyeOff className="w-3.5 h-3.5" />
              <span>Packaging: 100% Plain Unmarked Outer Box</span>
            </div>
          </div>

          {/* Payment & Billing Details */}
          <div className="glass-card rounded-3xl p-6 border border-white/80 shadow-xl text-xs space-y-3">
            <h3 className="font-black text-[#0A0A0A] text-sm flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#EB1B23]" />
              Payment &amp; Billing
            </h3>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Mode:</span>
                <span className="font-black text-[#0A0A0A]">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Status:</span>
                <span className="font-black text-emerald-600">{order.paymentStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Statement Reads:</span>
                <span className="font-black text-slate-700">{order.billingDescriptor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Order Placed:</span>
                <span className="font-medium text-slate-700">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
          <button
            type="button"
            onClick={handleDownloadInvoice}
            className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/80 hover:bg-white border border-slate-300/80 text-[#0A0A0A] text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg transition-all"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Download Invoice</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full btn-gradient text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            <span>Continue Shopping &rarr;</span>
          </Link>
        </div>

      </main>

      <AeroFooter />
    </div>
  );
}

export default function OrderSuccessClient() {
  return (
    <Suspense fallback={<OrderSuccessSkeleton />}>
      <OrderSuccessContent />
    </Suspense>
  );
}

