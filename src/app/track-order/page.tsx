'use client';

import React, { useState } from 'react';
import AeroNavbar from '@/frontend/components/AeroNavbar';
import AeroFooter from '@/frontend/components/AeroFooter';
import { fetchWithTimeout } from '@/frontend/lib/fetchWithTimeout';
import { Package, Truck, CheckCircle2, Search, ShieldCheck } from 'lucide-react';

const STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
];

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<any>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const res = await fetchWithTimeout(
        '/api/orders/track',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: orderId.trim(), phone: phone.trim() }),
        },
        8000
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Could not find order.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Request timed out. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = order
    ? STEPS.findIndex((s) => s.key === order.fulfillmentStatus)
    : -1;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8F7F4] text-[#111111] flex flex-col">
      <AeroNavbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F5E43]/10 border border-[#1F5E43]/20 text-[#1F5E43] text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% Discreet Shipment Tracking</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#111111] tracking-tight">
            Track Your Order
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5954]">
            Enter your Order ID and 10-digit mobile number to view live dispatch status.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="bg-white rounded-3xl border border-[#E6E2DA] p-6 sm:p-8 shadow-xs space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">Order ID</label>
              <input
                type="text"
                required
                placeholder="e.g. ORD-39KI-NDB3"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] text-sm font-mono uppercase focus:outline-none focus:border-[#111111]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] text-sm font-mono focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          {error && (
            <div className="text-xs font-semibold text-[#C81E25] bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-xl flex items-center justify-between gap-2">
              <span>{error}</span>
              <button
                type="submit"
                disabled={loading}
                className="px-3 py-1 rounded-full bg-[#C81E25] text-white text-[11px] font-bold cursor-pointer shrink-0 disabled:opacity-50"
              >
                Try Again
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#111111] hover:bg-[#C81E25] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? 'Checking Status...' : 'Track Order'}</span>
          </button>
        </form>

        {order && (
          <div className="bg-white rounded-3xl border border-[#E6E2DA] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase text-[#8E8980]">Order ID</p>
                <p className="text-lg font-black font-mono text-[#111111]">{order.orderId}</p>
                <p className="text-xs text-[#5C5954]">
                  Placed on {new Date(order.createdAt).toLocaleDateString()} &bull; {order.city}
                  {order.state ? `, ${order.state}` : ''}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-[#1F5E43]/10 text-[#1F5E43] text-xs font-bold uppercase">
                  {order.fulfillmentStatus.replace('_', ' ')}
                </span>
                <p className="text-sm font-black text-[#111111] mt-1">
                  ₹{(order.pricing?.totalAmount || 0).toLocaleString('en-IN')} ({order.paymentMethod})
                </p>
              </div>
            </div>

            {/* Visual Progress Timeline */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {STEPS.map((st, idx) => {
                const done = currentStepIdx >= idx;
                return (
                  <div
                    key={st.key}
                    className={`p-3 rounded-2xl border text-center space-y-1 ${
                      done
                        ? 'bg-[#1F5E43]/10 border-[#1F5E43]/30 text-[#1F5E43]'
                        : 'bg-[#F8F7F4] border-[#E6E2DA] text-[#8E8980]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 mx-auto" />
                    <p className="text-[11px] font-bold">{st.label}</p>
                  </div>
                );
              })}
            </div>

            {order.tracking?.trackingNumber && (
              <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#E6E2DA] flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#111111]" />
                  <span>
                    Courier: <strong>{order.tracking.courierPartner || 'Express Courier'}</strong>
                  </span>
                </div>
                <span className="font-mono font-bold text-[#111111]">
                  AWB: {order.tracking.trackingNumber}
                </span>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-[#5C5954] flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>Items (Plain Box Packaging)</span>
              </p>
              {order.items?.map((it: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs py-2 border-b border-[#F1EFEA] last:border-0"
                >
                  <span>
                    <strong>{it.quantity}x</strong> {it.productName} ({it.packLabel})
                  </span>
                  <span className="font-bold">₹{((it.price || 0) * (it.quantity || 1)).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <AeroFooter />
    </div>
  );
}
