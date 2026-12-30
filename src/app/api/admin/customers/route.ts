import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Customer from '@/backend/models/Customer';
import Order from '@/backend/models/Order';
import { verifyAdminRequest } from '@/backend/lib/auth';
import { normalizeIndianPhone } from '@/backend/lib/security';

export async function GET(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const [dbCustomers, dbOrders] = await Promise.all([
      Customer.find({}).sort({ lastLoginAt: -1 }).limit(200).lean(),
      Order.find({}).sort({ createdAt: -1 }).limit(500).lean(),
    ]);

    const customerMap = new Map<string, any>();

    for (const c of dbCustomers as any[]) {
      const key = c.phone?.includes('@')
        ? c.phone.toLowerCase()
        : normalizeIndianPhone(c.phone || '') || c.phone;
      customerMap.set(key, {
        ...c,
        customerId: String(c._id),
        authMethod: 'OTP Verification (Passwordless)',
        ordersCount: 0,
        totalSpent: 0,
        city: '',
        address: '',
        orders: [],
      });
    }

    for (const o of dbOrders as any[]) {
      const rawPhone = o.customer?.phone || '';
      const key = rawPhone.includes('@')
        ? rawPhone.toLowerCase()
        : normalizeIndianPhone(rawPhone) || rawPhone || o.orderId;
      const existing = customerMap.get(key);
      const orderTotal = Number(o.pricing?.totalAmount || 0);
      const orderSummary = {
        orderId: o.orderId,
        createdAt: o.createdAt,
        totalAmount: orderTotal,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        fulfillmentStatus: o.fulfillmentStatus,
        items: o.items || [],
        shippingFee: o.pricing?.shippingFee || 0,
        discount: o.pricing?.discount || 0,
      };
      const orderedItems = Array.isArray(o.items)
        ? o.items.map((it: any) => ({
            productId: it.productId,
            productName: `${it.productName} (Ordered)`,
            viewedAt: o.createdAt,
          }))
        : [];

      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += orderTotal;
        existing.orders.push(orderSummary);
        if (!existing.name || existing.name === 'Raftaar Member') {
          existing.name = o.customer?.name || existing.name;
        }
        if (!existing.email && o.customer?.email) existing.email = o.customer.email;
        if (!existing.address && o.customer?.address) {
          existing.address = `${o.customer.address}, ${o.customer.city || ''}${o.customer.state ? `, ${o.customer.state}` : ''}${o.customer.pincode ? ` - ${o.customer.pincode}` : ''}`;
        }
        if (!existing.city && o.customer?.city) {
          existing.city = `${o.customer.city}${o.customer.state ? `, ${o.customer.state}` : ''}`;
        }
        if (!existing.lastLoginAt || new Date(o.createdAt) > new Date(existing.lastLoginAt)) {
          existing.lastLoginAt = o.createdAt;
        }
        if (!existing.viewedProducts || existing.viewedProducts.length === 0) {
          existing.viewedProducts = orderedItems;
        }
      } else {
        customerMap.set(key, {
          _id: `ord_cust_${key}`,
          customerId: `ord_cust_${key}`,
          phone: rawPhone,
          name: o.customer?.name || 'Customer',
          email: o.customer?.email || '',
          city: o.customer?.city
            ? `${o.customer.city}${o.customer.state ? `, ${o.customer.state}` : ''}`
            : '',
          address: o.customer?.address
            ? `${o.customer.address}, ${o.customer.city || ''}${o.customer.state ? `, ${o.customer.state}` : ''}${o.customer.pincode ? ` - ${o.customer.pincode}` : ''}`
            : '',
          authMethod: 'Checkout / OTP Verification',
          loginCount: 1,
          lastLoginAt: o.createdAt,
          ordersCount: 1,
          totalSpent: orderTotal,
          orders: [orderSummary],
          viewedProducts: orderedItems,
        });
      }
    }

    const customers = Array.from(customerMap.values()).sort(
      (a, b) => new Date(b.lastLoginAt || 0).getTime() - new Date(a.lastLoginAt || 0).getTime()
    );

    return NextResponse.json({ success: true, customers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
