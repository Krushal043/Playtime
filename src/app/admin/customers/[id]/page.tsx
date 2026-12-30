'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, User, ShieldCheck, ShoppingBag, Eye, Clock, MapPin } from 'lucide-react';

export default function AdminCustomerDetailsPage() {
  const params = useParams();
  const rawId = typeof params?.id === 'string' ? params.id : Array.isArray(params?.id) ? params.id[0] : '';

  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomer = async () => {
    if (!rawId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/customers/${encodeURIComponent(rawId)}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Unable to load customer details.');
      } else {
        setCustomer(data.customer);
      }
    } catch {
      setError('Network error loading customer details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomer();
  }, [rawId]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-[#0A0A0A] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Panel</span>
          </Link>
          <span className="text-xs font-mono text-slate-400">Customer Profile</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {loading ? (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl skeleton-shimmer shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-48 rounded-lg skeleton-shimmer" />
                  <div className="h-3.5 w-64 rounded-lg skeleton-shimmer" />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <div className="h-5 w-40 rounded-lg skeleton-shimmer" />
              <div className="h-14 w-full rounded-xl skeleton-shimmer" />
              <div className="h-14 w-full rounded-xl skeleton-shimmer" />
            </div>
          </div>
        ) : error || !customer ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">{error || 'Customer not found'}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={loadCustomer}
                className="px-5 py-2 rounded-full bg-[#EB1B23] text-white text-xs font-bold cursor-pointer"
              >
                Try Again
              </button>
              <Link
                href="/admin"
                className="inline-block px-5 py-2 rounded-full bg-[#0A0A0A] text-white text-xs font-bold"
              >
                Return to Admin
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Header Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#0A0A0A] text-white flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#050505]">{customer.name}</h1>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    ID: {customer.customerId}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <p className="text-[10px] font-bold uppercase text-slate-500">Orders</p>
                  <p className="text-base font-black text-[#050505]">{customer.ordersCount}</p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <p className="text-[10px] font-bold uppercase text-emerald-700">Total Spent</p>
                  <p className="text-base font-black text-emerald-800">
                    ₹{(customer.totalSpent || 0).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <p className="text-[10px] font-bold uppercase text-slate-500">Logins</p>
                  <p className="text-base font-black text-[#050505]">{customer.loginCount || 1}</p>
                </div>
              </div>
            </div>

            {/* Contact & Auth Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2.5 text-xs">
                <div className="flex items-center gap-2 text-slate-500 font-bold uppercase text-[11px]">
                  <MapPin className="w-4 h-4 text-[#EB1B23]" />
                  <span>Contact &amp; Delivery Address</span>
                </div>
                <p><strong className="text-slate-700">Phone:</strong> <span className="font-mono">{customer.phone || '—'}</span></p>
                <p><strong className="text-slate-700">Email:</strong> {customer.email || '—'}</p>
                <p><strong className="text-slate-700">Address:</strong> {customer.address || '—'}</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2.5 text-xs">
                <div className="flex items-center gap-2 text-slate-500 font-bold uppercase text-[11px]">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Authentication &amp; Credentials</span>
                </div>
                <p><strong className="text-slate-700">Customer ID:</strong> <span className="font-mono">{customer.customerId}</span></p>
                <p><strong className="text-slate-700">Auth Method:</strong> {customer.authMethod}</p>
                <p><strong className="text-slate-700">Password:</strong> {customer.passwordStatus}</p>
                <p>
                  <strong className="text-slate-700">Last Active:</strong>{' '}
                  {customer.lastLoginAt ? new Date(customer.lastLoginAt).toLocaleString() : '—'}
                </p>
              </div>
            </div>

            {/* Complete Order History */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#EB1B23]" />
                <h2 className="text-sm font-black text-[#050505]">Order History ({customer.orders?.length || 0})</h2>
              </div>
              {Array.isArray(customer.orders) && customer.orders.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customer.orders.map((ord: any) => (
                        <tr key={ord.orderId}>
                          <td className="py-3.5 px-4 font-mono font-bold">{ord.orderId}</td>
                          <td className="py-3.5 px-4 text-slate-500">{new Date(ord.createdAt).toLocaleString()}</td>
                          <td className="py-3.5 px-4">
                            {ord.items?.map((it: any, idx: number) => (
                              <div key={idx}>
                                <strong>{it.quantity}x</strong> {it.productName} ({it.packLabel})
                              </div>
                            ))}
                          </td>
                          <td className="py-3.5 px-4">{ord.paymentMethod} ({ord.paymentStatus})</td>
                          <td className="py-3.5 px-4 uppercase text-[11px] font-bold">{ord.fulfillmentStatus}</td>
                          <td className="py-3.5 px-4 text-right font-black">
                            ₹{(ord.totalAmount || 0).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-6 text-xs text-slate-400">No orders placed yet.</p>
              )}
            </div>

            {/* Product Activity & Views */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#EB1B23]" />
                <h2 className="text-sm font-black text-[#050505]">
                  Product Activity &amp; Views ({customer.viewedProducts?.length || 0})
                </h2>
              </div>
              {Array.isArray(customer.viewedProducts) && customer.viewedProducts.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {customer.viewedProducts.map((vp: any, idx: number) => (
                    <div key={`${vp.productId}-${idx}`} className="px-5 py-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{vp.productName || vp.productId}</p>
                        <p className="text-[11px] font-mono text-slate-400">{vp.productId}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="w-3.5 h-3.5" />
                        {vp.viewedAt ? new Date(vp.viewedAt).toLocaleString() : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-6 text-xs text-slate-400">No product views recorded yet.</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
