import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Order from '@/backend/models/Order';
import { verifyCustomerRequest } from '@/backend/lib/auth';

/**
 * GET /api/my/orders
 * Row-Level Security: strictly returns orders owned by the authenticated customer session.
 * Never trusts client-supplied phone/userId query params (prevents IDOR).
 */
export async function GET(request: Request) {
  try {
    const session = await verifyCustomerRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const phoneCandidates = [
      session.phone,
      `+91${session.phone}`,
      `91${session.phone}`,
    ];

    const filter: Record<string, any> = session.phone.includes('@')
      ? { 'customer.email': session.phone }
      : { 'customer.phone': mongoose.trusted({ $in: phoneCandidates }) };

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(50).lean();

    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
