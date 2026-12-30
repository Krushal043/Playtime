import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Order from '@/backend/models/Order';
import { checkRateLimit } from '@/backend/lib/auth';
import { getClientIp, hasNoSqlInjection, normalizeIndianPhone } from '@/backend/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'track-order', 20, 300);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, message: 'Too many tracking requests. Please wait a few minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
    }

    const orderId = String(body.orderId || '').trim().toUpperCase();
    const rawPhone = String(body.phone || '').trim();
    const normalizedInputPhone = normalizeIndianPhone(rawPhone);

    if (!orderId || normalizedInputPhone.length !== 10) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid Order ID and 10-digit mobile number.' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const order = (await Order.findOne({ orderId }).lean()) as any;
    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 404 });
    }

    const orderPhone = normalizeIndianPhone(order.customer?.phone || '');
    if (orderPhone !== normalizedInputPhone) {
      return NextResponse.json(
        { success: false, message: 'Mobile number does not match this Order ID.' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        orderId: order.orderId,
        createdAt: order.createdAt,
        fulfillmentStatus: order.fulfillmentStatus,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        tracking: order.tracking || null,
        items: order.items || [],
        pricing: order.pricing || {},
        city: order.customer?.city || '',
        state: order.customer?.state || '',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Unable to track order.' },
      { status: 500 }
    );
  }
}
