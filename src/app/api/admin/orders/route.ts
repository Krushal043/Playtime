import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Order from '@/backend/models/Order';
import { verifyAdminRequest, escapeRegex } from '@/backend/lib/auth';
import { hasNoSqlInjection, isPayloadTooLarge } from '@/backend/lib/security';

export async function GET(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const query: any = {};
    if (status === 'returns') {
      query.fulfillmentStatus = mongoose.trusted({ $in: ['return_requested', 'returned', 'rto'] });
    } else if (status && status !== 'all') {
      query.fulfillmentStatus = status;
    }
    if (search && search.trim()) {
      const sanitized = escapeRegex(search.trim());
      query.$or = mongoose.trusted([
        { orderId: { $regex: sanitized, $options: 'i' } },
        { 'customer.name': { $regex: sanitized, $options: 'i' } },
        { 'customer.phone': { $regex: sanitized, $options: 'i' } },
      ]);
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (isPayloadTooLarge(request, 32768)) {
      return NextResponse.json({ success: false, message: 'Payload too large' }, { status: 413 });
    }

    await connectToDatabase();
    const body = await request.json();

    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false, message: 'Invalid input keys' }, { status: 400 });
    }

    if (!body.orderId) {
      return NextResponse.json({ success: false, message: 'Order ID is required' }, { status: 400 });
    }

    const updatePayload: Record<string, any> = {};
    if (body.fulfillmentStatus !== undefined) updatePayload.fulfillmentStatus = body.fulfillmentStatus;
    if (body.paymentStatus !== undefined) updatePayload.paymentStatus = body.paymentStatus;
    if (body.tracking !== undefined) updatePayload.tracking = body.tracking;
    if (body.notes !== undefined) updatePayload.notes = body.notes;
    if (body.returnInfo !== undefined) updatePayload.returnInfo = body.returnInfo;

    const updated = await Order.findOneAndUpdate(
      { orderId: body.orderId },
      updatePayload,
      { new: true }
    );

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
