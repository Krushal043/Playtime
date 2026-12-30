import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Customer from '@/backend/models/Customer';
import Order from '@/backend/models/Order';
import { verifyAdminRequest } from '@/backend/lib/auth';
import { normalizeIndianPhone } from '@/backend/lib/security';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const decodedId = decodeURIComponent(id || '').trim();
    if (!decodedId) {
      return NextResponse.json({ success: false, message: 'Missing customer id' }, { status: 400 });
    }

    await connectToDatabase();

    let dbCustomer: any = null;
    if (!decodedId.startsWith('ord_cust_')) {
      try {
        dbCustomer = await Customer.findById(decodedId).lean();
      } catch {
        dbCustomer = await Customer.findOne({ phone: decodedId }).lean();
      }
    }

    const phoneKey = decodedId.startsWith('ord_cust_')
      ? decodedId.replace(/^ord_cust_/, '')
      : dbCustomer?.phone
        ? dbCustomer.phone.includes('@')
          ? dbCustomer.phone.toLowerCase()
          : normalizeIndianPhone(dbCustomer.phone) || dbCustomer.phone
        : decodedId;

    const allOrders = await Order.find({}).sort({ createdAt: -1 }).limit(500).lean();
    const matchingOrders = (allOrders as any[]).filter((o) => {
      const p = o.customer?.phone || '';
      const key = p.includes('@') ? p.toLowerCase() : normalizeIndianPhone(p) || p || o.orderId;
      return key === phoneKey || o.orderId === phoneKey;
    });

    if (!dbCustomer && matchingOrders.length === 0) {
      return NextResponse.json({ success: false, message: 'Customer not found' }, { status: 404 });
    }

    const totalSpent = matchingOrders.reduce(
      (sum, o) => sum + Number(o.pricing?.totalAmount || 0),
      0
    );
    const latestOrder = matchingOrders[0];

    const customerDetail = {
      customerId: dbCustomer ? String(dbCustomer._id) : decodedId,
      name:
        (dbCustomer?.name && dbCustomer.name !== 'Raftaar Member'
          ? dbCustomer.name
          : latestOrder?.customer?.name) ||
        dbCustomer?.name ||
        'Raftaar Member',
      phone: dbCustomer?.phone || latestOrder?.customer?.phone || phoneKey,
      email: dbCustomer?.email || latestOrder?.customer?.email || '',
      address: latestOrder?.customer?.address
        ? `${latestOrder.customer.address}, ${latestOrder.customer.city || ''}${
            latestOrder.customer.state ? `, ${latestOrder.customer.state}` : ''
          }${latestOrder.customer.pincode ? ` - ${latestOrder.customer.pincode}` : ''}`
        : '',
      authMethod: dbCustomer ? 'OTP Verification (Passwordless)' : 'Checkout / OTP Verification',
      passwordStatus: 'Passwordless OTP Login (No plaintext password stored)',
      loginCount: dbCustomer?.loginCount || 1,
      lastLoginAt: dbCustomer?.lastLoginAt || latestOrder?.createdAt || null,
      createdAt: dbCustomer?.createdAt || latestOrder?.createdAt || null,
      ordersCount: matchingOrders.length,
      totalSpent,
      orders: matchingOrders.map((o) => ({
        orderId: o.orderId,
        createdAt: o.createdAt,
        totalAmount: Number(o.pricing?.totalAmount || 0),
        shippingFee: Number(o.pricing?.shippingFee || 0),
        discount: Number(o.pricing?.discount || 0),
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        fulfillmentStatus: o.fulfillmentStatus,
        notes: o.notes || '',
        items: o.items || [],
      })),
      viewedProducts:
        dbCustomer?.viewedProducts && dbCustomer.viewedProducts.length > 0
          ? dbCustomer.viewedProducts
          : matchingOrders.flatMap((o) =>
              (o.items || []).map((it: any) => ({
                productId: it.productId,
                productName: `${it.productName} (Ordered)`,
                viewedAt: o.createdAt,
              }))
            ),
    };

    return NextResponse.json({ success: true, customer: customerDetail });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
