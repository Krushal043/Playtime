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

  const loadLogoPngDataUrl = React.useCallback((): Promise<string | null> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') {
        resolve(null);
        return;
      }
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 614;
          canvas.height = 200;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = '/logo.svg';
    });
  }, []);

  const downloadInvoice = React.useCallback(async (targetOrder: Order) => {
    const siteUrl = 'https://raftaargroup.in';
    const [{ jsPDF }, QRCode, logoDataUrl] = await Promise.all([
      import('jspdf'),
      import('qrcode'),
      loadLogoPngDataUrl(),
    ]);
    const qrDataUrl = await QRCode.toDataURL(siteUrl, {
      width: 240,
      margin: 1,
      color: {
        dark: '#111111',
        light: '#FFFFFF',
      },
    });

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    const contentWidth = pageWidth - margin * 2;
    const formatRs = (amount: number) => `Rs. ${(amount || 0).toLocaleString('en-IN')}`;
    const orderDate = new Date(targetOrder.createdAt || Date.now()).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    // Top brand accent strip
    doc.setFillColor(200, 30, 37);
    doc.rect(0, 0, pageWidth, 6, 'F');

    let y = 34;

    // Left: Raftaar Logo + Seller Info
    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'PNG', margin, y, 118, 38);
    } else {
      doc.setFillColor(17, 17, 17);
      doc.roundedRect(margin, y, 118, 34, 8, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(255, 255, 255);
      doc.text('RAFTAAR', margin + 59, y + 22, { align: 'center' });
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(17, 17, 17);
    doc.text('PT Logistics (Discreet Fulfillment Partner)', margin, y + 54);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(92, 89, 84);
    doc.text('Confidential Lifestyle & Wellness Goods  |  support@raftaar.club', margin, y + 67);

    // Right: Invoice Title & Metadata
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(17, 17, 17);
    doc.text('INVOICE', pageWidth - margin, y + 18, { align: 'right' });

    const isPaid = targetOrder.paymentStatus === 'Paid';
    doc.setFillColor(isPaid ? 232 : 254, isPaid ? 245 : 243, isPaid ? 238 : 199);
    doc.roundedRect(pageWidth - margin - 68, y + 25, 68, 16, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(isPaid ? 31 : 180, isPaid ? 122 : 83, isPaid ? 76 : 9);
    doc.text(isPaid ? 'PAID' : 'COD', pageWidth - margin - 34, y + 36, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(92, 89, 84);
    doc.text(`Invoice No: INV-${targetOrder.id}`, pageWidth - margin, y + 54, { align: 'right' });
    doc.text(`Order ID: ${targetOrder.id}   |   Date: ${orderDate}`, pageWidth - margin, y + 67, { align: 'right' });

    y += 84;
    doc.setDrawColor(230, 226, 218);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 18;

    // Two-column info card
    const addrText = targetOrder.shippingAddress.addressLine1 || '';
    const addrLines = doc.splitTextToSize(addrText, 220);
    const cardHeight = Math.max(96, 62 + addrLines.length * 12);

    doc.setFillColor(248, 247, 244);
    doc.setDrawColor(230, 226, 218);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 8, 8, 'FD');

    const colLeft = margin + 16;
    const colRight = margin + contentWidth / 2 + 12;
    let cardY = y + 18;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(200, 30, 37);
    doc.text('BILLED & SHIPPED TO', colLeft, cardY);
    doc.text('ORDER & DISPATCH DETAILS', colRight, cardY);

    cardY += 15;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(17, 17, 17);
    doc.text(targetOrder.shippingAddress.fullName || 'Valued Customer', colLeft, cardY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(17, 17, 17);
    doc.text(`Payment Method: ${targetOrder.paymentMethod}`, colRight, cardY);

    cardY += 14;
    doc.setFontSize(9);
    doc.setTextColor(70, 67, 63);
    doc.text(addrLines, colLeft, cardY);
    doc.text(`Billing Descriptor: ${targetOrder.billingDescriptor || 'PT Logistics'}`, colRight, cardY);

    const cityLineY = cardY + addrLines.length * 12;
    doc.text(
      `${targetOrder.shippingAddress.city || ''}, ${targetOrder.shippingAddress.state || ''} - ${targetOrder.shippingAddress.pincode || ''}`,
      colLeft,
      cityLineY
    );
    doc.text(`Tracking ID: ${targetOrder.trackingNumber || 'Assigned at dispatch'}`, colRight, cardY + 14);
    doc.text(`Phone: ${targetOrder.shippingAddress.phone || ''}`, colLeft, cityLineY + 13);
    doc.text('Packaging: 100% Unmarked Plain Box', colRight, cardY + 28);

    y += cardHeight + 22;

    // Table Header
    doc.setFillColor(17, 17, 17);
    doc.roundedRect(margin, y, contentWidth, 26, 5, 5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('#', margin + 12, y + 16);
    doc.text('ITEM DESCRIPTION', margin + 34, y + 16);
    doc.text('UNIT PRICE', pageWidth - margin - 145, y + 16, { align: 'right' });
    doc.text('QTY', pageWidth - margin - 92, y + 16, { align: 'center' });
    doc.text('TOTAL', pageWidth - margin - 12, y + 16, { align: 'right' });

    y += 26;

    // Table Rows
    targetOrder.items.forEach((item, index) => {
      if (y > pageHeight - 190) {
        doc.addPage();
        y = 44;
      }
      const nameLines = doc.splitTextToSize(item.productName || '', contentWidth - 250);
      const rowHeight = Math.max(36, nameLines.length * 12 + 22);

      if (index % 2 === 1) {
        doc.setFillColor(250, 249, 246);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      }

      const rowTextY = y + 16;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(92, 89, 84);
      doc.text(String(index + 1), margin + 12, rowTextY);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(17, 17, 17);
      doc.text(nameLines, margin + 34, rowTextY);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(92, 89, 84);
      doc.text(item.packLabel || '', margin + 34, rowTextY + nameLines.length * 12);

      doc.setFontSize(9);
      doc.setTextColor(17, 17, 17);
      doc.text(formatRs(item.price), pageWidth - margin - 145, rowTextY, { align: 'right' });
      doc.text(String(item.quantity), pageWidth - margin - 92, rowTextY, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.text(formatRs(item.price * item.quantity), pageWidth - margin - 12, rowTextY, { align: 'right' });

      y += rowHeight;
      doc.setDrawColor(230, 226, 218);
      doc.line(margin, y, pageWidth - margin, y);
    });

    y += 22;

    // Bottom section: Discreet Guarantee + Website QR (Left) & Totals Box (Right)
    const totalsWidth = 220;
    const totalsX = pageWidth - margin - totalsWidth;
    const noteWidth = contentWidth - totalsWidth - 20;

    doc.setFillColor(244, 249, 246);
    doc.setDrawColor(209, 231, 221);
    doc.roundedRect(margin, y, noteWidth, 64, 8, 8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(31, 122, 76);
    doc.text('100% DISCREET DISPATCH GUARANTEE', margin + 12, y + 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(60, 75, 68);
    const guaranteeLines = doc.splitTextToSize(
      'Your parcel ships in a plain unmarked brown box with zero product names or Raftaar branding on the outside. Bank statement shows PT Logistics.',
      noteWidth - 24
    );
    doc.text(guaranteeLines, margin + 12, y + 30);

    // Website QR Code Box below Discreet Guarantee
    const qrBoxY = y + 74;
    doc.setFillColor(248, 247, 244);
    doc.setDrawColor(230, 226, 218);
    doc.roundedRect(margin, qrBoxY, noteWidth, 68, 8, 8, 'FD');
    if (qrDataUrl) {
      doc.addImage(qrDataUrl, 'PNG', margin + 10, qrBoxY + 8, 52, 52);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 17, 17);
    doc.text('SCAN TO VISIT RAFTAAR', margin + 72, qrBoxY + 23);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(92, 89, 84);
    doc.text(siteUrl.replace(/^https?:\/\//, ''), margin + 72, qrBoxY + 36);
    const qrHintLines = doc.splitTextToSize(
      'Track your parcel, reorder discreetly & explore formulations.',
      noteWidth - 84
    );
    doc.text(qrHintLines, margin + 72, qrBoxY + 48);

    let sumY = y + 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(92, 89, 84);
    doc.text('Subtotal', totalsX, sumY);
    doc.setTextColor(17, 17, 17);
    doc.text(formatRs(targetOrder.subtotal || 0), pageWidth - margin - 8, sumY, { align: 'right' });

    if ((targetOrder.discount || 0) > 0) {
      sumY += 18;
      doc.setTextColor(31, 122, 76);
      doc.text(
        targetOrder.couponCode ? `Discount (${targetOrder.couponCode})` : 'Discount & Savings',
        totalsX,
        sumY
      );
      doc.text(`-${formatRs(targetOrder.discount)}`, pageWidth - margin - 8, sumY, { align: 'right' });
    }

    sumY += 18;
    doc.setTextColor(92, 89, 84);
    doc.text('Discreet Shipping', totalsX, sumY);
    doc.setTextColor(17, 17, 17);
    doc.text(
      targetOrder.shippingFee === 0 ? 'FREE' : formatRs(targetOrder.shippingFee),
      pageWidth - margin - 8,
      sumY,
      { align: 'right' }
    );

    sumY += 14;
    doc.setFillColor(17, 17, 17);
    doc.roundedRect(totalsX - 8, sumY, totalsWidth + 8, 30, 6, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text('TOTAL PAID', totalsX + 2, sumY + 19);
    doc.text(formatRs(targetOrder.totalAmount || 0), pageWidth - margin - 8, sumY + 19, {
      align: 'right',
    });

    // Footer
    const footerY = pageHeight - 46;
    doc.setDrawColor(230, 226, 218);
    doc.line(margin, footerY - 14, pageWidth - margin, footerY - 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(130, 126, 120);
    doc.text(
      'This is a computer-generated invoice and does not require a physical signature.',
      margin,
      footerY
    );
    doc.text('Thank you for trusting Raftaar.', pageWidth - margin, footerY, { align: 'right' });

    doc.save(`Raftaar-Invoice-${targetOrder.id}.pdf`);
  }, [loadLogoPngDataUrl]);

  React.useEffect(() => {
    if (!order || accessDenied || autoDownloadedRef.current) return;
    const storageKey = `raftaar_invoice_dl_${order.id}`;
    if (typeof window !== 'undefined' && sessionStorage.getItem(storageKey)) {
      autoDownloadedRef.current = true;
      return;
    }
    const timer = setTimeout(() => {
      if (autoDownloadedRef.current) return;
      autoDownloadedRef.current = true;
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(storageKey, '1');
      }
      void downloadInvoice(order)
        .then(() => {
          showToast(`Invoice PDF for ${order.id} downloaded`, 'success');
        })
        .catch(() => {
          autoDownloadedRef.current = false;
        });
    }, 600);
    return () => clearTimeout(timer);
  }, [order, accessDenied, downloadInvoice, showToast]);

  const handleDownloadInvoice = () => {
    if (order) void downloadInvoice(order);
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

